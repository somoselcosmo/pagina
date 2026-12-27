/* El metro: se corre con el dedo y se lee en la raya. */
import { useRef, type KeyboardEvent } from 'react';
import { cifra } from './cuentas';
import { useDeLado } from './deLado';
import { useAncho } from './Dibujo';
import { TOPE } from './tipos';

/** Lo que mide un centímetro en la pantalla, y hasta dónde llega el metro. */
const [CM, [MENOS, MAS]] = [15, TOPE.cintura];
const cabe = (v: number) => Math.min(MAS, Math.max(MENOS, Math.round(v * 2) / 2));

export default function Metro({ n, alCambiar }: { n: number; alCambiar: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const desde = useRef(n);
  const w = useAncho(caja);
  const conDedo = useDeLado(caja, { agarrar: () => void (desde.current = n), mover: (_, corrio) => alCambiar(cabe(desde.current - corrio / CM)) });
  const conTecla = (e: KeyboardEvent) => {
    const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5, PageUp: 5, PageDown: -5 }[e.key];
    if (!d) return;
    e.preventDefault();
    alCambiar(cabe(n + d));
  };
  const [de, a] = [Math.max(MENOS, Math.floor(n - w / CM / 2) - 1), Math.min(MAS, Math.ceil(n + w / CM / 2) + 1)];
  return (
    <div className="sa-metro" ref={caja} role="slider" tabIndex={0} aria-label="Centímetros de cintura" aria-valuemin={MENOS} aria-valuemax={MAS} aria-valuenow={n} aria-valuetext={`${cifra(n)} centímetros`} onKeyDown={conTecla} {...conDedo}>
      {w > 0 && (
        <svg width={w} height="66" aria-hidden="true">
          <path className="piso" d={`M0 .5H${w}M0 65.5H${w}`} />
          {Array.from({ length: a - de + 1 }, (_, i) => de + i).map((v) => (
            <g key={v} transform={`translate(${(w / 2 + (v - n) * CM).toFixed(1)})`}>
              <path className="raya" d={`M0 1v${v % 5 ? 13 : 22}${v < MAS ? `M${CM / 2} 1v7` : ''}`} />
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
