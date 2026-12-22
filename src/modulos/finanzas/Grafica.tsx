import { useRef, useState } from 'react';
import { mayuscula, mesCorto, mesDe, nombreMes } from '../../base/fechas';
import { compacto, conSigno, dinero } from '../../base/formato';
import { useAncho } from '../../piezas/Cifra';
import { escala, type ResumenMes } from './cuentas';

const ALTO = 190;
const MARGEN = { arriba: 10, derecha: 2, abajo: 26 };

/** Barra con la punta redondeada y la base recta. */
function barra(x: number, base: number, ancho: number, alto: number) {
  const r = Math.min(4, alto, ancho / 2);
  return `M${x},${base}V${base - alto + r}a${r},${r} 0 0 1 ${r},${-r}h${ancho - 2 * r}a${r},${r} 0 0 1 ${r},${r}V${base}Z`;
}

/** Ingresos y gastos de los últimos meses. Al tocar un mes se leen sus cifras debajo. */
export default function Grafica({ meses, hoy }: { meses: ResumenMes[]; hoy: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const ancho = useAncho(caja);
  const [tocado, setTocado] = useState<string | null>(null);
  const leido = meses.find((m) => m.mes === tocado) ?? meses[meses.length - 1];

  const marcas = escala(Math.max(...meses.flatMap((m) => [m.ingresos, m.gastos])));
  const tope = marcas[marcas.length - 1] || 1;
  // El espacio de la izquierda depende de lo que haya que escribir en el eje.
  const izquierda = Math.max(...marcas.map((v) => compacto(v).length)) * 7 + 10;
  const base = ALTO - MARGEN.abajo;
  const alto = (v: number) => ((base - MARGEN.arriba) * v) / tope;
  const paso = Math.max(0, ancho - izquierda - MARGEN.derecha) / meses.length;
  const grueso = Math.max(6, Math.min(20, (paso - 12) / 2));

  return (
    <>
      <ul className="leyenda" aria-hidden="true">
        <li>
          <i className="muestra-entro" /> Ingresos
        </li>
        <li>
          <i className="muestra-salio" /> Gastos
        </li>
      </ul>
      <div ref={caja} className="grafica" style={{ height: ALTO }}>
        {ancho > 0 && (
          <svg width={ancho} height={ALTO} role="group" aria-label="Ingresos y gastos por mes">
            {marcas.map((v) => (
              <g key={v}>
                <line className={v === 0 ? 'base' : 'rejilla'} x1={izquierda} x2={ancho} y1={base - alto(v)} y2={base - alto(v)} />
                <text className="eje" x={izquierda - 8} y={base - alto(v)} dy="0.34em" textAnchor="end">
                  {v === 0 ? '0' : compacto(v)}
                </text>
              </g>
            ))}
            {meses.map((m, i) => {
              const x = izquierda + paso * i;
              const centro = x + paso / 2;
              return (
                <g
                  key={m.mes}
                  className={`mes-grafica${m === leido ? ' leido' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${nombreMes(m.mes)}: ingresos ${dinero(m.ingresos)}, gastos ${dinero(m.gastos)}, balance ${conSigno(m.balance)}`}
                  onClick={() => setTocado(m.mes)}
                  onFocus={() => setTocado(m.mes)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setTocado(m.mes)}
                >
                  <rect className="zona" x={x + 1} y={2} width={Math.max(0, paso - 2)} height={ALTO - 4} rx="8" />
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
      <div className="lectura">
        <p className="lectura-mes">{nombreMes(leido.mes)}</p>
        <dl>
          <div>
            <dt>
              <i className="muestra-entro" /> Ingresos
            </dt>
            <dd>{dinero(leido.ingresos)}</dd>
          </div>
          <div>
            <dt>
              <i className="muestra-salio" /> Gastos
            </dt>
            <dd>{dinero(leido.gastos)}</dd>
          </div>
          <div>
            <dt>Balance</dt>
            <dd>{conSigno(leido.balance)}</dd>
          </div>
        </dl>
      </div>
      <details className="tabla">
        <summary>Ver los seis meses en una tabla</summary>
        <div className="tabla-corre">
          <table>
            <thead>
              <tr>
                <th scope="col">Mes</th>
                <th scope="col">Ingresos</th>
                <th scope="col">Gastos</th>
                <th scope="col">Balance</th>
              </tr>
            </thead>
            <tbody>
              {meses.map((m) => (
                <tr key={m.mes}>
                  <th scope="row">{mayuscula(mesCorto(m.mes))}</th>
                  <td>{dinero(m.ingresos)}</td>
                  <td>{dinero(m.gastos)}</td>
                  <td>{conSigno(m.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
