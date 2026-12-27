/* Semana por semana, cada una en su renglón: hasta dónde llegó. Al tocarla se ve qué se hizo. */
import { useMemo, useRef } from 'react';
import { camino } from './camino';
import { useSalud } from './contexto';
import { cifra, diaCorto, diaMes, minutos, type Semana } from './cuentas';
import { cuerpo } from './cuerpo';
import { CuerpoVivo, pinta, useAncho } from './Dibujo';
import { figura } from './figura';

const [ALTO, FILA, X0, ARRIBA] = [44, 66, 15, 18];

export default function Semanas({ semanas, meta }: { semanas: readonly Semana[]; meta: number }) {
  const { abrir } = useSalud();
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const plan = useMemo(() => {
    if (!w) return undefined;
    const porMinuto = (w - 100 - X0) / Math.max(meta * 1.1, ...semanas.map((s) => minutos(s.dias)));
    return {
      meta: X0 + meta * porMinuto,
      caminos: semanas.map((s, i) => camino(s.dias, { alto: ALTO, piso: ARRIBA + ALTO + i * FILA, x0: X0, porMinuto, sigue: i === semanas.length - 1, cada: 3.2 })),
    };
  }, [w, semanas, meta]);
  const h = ARRIBA + ALTO + (semanas.length - 1) * FILA + 4;
  return (
    <div className="sa-semanas" ref={caja} style={{ height: h }}>
      {plan && (
        <svg width={w} height={h} aria-hidden="true">
          <g className="meta">
            <path d={`M${plan.meta} ${ARRIBA}V${h - 4}`} />
            <text x={plan.meta} y="11" textAnchor="middle">
              meta
            </text>
          </g>
          {plan.caminos.map((c, i) => {
            const { lunes, dias } = semanas[i];
            const esta = i === semanas.length - 1;
            const { x, paso, brio } = c.en(99);
            return (
              <g key={lunes} className={esta ? 'yo' : 'otro'}>
                <path className={`piso${esta ? ' fuerte' : ''}`} d={`M0 ${c.piso + 0.5}H${w}`} />
                <path className="sa-huella" d={c.estela.map((e) => e.d).join('')} />
                <CuerpoVivo
                  alto={ALTO}
                  className={esta ? 'yo' : 'otro'}
                  ref={(g) => {
                    if (g) pinta(g, figura(cuerpo(paso, brio), 4), ALTO, x, c.piso);
                  }}
                />
                <text x={w} y={c.piso - 24} textAnchor="end" className="sa-numero">
                  {cifra(minutos(dias))}
                </text>
                <text x={w} y={c.piso - 8} textAnchor="end" className="dice">
                  {esta ? 'esta semana' : `desde el ${diaCorto(lunes)}`}
                </text>
              </g>
            );
          })}
        </svg>
      )}
      <ul>
        {semanas.map(({ lunes, dias }, i) => (
          <li key={lunes}>
            <button
              type="button"
              style={{ top: ARRIBA + ALTO - FILA + i * FILA + 3, height: FILA - 3 }}
              onClick={() => abrir({ que: 'semana', lunes })}
              aria-label={`${i === semanas.length - 1 ? 'Esta semana' : `Semana del ${diaMes(lunes)}`}: ${cifra(minutos(dias))} minutos de ${cifra(meta)}. Ver qué hiciste`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
