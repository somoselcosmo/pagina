import { useRef, useState, type CSSProperties } from 'react';
import { mayuscula, mesCorto, mesDe, nombreMes } from '../../base/fechas';
import { compacto } from '../../base/formato';
import { barra, escala } from '../../base/graficas';
import { usePlata } from '../../piezas/plata';
import type { ResumenMes } from './cuentas';
import { useAncho } from './piezas/useAncho';

const ALTO = 190;
const MARGEN = { arriba: 10, derecha: 2, abajo: 26 };

/** Ingresos y gastos de los últimos meses. Al tocar un mes se leen sus cifras. */
export default function Grafica({ meses, hoy }: { meses: ResumenMes[]; hoy: string }) {
  const p = usePlata();
  const caja = useRef<HTMLDivElement>(null);
  const ancho = useAncho(caja);
  const [tocado, setTocado] = useState<string | null>(null);
  const leido = meses.find((m) => m.mes === tocado) ?? meses[meses.length - 1];

  const quedo = (mes: string) => (mes < mesDe(hoy) ? 'Quedó' : 'Queda');
  const marcas = escala(Math.max(...meses.flatMap((m) => [m.ingresos, m.gastos])));
  const tope = marcas[marcas.length - 1] || 1;
  // El espacio de la izquierda depende de lo que haya que escribir en el eje.
  const izquierda = p.tapada ? 4 : Math.max(...marcas.map((v) => compacto(v).length)) * 7 + 12;
  const base = ALTO - MARGEN.abajo;
  const alto = (v: number) => ((base - MARGEN.arriba) * v) / tope;
  const paso = Math.max(0, ancho - izquierda - MARGEN.derecha) / meses.length;
  const grueso = Math.max(6, Math.min(16, (paso - 14) / 2));

  return (
    <>
      <div className="leyenda lectura aparece" key={leido.mes}>
        <p className="lectura-de">
          {nombreMes(leido.mes)}
          {leido.empezo !== 0 && (
            <>
              . Empezó con <b>{p.plata(leido.empezo)}</b>
            </>
          )}
        </p>
        <dl>
          <div>
            <dt>
              <i className="muestra-entro" /> Entró
            </dt>
            <dd>{p.plata(leido.ingresos)}</dd>
          </div>
          <div>
            <dt>
              <i className="muestra-salio" /> Salió
            </dt>
            <dd>{p.plata(leido.gastos)}</dd>
          </div>
          <div>
            <dt>{quedo(leido.mes)}</dt>
            <dd>{p.plata(leido.quedo)}</dd>
          </div>
        </dl>
      </div>
      <div ref={caja} className="grafica" style={{ height: ALTO }}>
        {ancho > 0 && (
          <svg width={ancho} height={ALTO} role="group" aria-label="Lo que entró y lo que salió cada mes">
            {marcas.map((v) => (
              <g key={v}>
                <line className={v === 0 ? 'base' : 'rejilla'} x1={izquierda} x2={ancho} y1={base - alto(v)} y2={base - alto(v)} />
                {!p.tapada && (
                  <text className="eje" x={izquierda - 8} y={base - alto(v)} dy="0.34em" textAnchor="end">
                    {v === 0 ? '0' : compacto(v)}
                  </text>
                )}
              </g>
            ))}
            {meses.map((m, i) => {
              const x = izquierda + paso * i;
              const centro = x + paso / 2;
              return (
                <g
                  key={m.mes}
                  className={`tramo${m === leido ? ' leido' : ''}`}
                  style={{ '--turno': i } as CSSProperties}
                  role="button"
                  tabIndex={0}
                  aria-label={`${nombreMes(m.mes)}: empezó con ${p.plata(m.empezo)}, entró ${p.plata(m.ingresos)}, salió ${p.plata(m.gastos)}, ${quedo(m.mes).toLowerCase()} ${p.plata(m.quedo)}`}
                  onClick={() => setTocado(m.mes)}
                  onFocus={() => setTocado(m.mes)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setTocado(m.mes)}
                >
                  <rect className="zona" x={x + 1} y={2} width={Math.max(0, paso - 2)} height={ALTO - 4} rx="12" />
                  {m.ingresos > 0 && <path className="entro" d={barra(centro - grueso - 1, base, grueso, alto(m.ingresos))} />}
                  {m.gastos > 0 && <path className="salio" d={barra(centro + 1, base, grueso, alto(m.gastos))} />}
                  <text className={`eje${m.mes === mesDe(hoy) ? ' eje-hoy' : ''}`} x={centro} y={ALTO - 8} textAnchor="middle">
                    {mesCorto(m.mes)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>
      <details className="tabla">
        <summary>Ver los seis meses en una tabla</summary>
        <div className="tabla-corre">
          <table>
            <thead>
              <tr>
                <th scope="col">Mes</th>
                <th scope="col">Empezó con</th>
                <th scope="col">Entró</th>
                <th scope="col">Salió</th>
                <th scope="col">Quedó</th>
              </tr>
            </thead>
            <tbody>
              {meses.map((m) => (
                <tr key={m.mes}>
                  <th scope="row">{mayuscula(mesCorto(m.mes))}</th>
                  <td>{p.plata(m.empezo)}</td>
                  <td>{p.plata(m.ingresos)}</td>
                  <td>{p.plata(m.gastos)}</td>
                  <td>{p.plata(m.quedo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
