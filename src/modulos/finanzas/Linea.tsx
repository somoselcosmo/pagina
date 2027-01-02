import { useRef, useState } from 'react';
import { diasDelMes, fechaCorta, mayuscula, mesDe, mesEnFrase, MESES, sumarMeses } from '../../base/fechas';
import { compacto } from '../../base/formato';
import { escala } from '../../base/graficas';
import { usePlata } from '../../piezas/plata';
import { useFinanzas } from './contexto';
import { useAncho } from './piezas/useAncho';
import { acumulado, contraElAnterior, marcha } from './ritmo';

const ALTO = 176;
const MARGEN = { arriba: 12, derecha: 12, abajo: 24 };
const nombreCorto = (mes: string) => mayuscula(MESES[Number(mes.slice(5)) - 1]);

/** Cuánto se lleva gastado cada día del mes, junto al mes anterior. Corriendo el dedo se leen las cifras de un día. */
export default function Linea() {
  const { datos, mes, hoy } = useFinanzas();
  const p = usePlata();
  /** La línea va con todos los gastos: si hay unos que no cuentan contra el tope, compararla con él engañaría. */
  const elTope = [mes, sumarMeses(mes, -1)].some((m) => marcha(datos, m, hoy).fueraDelTope) ? 0 : datos.tope;
  const caja = useRef<HTMLDivElement>(null);
  const ancho = useAncho(caja);
  const antes = sumarMeses(mes, -1);
  const va = acumulado(datos, mes);
  const iba = acumulado(datos, antes);
  const hayAntes = iba.at(-1)! > 0;
  /** Hasta dónde llega la línea de este mes: la de uno que va corriendo, hasta hoy */
  const fin = mes === mesDe(hoy) ? Number(hoy.slice(8)) : va.length;
  const [tocado, setTocado] = useState<{ mes: string; dia: number } | null>(null);
  const dia = tocado?.mes === mes ? Math.min(tocado.dia, fin) : fin;
  const contra = contraElAnterior(datos, mes, hoy);

  const dias = Math.max(diasDelMes(mes), hayAntes ? diasDelMes(antes) : 0);
  const marcas = escala(Math.max(va[fin - 1], hayAntes ? iba.at(-1)! : 0, elTope), 3);
  const tope = marcas.at(-1) || 1;
  const izquierda = p.tapada ? 12 : Math.max(...marcas.map((v) => compacto(v).length)) * 7 + 12;
  const base = ALTO - MARGEN.abajo;
  const x = (d: number) => izquierda + ((ancho - izquierda - MARGEN.derecha) * (d - 1)) / (dias - 1);
  const y = (v: number) => base - ((base - MARGEN.arriba) * v) / tope;
  const trazo = (l: number[]) => l.map((v, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`).join('');
  const delAnterior = (d: number) => iba[Math.min(d, iba.length) - 1];

  return (
    <>
      {contra && (
        <p className="comparacion">
          {contra.diferencia === 0 ? (
            <>Vas igual que en {mesEnFrase(antes, hoy)}.</>
          ) : (
            <>
              {mes === mesDe(hoy) ? 'Llevas' : 'Gastaste'} <b>{p.plata(Math.abs(contra.diferencia))}</b> {contra.diferencia < 0 ? 'menos' : 'más'} que en{' '}
              {mesEnFrase(antes, hoy)}
              {mes === mesDe(hoy) && ' a esta altura'}.
            </>
          )}
        </p>
      )}
      <div className="leyenda">
        <p>{dia === fin && mes === mesDe(hoy) ? 'Hasta hoy' : `Hasta el ${dia}`}</p>
        <dl>
          <div>
            <dt>
              <i className="raya-ahora" /> {nombreCorto(mes)}
            </dt>
            <dd>{p.plata(va[dia - 1])}</dd>
          </div>
          {hayAntes && (
            <div>
              <dt>
                <i className="raya-antes" /> {nombreCorto(antes)}
              </dt>
              <dd>{p.plata(delAnterior(dia))}</dd>
            </div>
          )}
        </dl>
      </div>
      <div ref={caja} className="grafica" style={{ height: ALTO }}>
        {ancho > 0 && (
          <>
            <svg width={ancho} height={ALTO} aria-hidden="true">
              {marcas.map((v) => (
                <g key={v}>
                  <line className={v === 0 ? 'base' : 'rejilla'} x1={izquierda} x2={ancho} y1={y(v)} y2={y(v)} />
                  {!p.tapada && (
                    <text className="eje" x={izquierda - 8} y={y(v)} dy="0.34em" textAnchor="end">
                      {v === 0 ? '0' : compacto(v)}
                    </text>
                  )}
                </g>
              ))}
              {[1, 10, 20, dias].map((d) => (
                <text key={d} className="eje" x={x(d)} y={ALTO - 5} textAnchor={d === 1 ? 'start' : d === dias ? 'end' : 'middle'}>
                  {d}
                </text>
              ))}
              {elTope > 0 && (
                <>
                  <line className="linea-tope" x1={izquierda} x2={ancho} y1={y(elTope)} y2={y(elTope)} />
                  <text className="eje eje-tope" x={ancho - 2} y={y(elTope) + 14} textAnchor="end">
                    Tope
                  </text>
                </>
              )}
              <line className="guia" x1={x(dia)} x2={x(dia)} y1={MARGEN.arriba - 6} y2={base} />
              {hayAntes && <path key={`a${antes}`} className="linea-antes" d={trazo(iba)} pathLength="1" />}
              <path key={mes} className="linea-ahora" d={trazo(va.slice(0, fin))} pathLength="1" />
              {hayAntes && <circle className="punto-antes" cx={x(dia)} cy={y(delAnterior(dia))} r="4" />}
              <circle className="punto-ahora" cx={x(dia)} cy={y(va[dia - 1])} r="5" />
            </svg>
            {fin > 1 && (
              <input
                type="range"
                min={1}
                max={fin}
                value={dia}
                aria-label="Día del mes"
                aria-valuetext={`${fechaCorta(`${mes}-${String(dia).padStart(2, '0')}`, hoy)}: ${p.plata(va[dia - 1])}${hayAntes ? `; en ${mesEnFrase(antes, hoy)}, ${p.plata(delAnterior(dia))}` : ''}`}
                style={{ left: x(1) - 12, width: Math.max(44, x(fin) - x(1) + 24) }}
                onChange={(e) => setTocado({ mes, dia: Number(e.target.value) })}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
