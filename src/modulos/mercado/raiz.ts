import { sinTildes } from '../../base/formato';

/** Palabras que no cambian lo que es: «crema para manos» es crema de manos. */
const NO_DICEN = new Set(['de', 'del', 'la', 'el', 'las', 'los', 'para', 'con', 'en', 'al']);

/** Para reconocer «tomates», «Tomate» y «TOMATE» como lo mismo. */
export const raiz = (texto: string) =>
  sinTildes(texto)
    .replace(/[^a-z0-9ñ ]/g, ' ')
    .split(/\s+/)
    .filter((p) => p && !NO_DICEN.has(p))
    .map((p) => p.replace(/s$/, '').replace(/e$/, '').replace(/z$/, 'c'))
    .join(' ');
