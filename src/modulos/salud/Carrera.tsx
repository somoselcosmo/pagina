/* La semana de antes y esta, como una carrera contra uno mismo. Lo largo de cada estela son los minutos. */
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import { camino, type Camino } from './camino';
import { cifra, minutos, type Dia } from './cuentas';
import { cuerpo } from './cuerpo';
import { CuerpoVivo, pinta, useAncho } from './Dibujo';
import { figura } from './figura';

function mueve(g: SVGGElement, c: Camino, t: number, lineas: number) {
  const { x, paso, brio } = c.en(t);
  pinta(g, figura(cuerpo(paso, brio), lineas), c.alto, x, c.piso);
  return x;
}
/** Lo que tarda cada día, en milisegundos. */
const UN_DIA = 430;
/** El renglón de la meta, encima de los cuerpos: así ninguno la tapa. */
const ARRIBA = 18;

interface Props {
  /** Con cuál semana se corre, hasta este mismo día, y cómo se dice cuál es. Sin ella corre solo */
  antes?: { dias: Dia[]; dice: string };
  ahora: Dia[];
  meta: number;
}
export default function Carrera({ antes, ahora, meta }: Props) {
  const caja = useRef<HTMLButtonElement>(null);
  const w = useAncho(caja);
  const [vez, setVez] = useState(0);
  const hasta = useId();

  const plan = useMemo(() => {
    if (!w) return undefined;
    const [chico, grande] = [Math.min(92, w * 0.21), Math.min(158, w * 0.36)];
    const pisoA = ARRIBA + chico * 1.04 + 4;
    const pisoB = antes ? pisoA + grande * 1.06 + 30 : ARRIBA + grande * 1.06 + 12;
    const x0 = grande * 0.27 + 6;
    const porMinuto = (w - x0 - grande * 0.43) / Math.max(minutos(ahora), minutos(antes?.dias ?? []), meta * 1.15);
    const raya = x0 + meta * porMinuto;
    return {
      h: pisoB + 27,
      meta: raya,
      // Centrado en la raya, sin salirse de la pantalla.
      rotulo: Math.min(w - 54, Math.max(54, raya)),
      antes: antes && camino(antes.dias, { alto: chico, piso: pisoA, x0, porMinuto, cada: chico * 0.075 }),
      ahora: camino(ahora, { alto: grande, piso: pisoB, x0, porMinuto, sigue: true, cada: grande * 0.05 }),
    };
  }, [w, antes, ahora, meta]);

  const [yo, otro, minYo, minOtro, raya] = [useRef<SVGGElement>(null), useRef<SVGGElement>(null), useRef<SVGTSpanElement>(null), useRef<SVGTSpanElement>(null), useRef<SVGRectElement>(null)];
  useLayoutEffect(() => {
    if (!plan) return;
    const svg = caja.current!.querySelector('svg')!;
    const lineas = [...svg.querySelectorAll<SVGPathElement>('.sa-estela path')];
    const dias = ahora.length;
    const cuadro = (t: number) => {
      const a = plan.antes ? mueve(otro.current!, plan.antes, t, 4) : 0;
      const b = mueve(yo.current!, plan.ahora, t, 6);
      for (const l of lineas) l.classList.toggle('ya', Number(l.dataset.x) <= (l.parentElement!.classList.contains('otro') ? a : b));
      raya.current!.setAttribute('width', String(b));
      svg.classList.toggle('llego', minutos(ahora) >= meta && b >= plan.meta - 0.5);
      if (plan.antes) minOtro.current!.textContent = cifra(Math.round(plan.antes.en(t).min));
      minYo.current!.textContent = cifra(Math.round(plan.ahora.en(t).min));
    };
    if (sinMovimiento() || !(minutos(ahora) + minutos(antes?.dias ?? []))) return cuadro(dias);
    let id = 0;
    let desde = 0;
    const sigue = (ahorita: number) => {
      desde ||= ahorita;
      const t = Math.min(dias, (ahorita - desde) / UN_DIA);
      cuadro(t);
      if (t < dias) id = requestAnimationFrame(sigue);
    };
    cuadro(0);
    id = requestAnimationFrame(sigue);
    return () => cancelAnimationFrame(id);
    // Los datos ya están en `plan`: cambia con ellos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, vez]);

  const contra = antes ? `${antes.dice}, ${cifra(minutos(antes.dias))} minutos. ` : '';
  return (
    <button
      type="button"
      ref={caja}
      className="sa-carrera"
      onClick={() => setVez(vez + 1)}
      data-solo={!antes || undefined}
      aria-label={`${contra}Esta semana, ${cifra(minutos(ahora))}. La meta es ${cifra(meta)}. Tocar para repetir la carrera.`}
    >
      {plan && (
        <svg width={w} height={plan.h} viewBox={`0 0 ${w} ${plan.h}`} aria-hidden="true">
          <clipPath id={hasta}>
            <rect ref={raya} height={plan.h} />
          </clipPath>
          {plan.antes && <path className="piso" d={`M0 ${plan.antes.piso + 0.5}H${w}`} />}
          <path className="piso fuerte" d={`M0 ${plan.ahora.piso + 0.5}H${w}`} />
          <g className="meta">
            <path d={`M${plan.meta} ${ARRIBA}V${plan.ahora.piso}`} />
            <text x={plan.rotulo} y={ARRIBA - 5} textAnchor="middle">
              {`meta, ${cifra(meta)} min`}
            </text>
          </g>
          {plan.antes && (
            <>
              <g className="sa-estela otro">
                {plan.antes.estela.map((e) => (
                  <path key={e.x} d={e.d} data-x={e.x} />
                ))}
              </g>
              <CuerpoVivo ref={otro} className="otro" alto={plan.antes.alto} />
              <text className="dice" x="16" y={plan.antes.piso + 18}>
                {`${antes!.dice}, `}
                <tspan ref={minOtro} className="cifra" /> min
              </text>
            </>
          )}
          <g className="sa-estela yo">
            {plan.ahora.estela.map((e) => (
              <path key={e.x} d={e.d} data-x={e.x} style={{ '--o': 0.16 + 0.44 * e.fuerza ** 1.6 } as CSSProperties} />
            ))}
          </g>
          <path className="sa-rastro" d={plan.ahora.corazon} clipPath={`url(#${hasta})`} />
          <CuerpoVivo ref={yo} className="yo" alto={plan.ahora.alto} />
          <text className="dice yo" x="16" y={plan.ahora.piso + 20}>
            Esta semana, <tspan ref={minYo} className="cifra" /> min
          </text>
        </svg>
      )}
    </button>
  );
}
