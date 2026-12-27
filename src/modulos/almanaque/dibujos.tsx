import type { CSSProperties } from 'react';
import Icono, { type NombreIcono } from '../../piezas/Icono';
import type { IdModulo } from '../catalogo';
import { luna } from './luna';

/* Los dibujos chicos de la hoja: la luna, los sellos de tinta y lo que se hace a lápiz. */

/** Como en los almanaques de papel: lo oscuro va en tinta y lo alumbrado se ve. */
export function Luna({ fecha }: { fecha: string }) {
  const { luz, crece } = luna(fecha);
  const lado = crece ? 1 : -1;
  return (
    <svg className="al-luna" viewBox="-16 -16 32 32" aria-hidden="true">
      <circle className="al-luna-oscura" r="13" />
      <path className="al-luna-clara" transform={`scale(${lado} 1)`} d={`M0-13A13 13 0 0 1 0 13A${(13 * Math.abs(1 - 2 * luz)).toFixed(2)} 13 0 0 ${luz > 0.5 ? 1 : 0} 0-13Z`} />
      {luz > 0.3 && (
        <g className="al-luna-crater" transform={`scale(${lado} 1)`}>
          <circle cx="5" cy="-4" r="2.6" />
          <circle cx="7" cy="4.5" r="1.6" />
          {luz > 0.6 && <circle cx="-1.5" cy="5" r="2.2" />}
        </g>
      )}
      <circle className="al-luna-borde" r="13" />
    </svg>
  );
}

const FLOR = (
  <>
    {[0, 72, 144, 216, 288].map((g) => (
      <path key={g} transform={`rotate(${g} 12 12)`} d="M10.4 9.3C7.6 6.6 8.9 2.7 12 2.7S16.4 6.6 13.6 9.3" />
    ))}
    <circle cx="12" cy="12" r="2.9" />
  </>
);
/** El dibujo del sello de cada módulo. Uno que no esté aquí pone un chulo. */
const SELLOS: Partial<Record<IdModulo, NombreIcono>> = { finanzas: 'ahorro', alimentacion: 'aguacate', mercado: 'mercado', animo: 'cometa', casa: 'casa', estanteria: 'estante', salud: 'corriendo' };

/** Cada cosa lleva su sello torcido distinto, pero siempre igual. */
const torcido = (id: string) => ([...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7) % 17) - 8;

/** El sello de tinta de un módulo, un poco torcido y con la tinta gastada. Su color está en estilos/papel.css. */
export const Sello = ({ de, id = '' }: { de: IdModulo; id?: string }) => (
  <i className="al-sello" data-de={de} style={{ '--giro': `${id && torcido(id)}deg` } as CSSProperties} aria-hidden="true">
    {de === 'habitos' ? <Icono tamano={21} grosor={2.1}>{FLOR}</Icono> : <Icono nombre={SELLOS[de] ?? 'listo'} tamano={20} grosor={2.3} />}
  </i>
);

/** El cuadrito para marcar, hecho a mano. */
export const Cuadrito = () => (
  <svg className="al-cuadrito" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <path d="M5.5 6.2C10 5.2 16 5.5 20.7 5C21.3 9.5 20.7 15 21 20.4C16 21.2 10 20.5 5.2 21C4.8 16 5.8 11 5 5.7" />
    <path className="al-chulo" pathLength="1" d="M8.5 13.5L12.5 18L22.5 3.5" />
  </svg>
);

/** La torta de los cumpleaños, también a lápiz. */
export const Torta = () => (
  <svg className="al-cuadrito" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M4.5 27.5C12 28.3 21 28 27.7 27.4M6.3 27.3C5.9 23.5 6 20 6.3 16.7C12.6 16 19.5 16.1 25.8 16.6C26.2 20 26.1 23.8 25.9 27.2M6.3 20.7C8.3 23.3 10.4 23 11.8 20.8C13.3 23.4 16.4 23.4 18 20.7C19.7 23.4 23.3 23.3 25.9 20.6M16 16V10.2" />
    <path className="al-llamita" d="M16 9.3C13.5 7.6 15.9 5.7 16.1 3.3C18.3 5.6 18.4 8 16 9.3Z" />
  </svg>
);

/** Un renglón que no se alcanza a leer: en las hojas chicas dice que hay algo escrito. */
export const GARABATO = 'M0 0C2-4 4-4 5 0S8 4 10 0 13-4 15 0 18 4 20 0 23-3 25 0';
