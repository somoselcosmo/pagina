import { deFechaAFecha } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import type { DatosHabitos } from './tipos';

/** Lo de Hábitos que se muestra al traer un archivo o al borrar. */

const marcas = (d: DatosHabitos) => d.habitos.flatMap((h) => Object.keys({ ...h.hechos, ...h.vistos }));

export const enPartes = ({ habitos, dias }: Record<'habitos' | 'dias', number>): string[] => [
  ...(habitos ? [cuantos(habitos, 'hábito', 'hábitos')] : []),
  ...(dias ? [cuantos(dias, 'día marcado', 'días marcados')] : []),
];

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosHabitos): string[] => enPartes({ habitos: d.habitos.length, dias: marcas(d).length });

export function filasTotales(d: DatosHabitos, hoy: string): [string, string][] {
  const fechas = marcas(d).toSorted();
  return [
    ['Hábitos', String(d.habitos.length)],
    ['Días marcados', cuantos(fechas.length, 'día', 'días')],
    ...(fechas.length ? ([['Fechas', deFechaAFecha(fechas[0], fechas.at(-1)!, hoy)]] as [string, string][]) : []),
  ];
}
