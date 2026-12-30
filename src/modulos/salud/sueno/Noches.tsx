/* Noche por noche, en el mismo reloj: lo larga que fue cada una, y qué tan parecida es la hora de acostarse. */
import { useMemo, useRef } from 'react';
import { nombreDe, sumarDias } from '../../../base/fechas';
import { curva } from '../figura';
import { useAncho } from '../Dibujo';
import { cualNoche, dura, enPalabras, hm, hora, horaCorta } from './cuentas';
import type { Noche } from '../tipos';
import { cobija } from './noche';
import { Acostado } from './LaNoche';

const [ALTO, FILA, ARRIBA, DERECHA] = [46, 44, 24, 82];

interface Props {
  noches: readonly Noche[];
  meta: number;
  hoy: string;
  alTocar: (n: Noche) => void;
}
export default function Noches({ noches, meta, hoy, alTocar }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const h = ARRIBA + noches.length * FILA + 4;
  const plan = useMemo(() => {
    if (!w || !noches.length) return undefined;
    const de = Math.min(...noches.map((n) => n.dormi)) - 12;
    const a = Math.max(...noches.map((n) => Math.max(n.desperto, n.dormi + meta))) + 8;
    const k = (w - DERECHA) / (a - de);
    const x = (min: number) => (min - de) * k;
    const horas = Array.from({ length: 24 }, (_, i) => (i - 8) * 120).filter((m) => m >= de + 14 && m <= a - 6);
    return {
      x,
      horas,
      filas: noches.map((n, i) => {
        const piso = ARRIBA + (i + 1) * FILA - 6;
        const c = cobija({ hasta: (dura(n) * k) / ALTO, cuantas: 4 });
        return {
          n,
          piso,
          x: x(n.dormi),
          tapa: `${curva(c.borde, ALTO, x(n.dormi), piso)}Z`,
          lineas: c.lineas.map((l) => curva(l, ALTO, x(n.dormi), piso)).join(''),
          falta: dura(n) < meta ? [x(n.desperto) + 5, x(n.dormi + meta)] : undefined,
        };
      }),
    };
  }, [w, noches, meta]);
  const cual = (f: string) => cualNoche(f, hoy).replace('el ', '');
  return (
    <div className="sa-semanas so-noches" ref={caja} style={{ height: h }}>
      {plan && (
        <svg width={w} height={h} aria-hidden="true">
          {plan.horas.map((m, i) => (
            <g key={m} className="so-hora">
              <path d={`M${plan.x(m)} ${ARRIBA - 6}V${h - 10}`} />
              <text x={plan.x(m)} y="12" textAnchor="middle">
                {i === 0 || i === plan.horas.length - 1 ? hora(m).replace(':00', '') : horaCorta(m).replace(':00', '')}
              </text>
            </g>
          ))}
          {plan.filas.map((f, i) => (
            <g key={f.n.fecha} className={i === plan.filas.length - 1 ? 'yo' : 'otro'}>
              <Acostado alto={ALTO} x={f.x} piso={f.piso} lineas={3}>
                <path className="so-tapa" d={f.tapa} />
                <path className="so-cobija" d={f.lineas} />
              </Acostado>
              {f.falta && <path className="so-falta" d={`M${f.falta[0]} ${f.piso - 1.5}H${f.falta[1]}`} />}
              {f.falta && <path className="so-tope" d={`M${f.falta[1]} ${f.piso - 9}v9`} />}
              <text x={w} y={f.piso - 13} textAnchor="end" className="sa-numero">
                {hm(dura(f.n))}
              </text>
              <text x={w} y={f.piso + 1} textAnchor="end" className="dice">
                {cual(f.n.fecha)}
              </text>
            </g>
          ))}
        </svg>
      )}
      <ul>
        {noches.map((n, i) => (
          <li key={n.fecha}>
            <button
              type="button"
              style={{ top: ARRIBA + i * FILA, height: FILA }}
              onClick={() => alTocar(n)}
              aria-label={`${n.fecha === hoy ? 'Anoche' : `La noche del ${nombreDe(sumarDias(n.fecha, -1))}`}: ${enPalabras(dura(n))}. Corregir`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
