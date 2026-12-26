import { diasEntre } from '../../../base/fechas';
import { losDias, platosDe } from './cambios';
import { cuantoSeCompra, renglonDeMercado, type Pedido } from './cantidades';
import { PASILLOS, type Pasillo } from './cosas';
import type { Receta } from './receta';
import type { Recetario } from './recetas';
import type { DatosCocina, EnMenu } from './tipos';

/** Lo que falta para cocinar el menú: se suma lo de todos los platos, y se quita lo que hay en la casa y lo que ya se pidió. */

/** Lo fresco se acaba o se daña: la marca de que hay en la casa dura una semana. Lo de la despensa se queda. */
const FRESCO: readonly Pasillo[] = ['verduras', 'carnes', 'lacteos', 'panaderia'];
const DURA = 7;

export function hayEnCasa(c: DatosCocina, { clave, pasillo }: { clave: string; pasillo: Pasillo }, hoy: string): boolean {
  const desde = c.casa[clave];
  return !!desde && (!FRESCO.includes(pasillo) || diasEntre(desde, hoy) < DURA);
}

export interface Falta {
  clave: string;
  nombre: string;
  pasillo: Pasillo;
  /** 'casa': ya hay; 'pedido': ya está en Mercado; 'falta': hay que comprarlo */
  como: 'casa' | 'pedido' | 'falta';
  /** «2 libras», o '' si no se sabe cuánto. De lo que falta, solo lo que falta */
  cuanto: string;
  /** Para qué platos */
  para: string[];
  pide: Pedido;
}

/** Los platos que todavía se van a cocinar, con su receta. Si la receta ya no existe, no cuentan. */
const porCocinar = (c: DatosCocina, hoy: string, recetas: Recetario) =>
  losDias(hoy).flatMap((dia) => platosDe(c, dia).flatMap((plato) => {
    const receta = recetas.get(plato.receta);
    return receta && !plato.hecho ? [{ dia, plato, receta }] : [];
  }));

/** Lo que se le pide a Mercado por un plato, sumado: una receta puede traer lo mismo dos veces, como el tomate del hogao. */
function loSuyo(receta: Receta, personas: number) {
  const l = new Map<string, ReturnType<Receta['lleva'][number]['compra']>[number]>();
  for (const x of receta.lleva.flatMap((y) => y.compra(personas))) {
    const ya = l.get(x.clave);
    l.set(x.clave, ya ? { ...ya, cantidad: ya.cantidad + x.cantidad } : x);
  }
  return [...l.values()];
}

/** Lo que falta por pedir para un plato: null si ya está todo. Lo que no se sabe cuánto es se pide una sola vez. */
function sinPedir({ pedido }: EnMenu, { clave, cantidad }: Pedido): number | null {
  if (!Object.hasOwn(pedido, clave)) return cantidad;
  const falta = cantidad - pedido[clave];
  return falta >= 0.5 ? falta : null;
}

export function loQueSePide(c: DatosCocina, hoy: string, recetas: Recetario): Falta[] {
  const l = new Map<string, { x: Pedido & { pasillo: Pasillo }; toda: number; falta: number; faltan: Set<string>; todos: Set<string> }>();
  for (const { plato, receta } of porCocinar(c, hoy, recetas)) {
    for (const x of loSuyo(receta, plato.personas)) {
      const y = l.get(x.clave) ?? { x, toda: 0, falta: 0, faltan: new Set(), todos: new Set() };
      y.toda += x.cantidad;
      y.todos.add(receta.corto);
      const falta = sinPedir(plato, x);
      if (falta !== null) {
        y.falta += falta;
        y.faltan.add(receta.corto);
      }
      l.set(x.clave, y);
    }
  }
  const orden = PASILLOS.map(([id]) => id);
  return [...l.values()]
    .map(({ x, toda, falta, faltan, todos }): Falta => {
      const como = hayEnCasa(c, x, hoy) ? 'casa' : faltan.size ? 'falta' : 'pedido';
      const { clave, nombre, pasillo, unidad } = x;
      const pide: Pedido = { clave, nombre, cantidad: como === 'falta' ? falta : toda, ...(unidad && { unidad }) };
      return { clave, nombre, pasillo, como, cuanto: cuantoSeCompra(pide), para: [...(como === 'falta' ? faltan : todos)], pide };
    })
    .sort((a, b) => orden.indexOf(a.pasillo) - orden.indexOf(b.pasillo));
}

/** La lista como la escribiría una persona, con los pasillos: así la entiende Mercado. */
export const enTexto = (l: readonly Falta[]) =>
  PASILLOS.flatMap(([id, nombre]) => {
    const suyos = l.filter((x) => x.pasillo === id).map((x) => renglonDeMercado(x.pide));
    return suyos.length ? [`${nombre}:`, ...suyos] : [];
  }).join('\n');

/** Deja anotado en cada plato lo que se pidió, para no pedirlo otra vez. Solo lo de `claves`. */
export function anotarPedido(c: DatosCocina, hoy: string, recetas: Recetario, claves: readonly string[]): DatosCocina {
  const menu = { ...c.menu };
  for (const { dia, plato, receta } of porCocinar(c, hoy, recetas)) {
    const suyo = loSuyo(receta, plato.personas).filter((x) => claves.includes(x.clave) && sinPedir(plato, x) !== null);
    if (!suyo.length) continue;
    // Lo que no se sabe cuánto es queda con una marca.
    const pedido = { ...plato.pedido, ...Object.fromEntries(suyo.map((x) => [x.clave, x.cantidad || 1])) };
    menu[dia] = menu[dia].map((p) => (p === plato ? { ...plato, pedido } : p));
  }
  return { ...c, menu };
}

/** Lo que hay que tener para una receta y no está en la casa. */
export const leFalta = (c: DatosCocina, r: Receta, hoy: string) => loSuyo(r, 1).filter((x) => !hayEnCasa(c, x, hoy));
