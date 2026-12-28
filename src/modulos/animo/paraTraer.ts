import { deFechaAFecha } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import type { DatosAnimo } from './tipos';

/** Lo de Ánimo que se muestra al traer un archivo o al borrar. */

export const enPartes = ({ marcas, cosas, escritos }: Record<'marcas' | 'cosas' | 'escritos', number>): string[] => [
  ...(marcas ? [cuantos(marcas, 'marca de ánimo', 'marcas de ánimo')] : []),
  ...(escritos ? [cuantos(escritos, 'hoja del diario', 'hojas del diario')] : []),
  ...(cosas ? [cuantos(cosas, 'cosa para el paraguas', 'cosas para el paraguas')] : []),
];

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosAnimo): string[] => enPartes({ marcas: d.marcas.length, cosas: d.cosas.length, escritos: d.escritos.length });

export function filasTotales(d: DatosAnimo, hoy: string): [string, string][] {
  const fechas = [...new Set(d.marcas.map((m) => m.fecha))];
  return [
    ['Marcas', cuantos(d.marcas.length, 'marca', 'marcas')],
    ['Días marcados', cuantos(fechas.length, 'día', 'días')],
    ...(d.escritos.length ? ([['Diario', cuantos(d.escritos.length, 'hoja', 'hojas')]] as [string, string][]) : []),
    ['Cosas escritas', String(d.marcas.filter((m) => m.texto).length + d.cosas.length)],
    ...(fechas.length ? ([['Fechas', deFechaAFecha(fechas[0], fechas.at(-1)!, hoy)]] as [string, string][]) : []),
  ];
}
