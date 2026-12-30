/* La noche como una cobija: la meta está a 7 horas de la almohada, y se ve si alcanzó. Al tocarla se repite. */
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sinMovimiento } from '../../../base/movimiento';
import { CuerpoVivo, pinta, useAncho } from '../Dibujo';
import { borde, curva, figura, type Parte } from '../figura';
import { dura, enPalabras, enHoras, hm, hora } from './cuentas';
import type { Noche } from '../tipos';
import { acostado, ALMOHADA, CAMA, cobija, delCorazon, laCama, levanta, SUBE, suave } from './noche';

/** La cobija empieza en el pecho. */
const DESDE = 0.31;
/** El cuerpo acostado, con más o menos líneas. El brazo es angosto: con pocas no se empasta. */
const CON = Object.fromEntries([3, 6].map((n) => [n, { ...figura(acostado(), n), brazo: figura(acostado(), 4).brazo }]));

export const Partes = ({ ps, alto, x, piso, lejos }: { ps: Parte[]; alto: number; x: number; piso: number; lejos?: boolean }) =>
  ps.map((p, i) => (
    <g key={i} className={lejos ? 'lejos' : 'cerca'}>
      {p.pie && <path className="pie" d={curva(p.pie, alto, x, piso, true)} />}
      <path className="tapa" d={curva(borde(p), alto, x, piso, true)} />
      <path d={p.lineas.map((l) => curva(l, alto, x, piso)).join('')} />
    </g>
  ));

interface Lecho {
  /** Se ve el corazón, despacio */
  late?: boolean;
  alto: number;
  x: number;
  piso: number;
}
/** El cuerpo acostado con su almohada y, encima, lo que vaya en `children`: el brazo queda por fuera de la cobija. */
export function Acostado({ alto, x, piso, lineas = 6, late, children }: Lecho & { lineas?: 3 | 6; children?: ReactNode }) {
  const f = CON[lineas];
  return (
    <>
      <path className="so-almohada" d={curva(ALMOHADA, alto, x, piso)} />
      <g className="sa-cuerpo">
        <Partes ps={f.lejos} {...{ alto, x, piso }} lejos />
        <Partes ps={[f.cuerpo]} {...{ alto, x, piso }} />
      </g>
      {children}
      <g className="sa-cuerpo">
        <Partes ps={[f.brazo]} {...{ alto, x, piso }} />
      </g>
      {late && (
        <g className="sa-cuerpo yo so-late" transform={`translate(${x + f.corazon.x * alto} ${piso + f.corazon.y * alto})`}>
          <circle className="late" r={Math.max(2.4, alto * 0.021)} />
        </g>
      )}
    </>
  );
}

/** Los minutos que caben, y dónde queda cada cosa. */
export function medidas(w: number, meta: number, min: number) {
  const cabe = Math.min(158, w * 0.38);
  const x = Math.round(w * 0.03) + 4;
  const porMin = (w - x - cabe * 0.4) / Math.max(min, meta * 1.12);
  // En una noche muy corta el cuerpo no cabría acostado: se hace más pequeño.
  const alto = Math.min(cabe, Math.max(60, (min * porMin) / 1.12));
  const piso = Math.round(20 + cabe * 1.24);
  return { alto, x, porMin, piso, cama: Math.round(piso - CAMA * alto), meta: x + meta * porMin };
}

/** Lo que tarda en pasar la noche, y en levantarse: sin afán. */
const [CORRE, SE_LEVANTA] = [1900, 3000];
const TODO = CORRE + SE_LEVANTA;
const VECES = 13;
interface Props {
  n: Pick<Noche, 'dormi' | 'desperto' | 'amanecio'>;
  meta: number;
  dice: string;
}
export default function LaNoche({ n, meta, dice }: Props) {
  const caja = useRef<HTMLButtonElement>(null);
  const w = useAncho(caja);
  const [vez, setVez] = useState(0);
  const id = useId();
  const [min, como] = [dura(n), n.amanecio ?? 'normal'];
  const plan = useMemo(() => {
    if (!w) return undefined;
    const m = medidas(w, meta, min);
    const fin = m.x + min * m.porMin;
    const hasta = (fin - m.x) / m.alto;
    const c = cobija({ desde: DESDE, hasta: hasta - 0.02, abierta: true });
    const en = (l: Parameters<typeof curva>[0]) => curva(l, m.alto, m.x, m.cama);
    const corazon = delCorazon(hasta, como);
    return {
      ...m,
      fin,
      tapa: `${en(c.borde)}Z`,
      lineas: [...c.lineas, c.doblez].map(en).join(''),
      corazon: en(corazon),
      patas: laCama(m.alto, m.x, m.cama, fin),
      // Hasta dónde va la raya roja cuando se acaba la noche, y de ahí en adelante sube con el cuerpo.
      late: m.x + corazon[0].x * m.alto,
      empieza: m.x + corazon[Math.max(0, corazon.length - SUBE - 1)].x * m.alto,
      veces: Array.from({ length: VECES }, (_, i) => {
        const u = 0.2 + (0.58 * i) / (VECES - 1);
        return {
          u,
          d: figura(levanta(u, como), 2)
            .estela.map((l) => curva(l, m.alto, fin, m.piso))
            .join(''),
        };
      }),
    };
  }, [w, min, meta, como]);

  const [yo, num, raya, roja, ahora] = [useRef<SVGGElement>(null), useRef<SVGTextElement>(null), useRef<SVGRectElement>(null), useRef<SVGRectElement>(null), useRef<SVGTextElement>(null)];
  useLayoutEffect(() => {
    if (!plan) return;
    const svg = caja.current!.querySelector('svg')!;
    const veces = [...svg.querySelectorAll<SVGPathElement>('.sa-estela path')];
    /** Hasta dónde va la raya roja: no se devuelve. */
    let sube = 0;
    const cuadro = (t: number) => {
      const [va, u] = [suave(t / CORRE), Math.min(1, Math.max(0, (t - CORRE) / SE_LEVANTA))];
      const desde = plan.x + DESDE * plan.alto - 6;
      const punta = desde + (plan.fin - desde) * va;
      raya.current!.setAttribute('width', String(punta + 1));
      const c = figura(levanta(u, como), 6);
      sube = Math.max(sube, plan.fin + c.corazon.x * plan.alto);
      // Sale de la cobija de a poco, no de un golpe.
      yo.current!.style.opacity = String(suave(u / 0.1));
      if (u) pinta(yo.current!, c, plan.alto, plan.fin, plan.piso);
      roja.current!.setAttribute('width', String(u ? sube : Math.min(punta, plan.late + (plan.empieza - plan.late) * va)));
      veces.forEach((p, i) => p.classList.toggle('ya', u >= plan.veces[i].u));
      svg.classList.toggle('llego', min >= meta && punta >= plan.meta - 0.5);
      num.current!.textContent = hm(Math.round(min * va));
      // La hora camina con la punta de la cobija, y al final se queda.
      ahora.current!.textContent = hora(Math.round((n.dormi + min * va) / 5) * 5);
      ahora.current!.setAttribute('x', String(Math.min(w - 40, Math.max(plan.x + 118, punta))));
    };
    if (sinMovimiento()) return cuadro(TODO);
    let [cuadros, desde] = [0, 0];
    const sigue = (h: number) => {
      desde ||= h;
      const t = Math.min(TODO, h - desde);
      cuadro(t);
      if (t < TODO) cuadros = requestAnimationFrame(sigue);
    };
    cuadro(0);
    cuadros = requestAnimationFrame(sigue);
    return () => cancelAnimationFrame(cuadros);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, vez]);

  return (
    <button
      type="button"
      ref={caja}
      className="sa-carrera so-noche"
      onClick={() => setVez(vez + 1)}
      aria-label={`${dice} dormiste ${enPalabras(min)}: de ${hora(n.dormi)} a ${hora(n.desperto)}. La meta es ${enPalabras(meta)}. Tocar para repetir la noche.`}
    >
      {plan && (
        <svg width={w} height={plan.piso + 26} viewBox={`0 0 ${w} ${plan.piso + 26}`} aria-hidden="true">
          <clipPath id={`${id}h`}>
            <rect ref={raya} height={plan.piso + 26} />
          </clipPath>
          <clipPath id={`${id}r`}>
            <rect ref={roja} height={plan.piso + 26} />
          </clipPath>
          <path className="piso fuerte" d={`M0 ${plan.piso + 0.5}H${w}`} />
          <g className="meta">
            <path d={`M${plan.meta} 19V${plan.piso}`} />
            <text x={plan.meta} y="13" textAnchor="middle">
              {enHoras(meta)}
            </text>
          </g>
          <g className="sa-estela yo">
            {plan.veces.map((v) => (
              <path key={v.u} d={v.d} style={{ '--o': 0.14 + 0.4 * v.u ** 1.8 } as CSSProperties} />
            ))}
          </g>
          <text className="so-cual" x="16" y="40">
            {dice}
          </text>
          <text className="so-cuanto" x="15" y="76" ref={num} />
          <path className="so-cama" d={plan.patas} />
          <Acostado alto={plan.alto} x={plan.x} piso={plan.cama}>
            <g clipPath={`url(#${id}h)`}>
              <path className="so-tapa" d={plan.tapa} />
              <path className="so-cobija" d={plan.lineas} />
            </g>
          </Acostado>
          <path className="sa-rastro" d={plan.corazon} clipPath={`url(#${id}r)`} />
          <CuerpoVivo ref={yo} className="yo" alto={plan.alto} />
          <text className="dice" x="16" y={plan.piso + 20}>
            {hora(n.dormi)}
          </text>
          <text className="dice" y={plan.piso + 20} textAnchor="middle" ref={ahora} />
        </svg>
      )}
    </button>
  );
}
