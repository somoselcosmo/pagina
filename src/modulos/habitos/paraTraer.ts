import { deFechaAFecha } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import type { DatosHabitos } from './tipos';

/** Lo de Hábitos que se muestra al traer un archivo o al borrar. */

const marcas = (d: DatosHabitos) => [...d.habitos.flatMap((h) => Object.keys({ ...h.hechos, ...h.vistos })), ...d.huecos.flatMap((h) => h.caidas)];

export const enPartes = ({ habitos, dias, huecos }: Record<'habitos' | 'dias' | 'huecos', number>): string[] => [
  ...(habitos ? [cuantos(habitos, 'hábito', 'hábitos')] : []),
  ...(huecos ? [cuantos(huecos, 'mal hábito por dejar', 'malos hábitos por dejar')] : []),
  ...(dias ? [cuantos(dias, 'día marcado', 'días marcados')] : []),
];

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosHabitos): string[] => enPartes({ habitos: d.habitos.length, dias: marcas(d).length, huecos: d.huecos.length });

export function filasTotales(d: DatosHabitos, hoy: string): [string, string][] {
  const fechas = marcas(d).toSorted();
  return [
    ['Hábitos', String(d.habitos.length)],
    ...(d.huecos.length ? ([['Por dejar', String(d.huecos.length)]] as [string, string][]) : []),
    ['Días marcados', cuantos(fechas.length, 'día', 'días')],
    ...(fechas.length ? ([['Fechas', deFechaAFecha(fechas[0], fechas.at(-1)!, hoy)]] as [string, string][]) : []),
  ];
}
