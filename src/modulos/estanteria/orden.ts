import type { Final } from './tipos';

/** Para comparar cuándo fue: lo que no se sabe va antes de todo, y de un año sin día, antes que lo de ese año. */
const menor = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** De la más vieja a la más nueva. Dos del mismo día se quedan como estaban. */
export const enOrden = (l: readonly Final[]): Final[] => l.toSorted((a, b) => menor(a.fecha, b.fecha));
