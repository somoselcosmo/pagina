import type { ReactNode } from 'react';

/*
 * Las flores de Hábitos: cinco formas y siete colores. Cada hábito tiene la suya, y es la misma en su renglón, en el
 * mes y en la matera (Matera.tsx). Van centradas en 0, 0 y caben en un cuadro de 84.
 */

/** Pétalo, línea, centro y capullo */
export const COLORES_FLOR = {
  rosado: ['#f7a3ba', '#a13a5c', '#fff0c4', '#fee3ea'],
  turquesa: ['#7fd6d3', '#13696b', '#fff1b5', '#d6f5f4'],
  dorado: ['#fbd661', '#95700a', '#c87f35', '#fcf0c4'],
  rojo: ['#f48c82', '#98312c', '#ffe49a', '#fee3df'],
  azul: ['#93bdf7', '#2a5cab', '#fff1b5', '#dceafe'],
  morado: ['#c0a8f2', '#5d4299', '#ffe08a', '#ece5fe'],
  naranja: ['#f9a267', '#a9500f', '#ffe49a', '#fde3d0'],
} satisfies Record<string, [string, string, string, string]>;

/** Cuántos pétalos, cómo es cada uno y qué tan grande es el centro */
const FORMAS = {
  corazon: [6, 'M0 0C-18-9-21-32-9-36C-4-37.5-1-35 0-31C1-35 4-37.5 9-36C21-32 18-9 0 0Z', 9.5],
  cinco: [5, 'M0 0C-25-5-25-35 0-35C25-35 25-5 0 0Z', 9],
  sol: [12, 'M0 0C-8-12-8-27 0-37C8-27 8-12 0 0Z', 13],
  estrella: [6, 'M0 0C-17-10-15-25 0-38C15-25 17-10 0 0Z', 9],
  margarita: [9, 'M0 0C-10-9-11-31 0-36C11-31 10-9 0 0Z', 10.5],
} satisfies Record<string, [number, string, number]>;

export type ColorFlor = keyof typeof COLORES_FLOR;
export type Forma = keyof typeof FORMAS;
export interface CualFlor {
  forma: Forma;
  color: ColorFlor;
}

export const esForma = (x: unknown): x is Forma => typeof x === 'string' && Object.hasOwn(FORMAS, x);
export const esColorFlor = (x: unknown): x is ColorFlor => typeof x === 'string' && Object.hasOwn(COLORES_FLOR, x);

const colores = Object.keys(COLORES_FLOR) as ColorFlor[];
const formas = Object.keys(FORMAS) as Forma[];
/** Todas las que hay, en un orden en que las que quedan juntas no se parecen. */
export const FLORES: readonly CualFlor[] = Array.from({ length: colores.length * formas.length }, (_, i) => ({ forma: formas[i % formas.length], color: colores[i % colores.length] }));

/** Los pétalos y, en la mitad, su centro o lo que se le ponga. Va dentro de un <svg> o de un <g>. */
export function Petalos({ forma, color, linea = 4.2, children }: CualFlor & { linea?: number; children?: ReactNode }) {
  const [petalo, borde, centro] = COLORES_FLOR[color];
  const [n, d, r] = FORMAS[forma];
  return (
    <>
      <g fill={petalo} stroke={borde} strokeWidth={linea} strokeLinejoin="round">
        {Array.from({ length: n }, (_, i) => (
          <path key={i} d={d} transform={`rotate(${(360 / n) * i})`} />
        ))}
      </g>
      {children ?? <circle r={r} fill={centro} stroke={borde} strokeWidth={linea} />}
    </>
  );
}

const VERDE = ['#8ccb62', '#457a28'];

/** Todavía cerrada: asoma su color. Si hoy no toca, está toda verde. */
export function Capullo({ color, verde, linea = 4.2 }: { color: ColorFlor; verde?: boolean; linea?: number }) {
  const [petalo, borde, , capullo] = verde ? ['#a9d885', VERDE[1], '', '#cfeab8'] : COLORES_FLOR[color];
  return (
    <g strokeWidth={linea} strokeLinejoin="round" strokeLinecap="round">
      <path d="M0 3C-16-3-14-27 0-39C14-27 16-3 0 3Z" fill={capullo} stroke={borde} />
      <path d="M1-35C-7-25-7-16-3-9" fill="none" stroke={petalo} />
      <path d="M0 6C-15 4-18-8-14-18C-8-13-3-9 0-8C3-9 8-13 14-18C18-8 15 4 0 6Z" fill={VERDE[0]} stroke={VERDE[1]} />
    </g>
  );
}

/** Una flor suelta. */
export default function Flor(f: CualFlor) {
  return (
    <svg className="flor" viewBox="-42 -42 84 84" aria-hidden="true" focusable="false">
      <Petalos {...f} />
    </svg>
  );
}
