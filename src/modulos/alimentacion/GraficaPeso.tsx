import { useRef, useState, type PointerEvent } from 'react';
import { diaCercano, diaCorto, diasEntre } from '../../base/fechas';
import { useAncho } from '../../piezas/Cifra';
import { diferenciaPeso, escalaPeso, type PesoDia } from './cuentas';
import { decimal } from './porciones';

const ALTO = 200;
const MARGEN = { arriba: 12, derecha: 12, abajo: 26 };
/** Con más puntos se tapan entre ellos: queda solo la línea. */
const PUNTOS = 24;

/** Cómo ha cambiado el peso. Se toca o se arrastra el dedo para leer cada día. */
export default function GraficaPeso({ pesos, hoy }: { pesos: PesoDia[]; hoy: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const ancho = useAncho(caja);
  const [tocado, setTocado] = useState<string | null>(null);
  const encontrado = pesos.findIndex((p) => p.fecha === tocado);
  const i = encontrado === -1 ? pesos.length - 1 : encontrado;
  const leido = pesos[i];

  const marcas = escalaPeso(pesos.map((p) => p.kg));
  const [min, max] = [marcas[0], marcas[marcas.length - 1]];
  const izquierda = Math.max(...marcas.map((m) => decimal(m).length)) * 7 + 10;
  const base = ALTO - MARGEN.abajo;
  const dias = Math.max(1, diasEntre(pesos[0].fecha, hoy));
  // El primer punto va un poco adentro, para que no quede encima del eje.
  const [desde, hasta] = [izquierda + 8, ancho - MARGEN.derecha];
  const x = (p: PesoDia) => desde + ((hasta - desde) * diasEntre(pesos[0].fecha, p.fecha)) / dias;
  const y = (kg: number) => base - ((base - MARGEN.arriba) * (kg - min)) / (max - min);

  const leer = (e: PointerEvent<SVGSVGElement>) => {
    const dedo = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setTocado(pesos.reduce((a, b) => (Math.abs(x(b) - dedo) < Math.abs(x(a) - dedo) ? b : a)).fecha);
  };
  const frase = (p: PesoDia) => `${diaCercano(p.fecha, hoy)}: ${decimal(p.kg)} kg`;

  return (
    <>
      <div ref={caja} className="grafica grafica-peso" style={{ height: ALTO }}>
        {ancho > 0 && (
          <svg
            width={ancho}
            height={ALTO}
            role="slider"
            tabIndex={0}
            aria-label="Peso de los últimos tres meses"
            aria-valuemin={1}
            aria-valuemax={pesos.length}
            aria-valuenow={i + 1}
            aria-valuetext={frase(leido)}
            onPointerDown={leer}
            onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons > 0) && leer(e)}
            onKeyDown={(e) => {
              const a = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: pesos.length - 1 }[e.key];
              if (a === undefined) return;
              e.preventDefault();
              setTocado(pesos[Math.min(pesos.length - 1, Math.max(0, a))].fecha);
            }}
          >
            {marcas.map((m, n) => (
              <g key={m}>
                <line className={n === 0 ? 'base' : 'rejilla'} x1={izquierda} x2={ancho} y1={y(m)} y2={y(m)} />
                <text className="eje" x={izquierda - 8} y={y(m)} dy="0.34em" textAnchor="end">
                  {decimal(m)}
                </text>
              </g>
            ))}
            <text className="eje" x={desde} y={ALTO - 8}>
              {diaCorto(pesos[0].fecha)}
            </text>
            <text className="eje eje-hoy" x={hasta} y={ALTO - 8} textAnchor="end">
              Hoy
            </text>
            <line className="guia" x1={x(leido)} x2={x(leido)} y1={MARGEN.arriba - 6} y2={base} />
            <path className="linea" d={`M${pesos.map((p) => `${x(p).toFixed(1)},${y(p.kg).toFixed(1)}`).join('L')}`} />
            {pesos.length <= PUNTOS && pesos.map((p) => <circle key={p.fecha} className="punto" cx={x(p)} cy={y(p.kg)} r="4" />)}
            <circle className="punto punto-leido" cx={x(leido)} cy={y(leido.kg)} r="6.5" />
          </svg>
        )}
      </div>
      <p className="lectura lectura-linea" aria-hidden="true">
        <strong>{decimal(leido.kg)} kg</strong> {diaCercano(leido.fecha, hoy)}
        {i > 0 && <span className="suave">{diferenciaPeso(leido.kg - pesos[i - 1].kg)} que la vez anterior</span>}
      </p>
    </>
  );
}
