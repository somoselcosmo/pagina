import { deFechaAFecha } from '../../base/fechas';
import { cuantos, dinero } from '../../base/formato';
import { enLaLista, totalDe } from './cuentas';
import type { DatosMercado } from './tipos';

/** Lo de Mercado que se muestra al traer un archivo o al borrar. */

const lasQueHay = (l: readonly (readonly [number, string, string])[]) => l.filter(([n]) => n > 0).map(([n, uno, varios]) => cuantos(n, uno, varios));

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosMercado): string[] =>
  lasQueHay([
    [enLaLista(d).length, 'cosa en la lista', 'cosas en la lista'],
    [d.compras.length, 'compra', 'compras'],
    [d.cosas.filter((c) => c.precio > 0).length, 'precio', 'precios'],
  ]);

/** Lo que el archivo agrega, o lo que venía dañado y no se puede traer. */
export const enPartes = ({ cosas, compras }: Record<'cosas' | 'compras', number>): string[] =>
  lasQueHay([
    [compras, 'compra', 'compras'],
    [cosas, 'cosa', 'cosas'],
  ]);

export function filasTotales(d: DatosMercado, hoy: string): [string, string][] {
  const fechas = d.compras.map((c) => c.fecha).toSorted();
  return [
    ['En la lista', cuantos(enLaLista(d).length, 'cosa', 'cosas')],
    ['Compras', String(fechas.length)],
    ...(fechas.length ? ([['Gastado en total', dinero(totalDe(d.compras))], ['Fechas', deFechaAFecha(fechas[0], fechas.at(-1)!, hoy)]] as [string, string][]) : []),
  ];
}
