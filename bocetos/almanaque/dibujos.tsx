/* Los dibujos chicos: el almanaque de Inicio, la luna, los sellos de tinta de cada módulo y las rayas de lápiz. */
import type { CSSProperties } from 'react';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import { luna } from './dias';

export type De = 'yo' | 'finanzas' | 'alimentacion' | 'mercado' | 'habitos' | 'animo' | 'casa';

// ---------- El personaje ----------

export type Cara = 'bien' | 'feliz' | 'pesado';
const BOCA: Record<Cara, string> = { bien: 'M-9 9C-5 16 5 16 9 9', feliz: 'M-11 7C-7 19 7 19 11 7', pesado: 'M-10 14C-6 8-2 8 1 12S8 16 11 11' };

/** Un almanaque de pared con la fecha de verdad. Si el día viene pesado, se ladea y suda. */
export function Almanaquito({ dia, rojo, cara = 'bien' }: { dia: number; rojo?: boolean; cara?: Cara }) {
  return (
    <svg className="q-almanaque" viewBox="0 0 240 246" data-cara={cara} role="img" aria-label={`Almanaque en el día ${dia}`}>
      <g className="q-cuelga">
        <path className="q-pita" d="M66 66L120 18L174 66" />
        <circle className="q-puntilla" cx="120" cy="17" r="8" />
        <rect className="q-carton" x="30" y="58" width="180" height="172" rx="24" />
        <path className="q-canto" d="M56 204H188V210C188 214 185 217 181 217H63C59 217 56 214 56 210Z" />
        <path className="q-hoja" d="M52 90H188V178C176 178 162 190 160 208H60C55 208 52 205 52 200Z" />
        <path className="q-tira" d="M52 76C52 71 56 68 60 68H180C184 68 188 71 188 76V96H52Z" />
        <path className="q-grapa" d="M80 82H98M142 82H160" />
        <text className="q-numero" x="120" y="163" data-rojo={rojo || undefined}>
          {dia}
        </text>
        <g className="q-cara" transform="translate(112 180)">
          {cara === 'feliz' ? (
            <path className="q-linea" d="M-31 2C-28-6-20-6-17 2M17 2C20-6 28-6 31 2" />
          ) : (
            <>
              <circle className="q-ojo" cx="-24" cy="0" r="5" />
              <circle className="q-ojo" cx="24" cy="0" r="5" />
              <circle className="q-brillo" cx="-22.4" cy="-1.7" r="1.6" />
              <circle className="q-brillo" cx="25.600" cy="-1.7" r="1.6" />
            </>
          )}
          <circle className="q-mejilla" cx="-39" cy="10" r="6.500" />
          <circle className="q-mejilla" cx="39" cy="10" r="6.500" />
          <path className="q-linea" d={BOCA[cara]} />
        </g>
        <path className="q-esquina" d="M188 178C176 178 162 190 160 208C172 207 187 195 188 178Z" />
        {cara === 'pesado' && <path className="q-sudor" d="M196 108C202 117 204 121 204 125a8 8 0 0 1-16 0C188 121 190 117 196 108Z" />}
      </g>
    </svg>
  );
}

// ---------- La luna ----------

/** Como en los almanaques de papel: lo oscuro va en tinta y lo alumbrado queda en blanco. */
export function Luna({ fecha, tamano = 34 }: { fecha: string; tamano?: number }) {
  const { luz, crece } = luna(fecha);
  const r = 13, rx = r * Math.abs(1 - 2 * luz);
  return (
    <svg className="q-luna" width={tamano} height={tamano} viewBox="-16 -16 32 32" aria-hidden="true">
      <circle className="q-luna-oscura" r={r} />
      <path className="q-luna-clara" transform={crece ? undefined : 'scale(-1 1)'} d={`M0-${r}A${r} ${r} 0 0 1 0 ${r}A${rx} ${r} 0 0 ${luz > 0.5 ? 1 : 0} 0-${r}Z`} />
      <g className="q-luna-crater" opacity={luz > 0.3 ? 1 : 0}>
        <circle cx={crece ? 5 : -5} cy="-4" r="2.600" />
        <circle cx={crece ? 7 : -7} cy="4.500" r="1.600" />
        {luz > 0.6 && <circle cx={crece ? -1.500 : 1.500} cy="5" r="2.200" />}
      </g>
      <circle className="q-luna-borde" r={r} />
    </svg>
  );
}

// ---------- Los sellos ----------

const GLIFO: Record<Exclude<De, 'yo' | 'habitos'>, NombreIcono> = { finanzas: 'ahorro', alimentacion: 'aguacate', mercado: 'mercado', animo: 'cometa', casa: 'casa' };
const FLOR = (
  <>
    {[0, 72, 144, 216, 288].map((g) => <path key={g} transform={`rotate(${g} 12 12)`} d="M10.400 9.300C7.600 6.600 8.900 2.700 12 2.700S16.400 6.600 13.600 9.300" />)}
    <circle cx="12" cy="12" r="2.900" />
  </>
);
/** Cada módulo pone su sello, un poco torcido y con la tinta gastada. */
export const Sello = ({ de, giro = 0 }: { de: Exclude<De, 'yo'>; giro?: number }) => (
  <i className="q-sello" data-de={de} style={{ '--giro': `${giro}deg` } as CSSProperties} aria-hidden="true">
    {de === 'habitos' ? <Icono tamano={21} grosor={2.1}>{FLOR}</Icono> : <Icono nombre={GLIFO[de]} tamano={20} grosor={2.3} />}
  </i>
);

// ---------- El lápiz ----------

/** El cuadrito para marcar, hecho a mano. */
export const Cuadrito = ({ marcado }: { marcado: boolean }) => (
  <svg className="q-cuadrito" width="26" height="26" viewBox="0 0 26 26" data-marcado={marcado || undefined} aria-hidden="true">
    <path d="M5.500 6.200C10 5.200 16 5.500 20.700 5C21.300 9.500 20.700 15 21 20.400C16 21.200 10 20.500 5.200 21C4.800 16 5.800 11 5 5.700" />
    <path className="q-chulo" pathLength="1" d="M8.500 13.500L12.500 18L22.500 3.500" />
  </svg>
);
/** La torta de los cumpleaños, también a lápiz. */
export const Torta = () => (
  <svg className="q-cuadrito" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M4.500 27.500C12 28.300 21 28 27.700 27.400M6.300 27.300C5.900 23.500 6 20 6.300 16.700C12.600 16 19.500 16.100 25.800 16.600C26.200 20 26.100 23.800 25.900 27.200M6.300 20.700C8.300 23.300 10.400 23 11.800 20.800C13.300 23.400 16.400 23.400 18 20.700C19.700 23.400 23.300 23.300 25.900 20.600M16 16V10.200" />
    <path className="q-llama" d="M16 9.300C13.500 7.600 15.900 5.700 16.100 3.300C18.300 5.600 18.400 8 16 9.300Z" />
  </svg>
);
/** La raya con la que se tacha. */
export const Tachon = () => (
  <svg className="q-tachon" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M0 6C12 3 22 8 34 5S58 7 70 4 90 6 100 3" />
  </svg>
);
/** Un renglón que no se alcanza a leer: en las hojas chicas dice que hay algo escrito. */
export const GARABATO = 'M0 0C2-4 4-4 5 0S8 4 10 0 13-4 15 0 18 4 20 0 23-3 25 0';
