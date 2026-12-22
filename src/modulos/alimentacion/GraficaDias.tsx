import { useRef, useState } from 'react';
import { diaCercano, fechaDe, inicialDia } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { barra, escala } from '../../base/graficas';
import { useAncho } from '../../piezas/Cifra';
import type { ResumenDia } from './cuentas';
import { redondo } from './porciones';

const ALTO = 200;
const MARGEN = { arriba: 12, derecha: 2, abajo: 42 };

/** Las calorías de cada día, con la línea de la meta. Al tocar un día se leen sus cifras debajo. */
export default function GraficaDias({ dias, hoy, meta }: { dias: ResumenDia[]; hoy: string; meta: number | null }) {
  const caja = useRef<HTMLDivElement>(null);
  const ancho = useAncho(caja);
  const [tocado, setTocado] = useState<string | null>(null);
  // Hoy apenas va empezando: se lee primero el último día que tenga algo.
  const leido = dias.find((d) => d.fecha === tocado) ?? dias.findLast((d) => d.anotado) ?? dias[dias.length - 1];

  const marcas = escala(Math.max(...dias.map((d) => d.total.kcal), meta ?? 0));
  const tope = marcas[marcas.length - 1] || 1;
  const izquierda = Math.max(...marcas.map((v) => redondo(v).length)) * 7 + 10;
  const base = ALTO - MARGEN.abajo;
  const alto = (v: number) => ((base - MARGEN.arriba) * v) / tope;
  const paso = Math.max(0, ancho - izquierda - MARGEN.derecha) / dias.length;
  const grueso = Math.max(8, Math.min(24, paso - 16));
  const cuanto = (d: ResumenDia) => (d.anotado ? `${redondo(d.total.kcal)} kcal` : 'Sin registro');

  return (
    <>
      <div ref={caja} className="grafica grafica-dias" style={{ height: ALTO }}>
        {ancho > 0 && (
          <svg width={ancho} height={ALTO} role="group" aria-label="Calorías de cada día">
            {marcas.map((v) => (
              <g key={v}>
                <line className={v === 0 ? 'base' : 'rejilla'} x1={izquierda} x2={ancho} y1={base - alto(v)} y2={base - alto(v)} />
                <text className="eje" x={izquierda - 8} y={base - alto(v)} dy="0.34em" textAnchor="end">
                  {redondo(v)}
                </text>
              </g>
            ))}
            {dias.map((d, i) => {
              const x = izquierda + paso * i;
              const centro = x + paso / 2;
              const eje = `eje${d.fecha === hoy ? ' eje-hoy' : ''}`;
              return (
                <g
                  key={d.fecha}
                  className={`tramo${d === leido ? ' leido' : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${diaCercano(d.fecha, hoy)}: ${cuanto(d)}`}
                  onClick={() => setTocado(d.fecha)}
                  onFocus={() => setTocado(d.fecha)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setTocado(d.fecha)}
                >
                  <rect className="zona" x={x + 1} y={2} width={Math.max(0, paso - 2)} height={ALTO - 4} rx="8" />
                  {d.total.kcal > 0 && <path className="barra" d={barra(centro - grueso / 2, base, grueso, alto(d.total.kcal))} />}
                  <text className={eje} x={centro} y={ALTO - 24} textAnchor="middle">
                    {inicialDia(d.fecha)}
                  </text>
                  <text className={eje} x={centro} y={ALTO - 8} textAnchor="middle">
                    {fechaDe(d.fecha).getDate()}
                  </text>
                </g>
              );
            })}
            {meta !== null && <line className="linea-meta" x1={izquierda} x2={ancho} y1={base - alto(meta)} y2={base - alto(meta)} />}
          </svg>
        )}
      </div>
      <p className="lectura lectura-linea" aria-live="polite">
        <strong>{cuanto(leido)}</strong> {diaCercano(leido.fecha, hoy)}
        {meta !== null && leido.anotado && <span className="suave">{porciento(leido.total.kcal / meta)} de tu meta</span>}
      </p>
      <details className="tabla">
        <summary>Ver los siete días en una tabla</summary>
        <div className="tabla-corre">
          <table>
            <thead>
              <tr>
                <th scope="col">Día</th>
                <th scope="col">Calorías</th>
                {meta !== null && <th scope="col">De la meta</th>}
              </tr>
            </thead>
            <tbody>
              {dias.map((d) => (
                <tr key={d.fecha}>
                  <th scope="row">
                    {inicialDia(d.fecha)} {fechaDe(d.fecha).getDate()}
                  </th>
                  <td>{d.anotado ? redondo(d.total.kcal) : 'Sin registro'}</td>
                  {meta !== null && <td>{d.anotado ? porciento(d.total.kcal / meta) : ''}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
