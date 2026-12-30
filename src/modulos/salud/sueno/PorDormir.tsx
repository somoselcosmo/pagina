/* Antes de acostarse: de pie, con la noche que le espera en puntos. Al tocar «Me voy a dormir» se acuesta y la cobija lo tapa. */
import { useId, useLayoutEffect, useRef } from 'react';
import { sinMovimiento } from '../../../base/movimiento';
import { CuerpoVivo, pinta, useAncho } from '../Dibujo';
import { curva, figura } from '../figura';
import { enHoras, hora } from './cuentas';
import { ALMOHADA, cobija, BORDE, laCama, largoAcostado, levanta, suave } from './noche';
import { Acostado, medidas } from './LaNoche';

const [BAJA, TAPA] = [2000, 2700];
interface Props {
  /** Desde cuándo hasta cuándo, en minutos */
  de: number;
  a: number;
  meta: number;
  /** Ya está acostado */
  acostado?: boolean;
  /** Todavía no hay ninguna noche: ya sale acostado, sin moverse */
  vacia?: boolean;
}
export default function PorDormir({ de, a, meta, acostado, vacia }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [yo, cama, raya] = [useRef<SVGGElement>(null), useRef<SVGGElement>(null), useRef<SVGRectElement>(null)];
  const id = useId();
  const m = w ? medidas(w, meta, a - de) : undefined;
  // Sin nadie de pie no hace falta tanto alto.
  if (m && vacia) m.piso = m.cama = Math.round(20 + m.alto * 0.66);
  const borde = m ? m.x + BORDE * m.alto : 0;
  const c = m && cobija({ hasta: ((a - de) * m.porMin) / m.alto, cuantas: 6 });
  // Mientras está de pie, la cama lo espera tendida, de la almohada hasta la hora de levantarse.
  const espera = m && cobija({ desde: acostado || vacia ? largoAcostado * 0.97 : 0.24, hasta: ((a - de) * m.porMin) / m.alto, cuantas: 6, tendida: !acostado && !vacia });
  useLayoutEffect(() => {
    if (!m) return;
    const cuadro = (t: number) => {
      const u = 1 - t / BAJA;
      const ya = t >= BAJA;
      yo.current!.style.display = ya ? 'none' : '';
      cama.current!.style.display = ya ? '' : 'none';
      if (!ya) pinta(yo.current!, figura(levanta(u, 'normal'), 6), m.alto, borde, m.piso);
      raya.current!.setAttribute('width', String(m.x + 0.31 * m.alto - 6 + largoAcostado * 0.86 * m.alto * suave((t - BAJA) / (TAPA - BAJA))));
    };
    if (!acostado && !vacia) return cuadro(0);
    if (vacia || sinMovimiento()) return cuadro(TAPA);
    let [cuadros, desde] = [0, 0];
    const sigue = (h: number) => {
      desde ||= h;
      cuadro(Math.min(TAPA, h - desde));
      if (h - desde < TAPA) cuadros = requestAnimationFrame(sigue);
    };
    cuadros = requestAnimationFrame(sigue);
    return () => cancelAnimationFrame(cuadros);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, de, a, meta, acostado, vacia]);
  const fin = m ? m.x + (a - de) * m.porMin : 0;
  return (
    <div ref={caja} className="sa-carrera so-noche" style={{ height: m && m.piso + (vacia ? 4 : 26), ...(vacia && { minHeight: 0 }) }}>
      {m && c && (
        <svg width={w} height={m.piso + (vacia ? 4 : 26)} aria-hidden="true">
          <clipPath id={`${id}h`}>
            <rect ref={raya} height={m.piso} />
          </clipPath>
          <path className="piso fuerte" d={`M0 ${m.piso + 0.5}H${w}`} />
          <g className="meta">
            <path d={`M${m.meta} 19V${m.piso}`} />
            <text x={m.meta} y="13" textAnchor="middle">
              {enHoras(meta)}
            </text>
          </g>
          {!vacia && <path className="so-cama" d={laCama(m.alto, m.x, m.cama, m.x + (a - de) * m.porMin)} />}
          {!acostado && !vacia && <path className="so-almohada" d={curva(ALMOHADA, m.alto, m.x, m.cama)} />}
          <path
            className="so-espera"
            d={espera!.lineas
              .slice(1)
              .map((l) => curva(l, m.alto, m.x, m.cama))
              .join('')}
          />
          <g ref={cama}>
            <Acostado alto={m.alto} x={m.x} piso={m.cama} late>
              <g clipPath={`url(#${id}h)`}>
                <path className="so-tapa" d={`${curva(c.borde, m.alto, m.x, m.cama)}Z`} />
                <path className="so-cobija" d={[...c.lineas, c.doblez].map((l) => curva(l, m.alto, m.x, m.cama)).join('')} />
              </g>
            </Acostado>
          </g>
          <CuerpoVivo ref={yo} className="yo" alto={m.alto} />
          {!vacia && (
            <text className="dice" x="16" y={m.piso + 20}>
              {hora(de)}
            </text>
          )}
          {!vacia && (
            <text className="dice" x={Math.min(w - 40, fin)} y={m.piso + 20} textAnchor="middle">
              {hora(a)}
            </text>
          )}
        </svg>
      )}
    </div>
  );
}
