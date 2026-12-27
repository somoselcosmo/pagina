import { cuantos } from '../../base/formato';
import type { Descartados } from './leer';
import type { DatosSalud } from './tipos';

/** Lo de Salud que se muestra al traer un archivo o al borrar. */

export const enPartes = ({ movs, tomas }: Descartados): string[] => [
  ...(movs ? [cuantos(movs, 'vez que te moviste', 'veces que te moviste')] : []),
  ...(tomas ? [cuantos(tomas, 'día con tus medidas', 'días con tus medidas')] : []),
];

export const loQueHay = (d: DatosSalud): string[] => enPartes({ movs: d.movs.length, tomas: d.tomas.length });

export const filasTotales = (d: DatosSalud): [string, string][] => [
  ['Veces que te moviste', String(d.movs.length)],
  ['Minutos en total', String(d.movs.reduce((t, m) => t + m.min, 0))],
  ['Días con tus medidas', String(d.tomas.length)],
];
