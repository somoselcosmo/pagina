import type { CSSProperties, ReactNode } from 'react';
import { LANAS, type Clima } from '../../src/modulos/dibujos/Cometa';
import type { Que, Remedio } from './datos';

// ---------- Íconos, sobre un cuadro de 24 ----------

export const HACE: Record<Que | 'descanso', ReactNode> = {
  caminar: <path d="M3.500 8.200c1.800 1.300 3.700 1 5-.9l4.300 4.500c1 1 2.300 1.500 3.700 1.700l1.600.2a2.700 2.700 0 0 1 2.400 2.700v1.800h-17zM3.500 15.300h17M10.300 11.200l1.700-1.300" />,
  trotar: (
    <>
      <circle cx="15" cy="4.700" r="1.900" />
      <path d="M6.200 9.800l3.700-2.300 3.900 1.300-2.700 4.700 3.300 2.400-.7 4.600M11.100 13.500l-1.600 3.400H5.300M13.800 8.800l1.700 2.500h3.200" />
    </>
  ),
  bici: (
    <>
      <circle cx="5.800" cy="15.800" r="3.600" />
      <circle cx="18.200" cy="15.800" r="3.600" />
      <path d="M5.800 15.800 9.600 8.800h5.600l3 7M9.600 8.800l3 7H5.800M15.200 8.800 14.300 6h2.600M8 6.300h2.900" />
    </>
  ),
  gimnasio: <path d="M6.800 7.200v9.600M3.600 9.400v5.200M17.200 7.200v9.600M20.400 9.400v5.200M6.800 12h10.400" />,
  futbol: (
    <>
      <circle cx="12" cy="12" r="8.500" />
      <path d="M12 8.300l3.500 2.500-1.300 4.100H9.800l-1.300-4.100zM12 8.300V3.700M15.500 10.800l4.400-1.300M14.200 14.900l2.700 3.700M9.800 14.900l-2.700 3.700M8.500 10.800 4.100 9.500" />
    </>
  ),
  bailar: (
    <>
      <path d="M9.200 17.400V5.900l10-2.100v11.600" />
      <circle cx="6.800" cy="17.400" r="2.400" />
      <circle cx="16.800" cy="15.400" r="2.400" />
    </>
  ),
  nadar: (
    <>
      <circle cx="17.600" cy="8.400" r="2" />
      <path d="M3 18.600c1.500 1.300 3 1.300 4.500 0s3-1.300 4.500 0 3 1.300 4.500 0 3-1.300 4.500 0M4.500 14.800l5.600-4.600-2.500-2.400 4.700-2.300 4.600 8.300" />
    </>
  ),
  yoga: (
    <>
      <circle cx="12" cy="5.600" r="2.200" />
      <path d="M12 10.200v4M12 10.600c-2.600.4-4.100 2.300-5.300 4.800M12 10.600c2.600.4 4.100 2.300 5.300 4.800M4 19.200c3 .4 5.700-.6 8-2.900 2.300 2.300 5 3.300 8 2.900" />
    </>
  ),
  otra: <path d="M12 4.200v4M12 15.800v4M4.200 12h4M15.800 12h4M6.500 6.500l2.800 2.800M14.700 14.700l2.800 2.800M17.500 6.500l-2.800 2.800M9.300 14.700l-2.800 2.800" />,
  descanso: <path d="M4 18.500v-5.300a2 2 0 0 1 4 0v1.500h8v-1.500a2 2 0 0 1 4 0v5.300zM6 11.200V8a2.500 2.500 0 0 1 2.500-2.500h7A2.500 2.500 0 0 1 18 8v3.200" />,
};
export const PULSO = <path d="M2.500 13h4.200l2-1.700 1.700 1.700 1.800-8.500 2.800 14 1.800-7 1.200 1.500h3.500" />;
export const CURITA = (
  <>
    <rect x="1.800" y="8" width="20.400" height="8" rx="4" transform="rotate(-38 12 12)" />
    <path d="M8.200 9.600l5.300 6.800M10.900 7.400l5.200 6.700" />
  </>
);

/** El clima de un día, sobre su lana. Los colores son los de Ánimo. */
const CIELOS: Record<Clima, ReactNode> = {
  despejado: <path d="M12 4.500v1.700M12 17.800v1.700M4.500 12h1.700M17.800 12h1.700M6.700 6.700l1.200 1.200M16.100 16.100l1.200 1.200M17.300 6.700l-1.200 1.200M7.900 16.100l-1.200 1.200M15.200 12a3.200 3.200 0 1 1-6.400 0 3.200 3.200 0 0 1 6.400 0z" />,
  sol: <path d="M12 4.200v1.600M6.500 6l1.200 1.200M17.500 6l-1.200 1.200M8.600 11.600a3.500 3.500 0 0 1 6.900-.1M4.500 14.600h10.200a1.700 1.700 0 1 0-1.600-2.200M7 17.800h10.500" />,
  neblina: <path d="M5 8.300c2.300-1.500 4.700 1.500 7 0s4.700 1.500 7 0M5 12c2.300-1.500 4.700 1.500 7 0s4.700 1.500 7 0M5 15.700c2.300-1.500 4.700 1.500 7 0s4.700 1.500 7 0" />,
  nublado: <path d="M8 16.500a3.200 3.200 0 0 1-.2-6.400 4.400 4.400 0 0 1 8.400.7 2.900 2.900 0 0 1-.1 5.700z" />,
  ventarron: <path d="M4.500 9.500h8.800a2 2 0 1 0-1.900-2.700M4.500 12.700h12.300a2.200 2.200 0 1 1-2 3.100M4.500 15.900h6" />,
  lluvia: <path d="M8.300 13.500a2.900 2.900 0 0 1-.2-5.800 4 4 0 0 1 7.600.6 2.600 2.600 0 0 1-.1 5.200zM8.800 16.300l-.6 1.800M12.200 16.300l-.6 1.800M15.600 16.300l-.6 1.800" />,
  tormenta: <path d="M8.300 12.700a2.900 2.900 0 0 1-.2-5.800 4 4 0 0 1 7.600.6 2.600 2.600 0 0 1-.1 5.200M12.600 10.800l-2.300 3.700h3.200l-1.900 3.700" />,
};
export const Clima24 = ({ de }: { de: Clima }) => (
  <svg className="s-clima" viewBox="0 0 24 24" style={{ '--lana': LANAS[de] } as CSSProperties} data-oscura={['lluvia', 'tormenta'].includes(de) || undefined} aria-hidden="true">
    <circle cx="12" cy="12" r="12" />
    {CIELOS[de]}
  </svg>
);

// ---------- La luna: se llena con lo que se durmió ----------

/** Con ocho horas está llena. La parte prendida crece igual que las horas. */
function fase(horas: number, r: number) {
  const k = Math.min(1, horas / 8) * 2 - 1;
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${(Math.abs(k) * r).toFixed(2)} ${r} 0 0 ${k > 0 ? 1 : 0} 0 ${-r}Z`;
}
export const Luna = ({ horas, cara }: { horas: number; cara?: boolean }) => (
  <svg className="s-luna" viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r="48" />
    <g transform="rotate(-24)">
      <path d={fase(horas, 45.500)} />
      {cara && (
        <g className="s-crateres">
          <circle cx="22" cy="-18" r="6" />
          <circle cx="30" cy="8" r="4" />
          <circle cx="14" cy="26" r="5" />
        </g>
      )}
    </g>
    {cara && <path className="s-luna-cara" d="M-17-3C-14 3-6 3-3-3M9-3C12 3 20 3 23-3M-2 14C1 18 6 18 9 14" />}
  </svg>
);

// ---------- Pastillas y curitas ----------

export const Pastilla = ({ forma }: { forma: Remedio['forma'] }) => (
  <svg className="s-pastilla" viewBox="-16 -16 32 32" aria-hidden="true">
    {forma === 'capsula' ? (
      <g transform="rotate(-42)">
        <rect className="s-p-a" x="-14" y="-6.500" width="28" height="13" rx="6.500" />
        <path className="s-p-b" d="M0-6.500H7.500a6.500 6.500 0 0 1 0 13H0Z" />
        <path className="s-p-luz" d="M-8.500-3H8" />
      </g>
    ) : (
      <>
        <circle className="s-p-c" r="10.500" />
        <path className="s-p-raya" d="M-6.500 0H6.500" />
      </>
    )}
  </svg>
);

/** La curita, centrada en 0,0. */
export const Curita = ({ gira = -24 }: { gira?: number }) => (
  <g transform={`rotate(${gira})`} className="s-curita">
    <rect x="-22" y="-8.500" width="44" height="17" rx="8.500" />
    <rect className="s-c-gasa" x="-8" y="-8.500" width="16" height="17" />
    <path d="M-15-3h.01M-15 3h.01M15-3h.01M15 3h.01M-4-3h.01M4-3h.01M0 0h.01M-4 3h.01M4 3h.01" />
  </g>
);

/** Las burbujas de un blíster: las que quedan van llenas, y las demás, rotas. */
export function Blister({ de, nuevas = 0 }: { de: Remedio; nuevas?: number }) {
  const [c, f] = [de.trae / 2, 2];
  return (
    <svg className="s-blister" viewBox={`0 0 ${c * 30 + 14} ${f * 32 + 14}`} aria-hidden="true">
      <rect x="1.500" y="1.500" width={c * 30 + 11} height={f * 32 + 11} rx="10" />
      <path className="s-b-corte" d={`M8 ${f * 16 + 7}H${c * 30 + 6}`} />
      {Array.from({ length: de.trae }, (_, i) => {
        const [x, y] = [22 + Math.floor(i / 2) * 30, 23 + (i % 2) * 32];
        const queda = i >= de.trae - de.quedan;
        return (
          <g key={i} transform={`translate(${x} ${y})`} className={queda ? 's-b-llena' : 's-b-rota'}>
            <circle r="12" />
            {queda ? (
              <g className={nuevas ? 's-b-nueva' : undefined} style={{ '--n': i } as CSSProperties}>
                {de.forma === 'capsula' ? <><rect className="s-p-a" x="-9" y="-4.500" width="18" height="9" rx="4.500" transform="rotate(-42)" /><path className="s-p-b" d="M0-4.500H4.500a4.500 4.500 0 0 1 0 9H0Z" transform="rotate(-42)" /></> : <circle className="s-p-c" r="7.500" />}
              </g>
            ) : (
              <path d="M-6-3l4 2 2-5 2 5 5-1-3 4 3 4-5-1-2 4-2-4-4 1 2-4z" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
