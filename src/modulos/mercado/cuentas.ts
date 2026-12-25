import { mesDe } from '../../base/fechas';
import { enLista } from '../../base/formato';
import { PASILLOS } from './pasillos';
import type { Compra, Comprado, Cosa, DatosMercado, Pasillo } from './tipos';

/** Lo que cuesta todo lo que se pidió de una cosa. 0 si no se sabe. */
export const precioDe = (c: Pick<Cosa, 'cantidad' | 'precio'>) => Math.round((c.cantidad || 1) * c.precio);
export const sumar = (l: readonly Pick<Cosa, 'cantidad' | 'precio'>[]) => l.reduce((t, c) => t + precioDe(c), 0);

export const enLaLista = (d: DatosMercado) => d.cosas.filter((c) => c.lista);

export interface Cuentas {
  todas: Cosa[];
  faltan: Cosa[];
  llevas: Cosa[];
  /** Lo que costaría todo, con los precios que se saben */
  total: number;
  llevasPlata: number;
  /** A cuántas no se les sabe el precio */
  sinPrecio: number;
}
export function cuentas(d: DatosMercado): Cuentas {
  const todas = enLaLista(d);
  const faltan = todas.filter((c) => c.lista === 'falta');
  const llevas = todas.filter((c) => c.lista === 'lleva');
  return { todas, faltan, llevas, total: sumar(todas), llevasPlata: sumar(llevas), sinPrecio: todas.filter((c) => !c.precio).length };
}

export const porPasillo = <T extends { pasillo: Pasillo }>(l: readonly T[]) =>
  PASILLOS.map((p) => ({ ...p, cosas: l.filter((c) => c.pasillo === p.id) })).filter((p) => p.cosas.length > 0);

/** Los pasillos de unas cosas, sin repetir: es lo que se ve en la bolsa. */
export const pasillosDe = (l: readonly { pasillo: Pasillo }[]) => [...new Set(l.map((c) => c.pasillo))];

/** Los nombres de las primeras, y cuántas más hay. */
export function algunas(l: readonly { nombre: string }[], tope = 3) {
  const nombres = l.slice(0, tope).map((c) => c.nombre);
  return enLista(l.length > tope ? [...nombres, `${l.length - tope}\u00a0más`] : nombres);
}

export const comprasDelMes = (d: DatosMercado, mes: string) => d.compras.filter((c) => mesDe(c.fecha) === mes);
export const totalDe = (l: readonly Compra[]) => l.reduce((t, c) => t + c.total, 0);

export const comoComprado = ({ nombre, pasillo, cantidad, unidad, precio }: Cosa): Comprado => ({ nombre, pasillo, cantidad, unidad, precio });
