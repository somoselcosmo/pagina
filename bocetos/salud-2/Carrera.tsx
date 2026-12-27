/* La semana de hace un mes y esta, como una carrera contra uno mismo. Lo largo de cada estela son los minutos. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { camino, type Camino } from './camino';
import { total, type Dia } from './datos';
import { borde, curva, figura, type Parte } from './figura';

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.includes('quieta');

/** El cuerpo, que se vuelve a dibujar en cada cuadro sin pasar por React. */
function pinta(g: SVGGElement, c: Camino, t: number, cuantas: number) {
  const { x, paso, brio } = c.en(t);
  const f = figura(paso, brio, cuantas);
  const partes: Parte[] = [...f.lejos, f.cuerpo, f.brazo];
  partes.forEach((p, i) => {
    const [pie, tapa, lineas] = g.children[i].children;
    pie.setAttribute('d', p.pie ? curva(p.pie, c.alto, x, c.piso, true) : '');
    tapa.setAttribute('d', curva(borde(p), c.alto, x, c.piso, true));
    lineas.setAttribute('d', p.lineas.map((l) => curva(l, c.alto, x, c.piso)).join(''));
  });
  g.children[4].setAttribute('transform', `translate(${x + f.corazon.x * c.alto} ${c.piso + f.corazon.y * c.alto})`);
  return x;
}
const Cuerpo = ({ alto, ...p }: { alto: number; className: string; ref: React.Ref<SVGGElement> }) => (
  <g {...p}>
    {['lejos', 'lejos', 'cerca', 'cerca'].map((q, i) => <g key={i} className={q}><path className="pie" /><path className="tapa" /><path /></g>)}
    <g><circle className="late" r={Math.max(2.2, alto * 0.02)} /></g>
  </g>
);

interface Props {
  antes: Dia[];
  ahora: Dia[];
  meta: number;
}
export default function Carrera({ antes, ahora, meta }: Props) {
  const caja = useRef<HTMLButtonElement>(null);
  const [w, setW] = useState(0);
  const [vez, setVez] = useState(0);
  useLayoutEffect(() => {
    const mira = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    mira.observe(caja.current!);
    return () => mira.disconnect();
  }, []);

  const plan = useMemo(() => {
    if (!w) return undefined;
    const [chico, grande] = [Math.min(92, w * 0.21), Math.min(158, w * 0.36)];
    const [pisoA, pisoB] = [chico * 1.04 + 4, chico * 1.04 + grande * 1.06 + 34];
    const x0 = grande * 0.27 + 6;
    const porMinuto = (w - x0 - grande * 0.43) / Math.max(total(ahora), total(antes), meta * 1.15);
    return {
      h: pisoB + 27, meta: x0 + meta * porMinuto,
      antes: camino(antes, { alto: chico, piso: pisoA, x0, porMinuto, cada: chico * 0.075 }),
      ahora: camino(ahora, { alto: grande, piso: pisoB, x0, porMinuto, sigue: true, cada: grande * 0.05 }),
    };
  }, [w, antes, ahora, meta]);

  const [yo, otro, minYo, minOtro, raya] = [useRef<SVGGElement>(null), useRef<SVGGElement>(null), useRef<SVGTSpanElement>(null), useRef<SVGTSpanElement>(null), useRef<SVGRectElement>(null)];
  useEffect(() => {
    if (!plan) return;
    const svg = caja.current!.querySelector('svg')!;
    const lineas = [...svg.querySelectorAll<SVGPathElement>('.estela path')];
    const dias = ahora.length;
    const cuadro = (t: number) => {
      const [a, b] = [pinta(otro.current!, plan.antes, t, 4), pinta(yo.current!, plan.ahora, t, 6)];
      for (const l of lineas) l.classList.toggle('ya', Number(l.dataset.x) <= (l.parentElement!.classList.contains('otro') ? a : b));
      raya.current!.setAttribute('width', String(b));
      svg.classList.toggle('llego', b >= plan.meta);
      minOtro.current!.textContent = String(Math.round(plan.antes.en(t).min));
      minYo.current!.textContent = String(Math.round(plan.ahora.en(t).min));
    };
    if (quieto()) return cuadro(dias);
    let id = 0;
    let desde = 0;
    const sigue = (ahorita: number) => {
      desde ||= ahorita;
      const t = Math.min(dias, (ahorita - desde) / 430);
      cuadro(t);
      if (t < dias) id = requestAnimationFrame(sigue);
    };
    cuadro(0);
    id = requestAnimationFrame(sigue);
    return () => cancelAnimationFrame(id);
  }, [plan, vez, ahora.length]);

  return (
    <button type="button" ref={caja} className="f-carrera" onClick={() => setVez(vez + 1)} aria-label={`Hace un mes, ${total(antes)} minutos en la semana. Esta semana, ${total(ahora)}. La meta es ${meta}. Tocar para repetir.`}>
      {plan && (
        <svg width={w} height={plan.h} viewBox={`0 0 ${w} ${plan.h}`} aria-hidden="true">
          <clipPath id="f-hasta"><rect ref={raya} height={plan.h} /></clipPath>
          <path className="piso" d={`M0 ${plan.antes.piso + 0.5}H${w}`} />
          <path className="piso fuerte" d={`M0 ${plan.ahora.piso + 0.5}H${w}`} />
          <g className="meta">
            <path d={`M${plan.meta} 4V${plan.ahora.piso}`} />
            <text x={plan.meta - 7} y="14" textAnchor="end">meta, {meta} min</text>
          </g>
          <g className="estela otro">{plan.antes.estela.map((e) => <path key={e.x} d={e.d} data-x={e.x} />)}</g>
          <Cuerpo ref={otro} className="f-cuerpo otro" alto={plan.antes.alto} />
          <text className="dice" x="16" y={plan.antes.piso + 18}>Hace un mes, <tspan ref={minOtro} className="cifra" /> min</text>
          <g className="estela yo">{plan.ahora.estela.map((e) => <path key={e.x} d={e.d} data-x={e.x} style={{ '--o': 0.16 + 0.44 * e.fuerza ** 1.6 } as React.CSSProperties} />)}</g>
          <path className="rastro" d={plan.ahora.corazon} clipPath="url(#f-hasta)" />
          <Cuerpo ref={yo} className="f-cuerpo yo" alto={plan.ahora.alto} />
          <text className="dice yo" x="16" y={plan.ahora.piso + 20}>Esta semana, <tspan ref={minYo} className="cifra" /> min</text>
        </svg>
      )}
    </button>
  );
}
