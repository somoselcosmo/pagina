import type { Abono, DatosFinanzas, Deuda, Meta, Movimiento, TipoMovimiento } from './tipos';
import { sinTildes } from '../../base/formato';

/*
 * Los cambios que se pueden hacer. Cada función recibe los datos y devuelve otros nuevos,
 * sin tocar los de antes: así, deshacer es volver a poner la pieza que cambió.
 */

interface ConId {
  id: string;
}

/** Reemplaza el que tenga el mismo id. Si no está, lo agrega (en `lugar`, o al final). */
function poner<T extends ConId>(l: T[], x: T, lugar = l.length): T[] {
  const i = l.findIndex((y) => y.id === x.id);
  return i === -1 ? l.toSpliced(lugar, 0, x) : l.with(i, x);
}
const quitar = <T extends ConId>(l: T[], id: string): T[] => l.filter((x) => x.id !== id);

export const ponerMovimiento = (d: DatosFinanzas, m: Movimiento, lugar?: number): DatosFinanzas => ({
  ...d, movimientos: poner(d.movimientos, m, lugar),
});
export const quitarMovimiento = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, movimientos: quitar(d.movimientos, id) });

export const ponerMeta = (d: DatosFinanzas, m: Meta, lugar?: number): DatosFinanzas => ({ ...d, metas: poner(d.metas, m, lugar) });
export const quitarMeta = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, metas: quitar(d.metas, id) });

export const ponerDeuda = (d: DatosFinanzas, x: Deuda, lugar?: number): DatosFinanzas => ({ ...d, deudas: poner(d.deudas, x, lugar) });
export const quitarDeuda = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, deudas: quitar(d.deudas, id) });

/** Agrega un aporte (negativo si es un retiro). */
export const aportar = (d: DatosFinanzas, id: string, a: Abono): DatosFinanzas => ({
  ...d, metas: d.metas.map((m) => (m.id === id ? { ...m, aportes: [...m.aportes, a] } : m)),
});
export const abonar = (d: DatosFinanzas, id: string, a: Abono): DatosFinanzas => ({
  ...d, deudas: d.deudas.map((x) => (x.id === id ? { ...x, abonos: [...x.abonos, a] } : x)),
});

/** Quita el último abono igual a este: así se deshace uno recién anotado. */
function sinUltimo(l: Abono[], a: Abono): Abono[] {
  const i = l.findLastIndex((x) => x.fecha === a.fecha && x.monto === a.monto);
  return i === -1 ? l : l.toSpliced(i, 1);
}
export const deshacerAporte = (d: DatosFinanzas, id: string, a: Abono): DatosFinanzas => ({
  ...d, metas: d.metas.map((m) => (m.id === id ? { ...m, aportes: sinUltimo(m.aportes, a) } : m)),
});
export const deshacerAbono = (d: DatosFinanzas, id: string, a: Abono): DatosFinanzas => ({
  ...d, deudas: d.deudas.map((x) => (x.id === id ? { ...x, abonos: sinUltimo(x.abonos, a) } : x)),
});

/** Pone el límite de una categoría, o lo quita si es 0. */
export function ponerLimite(d: DatosFinanzas, categoria: string, limite: number): DatosFinanzas {
  const otros = Object.entries(d.presupuestos).filter(([c]) => c !== categoria);
  if (!(limite > 0)) return { ...d, presupuestos: Object.fromEntries(otros) };
  // Si ya tenía límite, se queda en su lugar.
  const entradas = Object.hasOwn(d.presupuestos, categoria)
    ? Object.entries(d.presupuestos).map(([c, v]) => [c, c === categoria ? limite : v] as const)
    : [...otros, [categoria, limite] as const];
  return { ...d, presupuestos: Object.fromEntries(entradas) };
}

export const existeCategoria = (d: DatosFinanzas, tipo: TipoMovimiento, nombre: string) =>
  d.categorias[tipo].some((c) => sinTildes(c) === sinTildes(nombre));

export function ponerCategoria(d: DatosFinanzas, tipo: TipoMovimiento, nombre: string, lugar?: number): DatosFinanzas {
  if (d.categorias[tipo].includes(nombre)) return d;
  return { ...d, categorias: { ...d.categorias, [tipo]: d.categorias[tipo].toSpliced(lugar ?? d.categorias[tipo].length, 0, nombre) } };
}

/** Quita la categoría y su límite. Los movimientos que la usan se quedan como están. */
export function quitarCategoria(d: DatosFinanzas, tipo: TipoMovimiento, nombre: string): DatosFinanzas {
  if (d.categorias[tipo].length <= 1) return d;
  const sin = { ...d, categorias: { ...d.categorias, [tipo]: d.categorias[tipo].filter((c) => c !== nombre) } };
  return tipo === 'gasto' ? ponerLimite(sin, nombre, 0) : sin;
}
