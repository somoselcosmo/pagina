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

/** Para cuántos es, y lo que ya se le pidió a Mercado. */
type Plato = Pick<EnMenu, 'personas' | 'pedido'>;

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
function sinPedir({ pedido }: Plato, { clave, cantidad }: Pedido): number | null {
  if (!Object.hasOwn(pedido, clave)) return cantidad;
  const falta = cantidad - pedido[clave];
  return falta >= 0.5 ? falta : null;
}

/** Lo de todos los platos que se van a cocinar. */
export const loQueSePide = (c: DatosCocina, hoy: string, recetas: Recetario) => sumar(c, hoy, porCocinar(c, hoy, recetas));

/** Lo de un solo plato, esté o no en el menú. */
export const loDeUno = (c: DatosCocina, hoy: string, receta: Receta, plato: Plato) => sumar(c, hoy, [{ plato, receta }]);

function sumar(c: DatosCocina, hoy: string, platos: readonly { plato: Plato; receta: Receta }[]): Falta[] {
  const l = new Map<string, { x: Pedido & { pasillo: Pasillo }; toda: number; falta: number; faltan: Set<string>; todos: Set<string> }>();
  for (const { plato, receta } of platos) {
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

/** Lo pedido de un plato, con lo que se acaba de pedir. El mismo, si no se pidió nada nuevo. */
export function conPedido(plato: Plato, receta: Receta, claves: readonly string[]): EnMenu['pedido'] {
  const suyo = loSuyo(receta, plato.personas).filter((x) => claves.includes(x.clave) && sinPedir(plato, x) !== null);
  // Lo que no se sabe cuánto es queda con una marca.
  return suyo.length ? { ...plato.pedido, ...Object.fromEntries(suyo.map((x) => [x.clave, x.cantidad || 1])) } : plato.pedido;
}

/** El plato del menú que es esa receta: el de ese día o, sin día, el primero que falta por cocinar. */
export function enElMenu(c: DatosCocina, hoy: string, dia: string, receta: string): { dia: string; plato: EnMenu } | null {
  for (const d of dia ? [dia] : losDias(hoy)) {
    const plato = platosDe(c, d).find((p) => p.receta === receta && !p.hecho);
    if (plato) return { dia: d, plato };
  }
  return null;
}

/** Lo que se pidió desde la receta queda en su plato del menú. Si no está en el menú, no cambia nada. */
export function anotarEnUno(c: DatosCocina, hoy: string, dia: string, receta: Receta, personas: number, claves: readonly string[]): DatosCocina {
  const suyo = enElMenu(c, hoy, dia, receta.id);
  if (!suyo) return c;
  const pedido = conPedido({ personas, pedido: suyo.plato.pedido }, receta, claves);
  return { ...c, menu: { ...c.menu, [suyo.dia]: c.menu[suyo.dia].map((p) => (p === suyo.plato ? { ...p, pedido } : p)) } };
}

/** Deja anotado en cada plato lo que se pidió, para no pedirlo otra vez. Solo lo de `claves`. */
export function anotarPedido(c: DatosCocina, hoy: string, recetas: Recetario, claves: readonly string[]): DatosCocina {
  const menu = { ...c.menu };
  for (const { dia, plato, receta } of porCocinar(c, hoy, recetas)) {
    const pedido = conPedido(plato, receta, claves);
    if (pedido === plato.pedido) continue;
    menu[dia] = menu[dia].map((p) => (p === plato ? { ...plato, pedido } : p));
  }
  return { ...c, menu };
}

/** Lo que hay que tener para una receta y no está en la casa. */
export const leFalta = (c: DatosCocina, r: Receta, hoy: string) => loSuyo(r, 1).filter((x) => !hayEnCasa(c, x, hoy));

/** Qué parte de lo que lleva una receta ya está en la casa, de 0 a 1. Con eso, «Lléname la semana» escoge primero. */
export function parteQueHay(c: DatosCocina, r: Receta, hoy: string): number {
  const todo = loSuyo(r, 1).length;
  return todo ? 1 - leFalta(c, r, hoy).length / todo : 0;
}
