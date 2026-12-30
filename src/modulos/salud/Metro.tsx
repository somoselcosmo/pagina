/* La regla: se corre con el dedo y se lee en la raya. Sirve para lo que la persona cuenta o mide por fuera: la cintura y la silla. */
import { useRef, type KeyboardEvent } from 'react';
import { cifra } from './cuentas';
import { useDeLado } from './deLado';
import { useAncho } from './Dibujo';
import { TOPE, type Id } from './tipos';

/** Lo que mide uno en la pantalla. */
const UNO = 15;
const REGLA = {
  cintura: { parte: 0.5, que: 'Centímetros de cintura', de: 'centímetros' },
  silla: { parte: 1, que: 'Las veces que te paraste', de: 'veces' },
} as const;
export type ConRegla = keyof typeof REGLA;
export const tieneRegla = (id: Id): id is ConRegla => id in REGLA;
/** Lo que cambia cada toque de más o de menos. */
export const parteDe = (id: Id) => (tieneRegla(id) ? REGLA[id].parte : 1);

export default function Metro({ id, n, alCambiar }: { id: ConRegla; n: number; alCambiar: (n: number) => void }) {
  const { parte, que, de: unidad } = REGLA[id];
  const [menos, mas] = TOPE[id];
  const cabe = (v: number) => Math.min(mas, Math.max(menos, Math.round(v / parte) * parte));
  const caja = useRef<HTMLDivElement>(null);
  const desde = useRef(n);
  const w = useAncho(caja);
  const conDedo = useDeLado(caja, { agarrar: () => void (desde.current = n), mover: (_, corrio) => alCambiar(cabe(desde.current - corrio / UNO)) });
  const conTecla = (e: KeyboardEvent) => {
    const d = { ArrowRight: parte, ArrowUp: parte, ArrowLeft: -parte, ArrowDown: -parte, PageUp: 5, PageDown: -5 }[e.key];
    if (!d) return;
    e.preventDefault();
    alCambiar(cabe(n + d));
  };
  const [de, a] = [Math.max(menos, Math.floor(n - w / UNO / 2) - 1), Math.min(mas, Math.ceil(n + w / UNO / 2) + 1)];
  return (
    <div className="sa-metro" ref={caja} role="slider" tabIndex={0} aria-label={que} aria-valuemin={menos} aria-valuemax={mas} aria-valuenow={n} aria-valuetext={`${cifra(n)} ${unidad}`} onKeyDown={conTecla} {...conDedo}>
      {w > 0 && (
        <svg width={w} height="66" aria-hidden="true">
          <path className="piso" d={`M0 .5H${w}M0 65.5H${w}`} />
          {Array.from({ length: a - de + 1 }, (_, i) => de + i).map((v) => (
            <g key={v} transform={`translate(${(w / 2 + (v - n) * UNO).toFixed(1)})`}>
              <path className="raya" d={`M0 1v${v % 5 ? 13 : 22}${parte < 1 && v < mas ? `M${UNO / 2} 1v7` : ''}`} />
              {v % 5 === 0 && (
                <text y="46" textAnchor="middle">
                  {v}
                </text>
              )}
            </g>
          ))}
          <path className="sa-aguja" d={`M${w / 2} 0V66`} />
        </svg>
      )}
    </div>
  );
}
