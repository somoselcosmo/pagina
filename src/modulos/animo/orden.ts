import type { Marca } from './tipos';

const clave = (m: Marca) => m.fecha + m.hora;

/** Por día y por hora. Dos a la misma hora se quedan como estaban. */
export const enOrden = (l: readonly Marca[]): Marca[] => l.toSorted((a, b) => (clave(a) < clave(b) ? -1 : clave(a) > clave(b) ? 1 : 0));
