import type { Vez } from './tipos';

/** De la más vieja a la más nueva. Dos del mismo día se quedan como estaban. */
export const enOrden = (l: readonly Vez[]): Vez[] => l.toSorted((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
