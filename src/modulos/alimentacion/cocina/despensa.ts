import { diasEntre } from '../../../base/fechas';
import { marcarEnCasa } from './cambios';
import { COSAS, type IdCosa } from './cosas';
import { claveDe } from './renglon';
import type { DatosCocina } from './tipos';

/*
 * Lo que hay en la casa: lo que marcó la persona y lo que compró en Mercado. Lo comprado no se copia: se mira en la cartelera
 * cada vez. Así, si la compra se deshace o se borra, aquí también se quita.
 */

/** Algo que se compró, como lo cuelga Mercado. */
export interface Comprado {
  nombre: string;
  fecha: string;
  compra: string;
}

/** Lo que se compró hace más de un mes ya se pudo acabar. Lo fresco dura menos (compras.ts); lo que marcó la persona se queda. */
const CUENTA = 30;

/** La última compra de cada cosa. */
export function ultimas(comprado: readonly Comprado[]): ReadonlyMap<string, Comprado> {
  const l = new Map<string, Comprado>();
  for (const x of comprado) {
    const clave = claveDe(x.nombre);
    const era = l.get(clave);
    if (!era || x.fecha >= era.fecha) l.set(clave, x);
  }
  return l;
}

/** Los datos con lo comprado puesto en la casa. Son para mostrar: no se guardan. */
export function conCompras(c: DatosCocina, l: ReadonlyMap<string, Comprado>, hoy: string): DatosCocina {
  const casa = { ...c.casa };
  for (const [clave, { fecha, compra }] of l) {
    if (c.acabado[clave] === compra || diasEntre(fecha, hoy) > CUENTA) continue;
    if (!casa[clave] || casa[clave] < fecha) casa[clave] = fecha;
  }
  return { ...c, casa };
}

/** Marca que hay, o que ya no hay. Si no hay algo que se compró, esa compra deja de contar, y lo que se pidió se puede volver a pedir. */
export function marcarCosas(c: DatosCocina, claves: readonly string[], hay: boolean, l: ReadonlyMap<string, Comprado>, hoy: string): DatosCocina {
  for (const clave of claves) {
    c = marcarEnCasa(c, clave, hay ? hoy : null);
    const compra = l.get(clave)?.compra;
    if (hay || !compra || c.acabado[clave] === compra) continue;
    const menu = Object.entries(c.menu).map(([dia, platos]) => [dia, platos.map((p) => {
      if (p.hecho || !Object.hasOwn(p.pedido, clave)) return p;
      const { [clave]: _, ...pedido } = p.pedido;
      return { ...p, pedido };
    })] as const);
    c = { ...c, menu: Object.fromEntries(menu), acabado: { ...c.acabado, [clave]: compra } };
  }
  return c;
}

/** Lo que casi siempre hay en una cocina: lo que no se daña. */
export const BASICO = (Object.keys(COSAS) as IdCosa[]).filter((id) => COSAS[id].pasillo === 'despensa');
/** Lo que hay en casi todas: sale marcado, y se puede quitar. */
export const EN_CASI_TODAS: readonly IdCosa[] = ['sal', 'aceite', 'arroz'];
