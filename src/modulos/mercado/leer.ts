import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha } from '../../base/fechas';
import { PASILLOS, UNIDADES } from './pasillos';
import type { Compra, Comprado, Cosa, DatosMercado, Pasillo, Unidad } from './tipos';

export type Descartados = Record<'cosas' | 'compras', number>;

const unPasillo = (x: unknown): Pasillo => (PASILLOS.some((p) => p.id === x) ? (x as Pasillo) : 'otros');
const unaUnidad = (x: unknown): Unidad => (typeof x === 'string' && Object.hasOwn(UNIDADES, x) ? (x as Unidad) : '');
const comprado = (x: Record<string, unknown>): Comprado => ({
  nombre: texto(x.nombre), pasillo: unPasillo(x.pasillo), cantidad: Math.max(0, numero(x.cantidad)), unidad: unaUnidad(x.unidad), precio: Math.max(0, numero(x.precio)),
});

export function leerMercado(crudo: unknown): { datos: DatosMercado; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { cosas: 0, compras: 0 };
  const [idCosa, idCompra] = [repartidorDeIds(), repartidorDeIds()];
  const cosas: Cosa[] = [];
  for (const x of lista(d.cosas)) {
    const c = objeto(x);
    if (!texto(c.nombre)) descartados.cosas++;
    else cosas.push({ id: idCosa(c.id, `sin-id-${texto(c.nombre)}`), ...comprado(c), nota: texto(c.nota), lista: c.lista === 'falta' || c.lista === 'lleva' ? c.lista : '' });
  }
  const compras: Compra[] = [];
  for (const x of lista(d.compras)) {
    const c = objeto(x);
    if (!esFecha(c.fecha)) descartados.compras++;
    else
      compras.push({
        id: idCompra(c.id, `sin-id-${c.fecha}-${numero(c.total)}`), fecha: c.fecha, lugar: texto(c.lugar), total: Math.max(0, numero(c.total)),
        cosas: lista(c.cosas).map((y) => comprado(objeto(y))).filter((y) => y.nombre), ...(texto(c.gasto) && { gasto: texto(c.gasto) }),
      });
  }
  return { datos: { version: 1, cosas, compras }, descartados };
}

/** No hay nada en la lista, ni compras, ni precios. Lo que solo se sabe cómo se llama no cuenta. */
export const estaVacio = (d: DatosMercado) => !d.compras.length && !d.cosas.some((c) => c.lista || c.precio > 0);
