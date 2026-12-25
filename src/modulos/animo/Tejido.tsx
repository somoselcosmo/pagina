import { useId, type CSSProperties, type ReactNode, type Ref } from 'react';
import { mesCorto } from '../../base/fechas';
import { CRUDA, LANAS } from '../dibujos/Cometa';
import { CLIMAS, lanaDe } from './climas';
import { contar, HILERAS, type Dia } from './cuentas';

/** El punto de la lana: una fila de uves por día. */
const Malla = ({ id, ancho, alto, fuerza = 1 }: { id: string; ancho: number; alto: number; fuerza?: number }) => (
  <pattern id={id} width={ancho} height={alto} patternUnits="userSpaceOnUse">
    <path d={`M0 0 ${ancho / 2} ${alto * 0.72} ${ancho} 0`} fill="none" stroke="#1c1026" strokeWidth={alto * 0.2} opacity={0.24 * fuerza} />
    <path d={`M0 ${alto * 0.32} ${ancho / 2} ${alto * 1.04} ${ancho} ${alto * 0.32}`} fill="none" stroke="#fff" strokeWidth={alto * 0.16} opacity={0.26 * fuerza} />
  </pattern>
);

/** Una tela encima de lo que ya tiene color: le pone los puntos. */
export function Puntos({ ancho, alto }: { ancho: number; alto: number }) {
  const id = useId();
  return (
    <svg className="a-puntos" aria-hidden="true" focusable="false">
      <Malla id={id} ancho={ancho} alto={alto} />
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** De la mañana a la noche, el color va cambiando a lo ancho de la hilera. */
export function hilera({ marcas }: Pick<Dia, 'marcas'>): string {
  if (!marcas.length) return CRUDA;
  if (marcas.length === 1) return lanaDe(marcas[0]);
  const parte = 100 / marcas.length;
  const borde = Math.min(5, parte / 4);
  return `linear-gradient(90deg, ${marcas.map((m, i) => `${lanaDe(m)} ${i ? i * parte + borde : 0}% ${i < marcas.length - 1 ? (i + 1) * parte - borde : 100}%`).join(', ')})`;
}

const madera = (
  <>
    <path d="M2 8C12 1 44 1 54 8 44 15 12 15 2 8Z" fill="#c9935c" stroke="#7d4f28" strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="17" y="4.8" width="22" height="6.4" rx="3.2" fill="var(--lana, #b5b2aa)" stroke="#7d4f28" strokeWidth="1.4" />
  </>
);

/** La orilla de la ruana, entre el cielo y lo demás: los últimos días, el más nuevo arriba. La lanzadera espera el hilo. */
export function Orilla({ dias, teje, lana, telar }: { dias: readonly Dia[]; teje?: 'hilera' | 'otra-vez'; lana: string; telar: Ref<HTMLDivElement> }) {
  return (
    <div className="a-telar" ref={telar} style={{ '--lana': lana } as CSSProperties} data-teje={teje}>
      <div className="a-orilla">
        {dias.map((d) => (
          <i key={d.fecha} style={{ background: hilera(d) }} />
        ))}
        <Puntos ancho={9} alto={5} />
      </div>
      <svg className="a-lanzadera" viewBox="0 0 56 16" aria-hidden="true" focusable="false">
        {madera}
      </svg>
    </div>
  );
}

// ---------- El año ----------

const FORMA = 'M150 20C130 29 94 37 62 49 50 54 45 62 44 74L32 370C80 380 130 384 176 384S272 380 320 370L308 74C307 62 302 54 290 49 258 37 222 29 202 20L176 78Z';
/** Por dentro del cuello se ve la espalda. */
const ESPALDA = 'M150 20Q176 36 202 20L176 78Z';
const [ARRIBA, ABAJO] = [20, 384];
const ALTO = (ABAJO - ARRIBA) / HILERAS;
/** La orilla de abajo es un poquito curva. */
const ruedo = (x: number) => 384 - ((x - 176) / 144) ** 2 * 14;

/** La ruana entera. Se teje de abajo hacia arriba, como en un telar parado: un día por hilera, y en un año se termina. */
export function RuanaEntera({ dias, dice, dibujo }: { dias: readonly Dia[]; dice: string; dibujo?: Ref<SVGSVGElement> }) {
  const id = useId();
  const y = (i: number) => ABAJO - (i + 1) * ALTO;
  const hoy = ABAJO - ALTO * dias.length;
  return (
    <svg className="a-ruana" viewBox="0 0 340 404" role="img" aria-label={dice} ref={dibujo}>
      <defs>
        <clipPath id={`${id}f`}>
          <path d={FORMA} />
        </clipPath>
        <clipPath id={`${id}t`}>
          <rect x="0" y={hoy} width="340" height={ABAJO - hoy + 4} />
        </clipPath>
        <Malla id={`${id}p`} ancho={6} alto={5} fuerza={0.4} />
        <pattern id={`${id}u`} width="6" height="8" patternUnits="userSpaceOnUse">
          <path d="M3 0V8" className="a-urdimbre" />
        </pattern>
        <linearGradient id={`${id}d`}>
          {[[0, 0.2], [0.06, 0.02], [0.17, 0], [0.25, 0.13], [0.31, 0], [0.45, 0], [0.495, 0.24], [0.505, 0.24], [0.55, 0], [0.69, 0], [0.75, 0.13], [0.83, 0], [0.94, 0.02], [1, 0.2]].map(([s, o]) => (
            <stop key={s} offset={s} stopColor="#1a1030" stopOpacity={o} />
          ))}
        </linearGradient>
      </defs>
      {/* Lo que falta por tejer, a lápiz: los hilos parados del telar. */}
      <path d={ESPALDA} className="a-falta a-espalda" />
      <path d={FORMA} className="a-falta" fill={`url(#${id}u)`} />
      <g className="a-flecos">
        {Array.from({ length: 41 }, (_, i) => {
          const x = 35 + i * 7.05;
          const suya = i % 3 ? dias[(i * 5) % Math.min(14, dias.length)]?.marcas[0] : undefined;
          return <path key={i} d={`M${x} ${ruedo(x) - 3}l${((i * 7) % 5) - 2} 16`} stroke={suya ? lanaDe(suya) : CRUDA} />;
        })}
      </g>
      {dias.length > 0 && (
        <g clipPath={`url(#${id}t)`}>
          <g clipPath={`url(#${id}f)`}>
            {dias.map(({ fecha, marcas }, i) => {
              const n = marcas.length || 1;
              return Array.from({ length: n }, (_, k) => <rect key={`${fecha}${k}`} x={32 + (288 / n) * k} y={y(i)} width={288 / n + 0.5} height={ALTO + 0.35} fill={marcas[k] ? lanaDe(marcas[k]) : CRUDA} />);
            })}
            <rect x="30" y={hoy} width="292" height={ABAJO - hoy} fill={`url(#${id}p)`} />
            <rect x="30" y={hoy} width="292" height={ABAJO - hoy} fill={`url(#${id}d)`} />
            {hoy < 300 && <path d={`M176 ${Math.max(78, hoy)}V386`} stroke="#1a1030" strokeWidth="1.6" opacity=".5" />}
          </g>
        </g>
      )}
      {dias.length < HILERAS && <g transform={`translate(256 ${hoy - 8})`}>{madera}</g>}
      {dias.map(({ fecha }, i) => fecha.endsWith('-01') && (
        <text key={fecha} x="0" y={y(i) + 4} className="a-mes">
          {mesCorto(fecha)}
        </text>
      ))}
    </svg>
  );
}

// ---------- Las lanas ----------

export const Ovillo = ({ color }: { color: string }) => (
  <svg className="a-ovillo" viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
    <circle r="10.5" fill={color} />
    <path d="M-9-4C-3-9 5-7 9-1M-10 1C-4-5 5-3 8 5M-8 6C-4 1 2 2 4 9M-3-10C1-8 3-9 5-9" fill="none" stroke="#1c1026" strokeOpacity=".28" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Cuánta lana de cada color se ha ido: la hebra sale del ovillo. */
export function Lanas({ dias }: { dias: readonly Dia[] }): ReactNode {
  const cuentas = contar(dias).filter((x) => x.dias);
  return (
    <ul className="a-lanas">
      {cuentas.map(({ clima, dias: n }) => (
        <li key={clima} style={{ '--lana': LANAS[clima], '--parte': n / cuentas[0].dias } as CSSProperties}>
          <span>{CLIMAS[clima].nombre}</span>
          <i />
          <Ovillo color={LANAS[clima]} />
          <b>
            {n}
            <span className="oculto">{n === 1 ? ' día' : ' días'}</span>
          </b>
        </li>
      ))}
    </ul>
  );
}
