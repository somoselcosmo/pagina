import { useId, useState, type CSSProperties, type ReactNode } from 'react';

const CONTORNO =
  'M170 42C186 44 199 48 210 54C214 41 226 30 241 27C246 41 247 55 243 69C254 77 263 88 269 100C278 98 288 98 296 100C302 101 305 106 305 112L305 131C305 139 301 144 294 145C287 146 280 146 273 145C266 163 254 178 238 189L238 211C238 219 233 223 226 223L208 223C201 223 196 219 196 211L196 204C170 208 140 208 114 204L114 211C114 219 109 223 102 223L84 223C77 223 72 219 72 211L72 187C46 171 32 148 32 122C32 80 70 47 118 42.5';

export type Cara = 'bien' | 'mal' | 'dormido';

interface Props {
  /** Qué parte del contorno va pintada, de 0 a 1 */
  parte: number;
  /** Desde dónde se empieza a pintar al aparecer. Si no se dice, desde cero. */
  desde?: number;
  cara: Cara;
  /** Cambia cuando se anota algo: la moneda entra o sale por la ranura */
  moneda?: { id: string; va: 'entra' | 'sale' };
  /** Qué más pasa al tocarlo, además del brinco */
  alTocar?: () => void;
  /** Lo que se lee sobre la barriga */
  children?: ReactNode;
}

/** Una alcancía cuyo contorno es un medidor. Al tocarla da un brinco. */
export default function Marranito({ parte, desde = 0, cara, moneda, alTocar, children }: Props) {
  const id = useId();
  /** Lo último que le pasó. Cada moneda cuenta una sola vez, y cada toque es un brinco. */
  const [paso, setPaso] = useState<{ n: number; va?: 'entra' | 'sale' | 'toque'; moneda?: string }>({ n: 0 });
  if (moneda && moneda.id !== paso.moneda) setPaso({ n: paso.n + 1, va: moneda.va, moneda: moneda.id });
  return (
    <div className="marranito" data-cara={cara} onClick={() => (setPaso((a) => ({ ...a, n: a.n + 1, va: 'toque' })), alTocar?.())}>
      <svg viewBox="0 0 320 236" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={`${id}g`} cx="45%" cy="50%" r="65%">
            <stop offset="0" stopColor="var(--m-claro)" />
            <stop offset="1" stopColor="var(--m-hondo)" />
          </radialGradient>
          {/* La moneda no se ve más abajo de la ranura: ya está adentro. */}
          <clipPath id={`${id}c`}>
            <rect x="100" y="-60" width="90" height="100" />
          </clipPath>
        </defs>
        <g className="m-cuerpo" data-va={paso.va} key={paso.n}>
          <path className="m-pista" d="M34 112C17 113 4 101 9 87C14 75 31 80 28 93C25 104 8 101 3 90" strokeWidth="7.5" />
          {cara === 'bien' && (
            <g className="m-moneda" clipPath={`url(#${id}c)`}>
              <g data-va={paso.va}>
                <circle cx="144" cy="32" r="18" strokeWidth="3" />
                <circle cx="144" cy="32" r="11" strokeWidth="2" />
              </g>
            </g>
          )}
          <path d={`${CONTORNO}Z`} style={{ fill: `url(#${id}g)` }} />
          <path className="m-ranura" d="M127 42H161" strokeWidth="6" />
          <path className="m-pista" d={CONTORNO} strokeWidth="14" />
          <g className="m-ojos">
            {cara === 'dormido' ? (
              <path className="m-tinta" d="M242 103C245 109 253 109 256 103" strokeWidth="4.5" />
            ) : (
              <>
                <circle className="m-ojo" cx="249" cy="104" r="5.6" />
                <circle className="m-brillo" cx="251" cy="102" r="1.7" />
              </>
            )}
          </g>
          {cara === 'mal' && <path className="m-tinta" d="M238 91C243 88 249 88 254 92" strokeWidth="4" transform="rotate(-16 246 90)" />}
          <path className="m-tinta" d={cara === 'mal' ? 'M259 137C263 131 269 131 273 134' : 'M258 131C261 138 268 140 274 136'} strokeWidth="3.6" opacity="0.75" />
          <ellipse cx="287" cy="116" rx="2.6" ry="5" fill="var(--m-tinta)" opacity="0.55" />
        </g>
        {/* Fuera del cuerpo, que se vuelve a dibujar con cada brinco: el contorno tiene que correrse, no empezar de cero. */}
        {parte > 0 && (
          <path
            className="m-avance"
            d={CONTORNO}
            strokeWidth="14"
            pathLength="100"
            strokeDasharray={`${Math.min(1, parte) * 100} 100`}
            style={{ '--desde': Math.min(1, desde) * 100 } as CSSProperties}
          />
        )}
        <path className="m-pista" d="M213 60C222 68 233 71 243 69" strokeWidth="6" />
      </svg>
      {children && <div className="m-texto">{children}</div>}
    </div>
  );
}
