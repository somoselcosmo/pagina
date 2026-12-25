import type { ConId } from './listas';

/*
 * Deshacer un cambio cualquiera. Se compara cómo estaba con cómo quedó y se devuelve solo eso: si entretanto se
 * anotó algo más, en esta pestaña o en otra, se queda. Los cambios de cada módulo dejan intacto lo que no tocan (su
 * cambios.ts), así que basta con mirar cuáles piezas son otras.
 */

/** Una lista de cosas con id. */
export function deLista<T extends ConId>(ahora: T[], antes: T[], despues: T[]): T[] {
  const [eran, quedaron] = [antes, despues].map((l) => new Map(l.map((x) => [x.id, x])));
  const l = ahora.flatMap((x) => {
    const era = eran.get(x.id);
    if (!era) return quedaron.has(x.id) ? [] : [x];
    return [era !== quedaron.get(x.id) && quedaron.has(x.id) ? era : x];
  });
  // Lo que se había quitado vuelve a su lugar.
  antes.forEach((x, i) => {
    if (!quedaron.has(x.id) && !l.some((y) => y.id === x.id)) l.splice(i, 0, x);
  });
  return enOrden(l, antes, (x) => x.id);
}

/** Si son los mismos de antes, en el orden en que estaban. */
function enOrden<T>(l: T[], antes: T[], clave: (x: T) => string): T[] {
  const lugar = new Map(antes.map((x, i) => [clave(x), i]));
  if (l.length !== antes.length || l.some((x) => !lugar.has(clave(x)))) return l;
  return l.toSorted((a, b) => lugar.get(clave(a))! - lugar.get(clave(b))!);
}

/** Una lista de nombres. */
export function deNombres(ahora: string[], antes: string[], despues: string[]): string[] {
  const l = ahora.filter((x) => antes.includes(x) || !despues.includes(x));
  antes.forEach((x, i) => {
    if (!despues.includes(x) && !l.includes(x)) l.splice(i, 0, x);
  });
  return enOrden(l, antes, (x) => x);
}

/** Un valor para cada nombre. */
export function dePares<V>(ahora: Record<string, V>, antes: Record<string, V>, despues: Record<string, V>): Record<string, V> {
  const l = Object.entries(ahora).flatMap(([k, v]): [string, V][] => {
    if (antes[k] === despues[k]) return [[k, v]];
    return Object.hasOwn(antes, k) ? [[k, antes[k]]] : [];
  });
  for (const [k, v] of Object.entries(antes)) if (!Object.hasOwn(despues, k) && !l.some(([x]) => x === k)) l.push([k, v]);
  return Object.fromEntries(enOrden(l, Object.entries(antes), ([k]) => k));
}
