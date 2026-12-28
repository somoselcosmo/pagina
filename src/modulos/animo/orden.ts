import type { Escrito, Marca } from './tipos';

const clave = (m: Marca) => m.fecha + m.hora;

/** Por día y por hora. Dos a la misma hora se quedan como estaban. */
export const enOrden = (l: readonly Marca[]): Marca[] => l.toSorted((a, b) => (clave(a) < clave(b) ? -1 : clave(a) > clave(b) ? 1 : 0));

/** El diario, por día, y la versión que le toca a los datos con él. */
export const conEscritos = (l: readonly Escrito[]): { version: 1 | 2; escritos: Escrito[] } => ({
  version: l.length ? 2 : 1,
  escritos: l.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
});
