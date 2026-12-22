/** Cambios en listas de cosas con id. Devuelven otra lista: la de antes queda igual, para poder deshacer. */

export interface ConId {
  id: string;
}

/** Reemplaza el que tenga el mismo id. Si no está, lo agrega (en `lugar`, o al final). */
export function poner<T extends ConId>(l: readonly T[], x: T, lugar = l.length): T[] {
  const i = l.findIndex((y) => y.id === x.id);
  return i === -1 ? l.toSpliced(lugar, 0, x) : l.with(i, x);
}

export const quitar = <T extends ConId>(l: readonly T[], id: string): T[] => l.filter((x) => x.id !== id);
