import { cuantos } from '../../base/formato';
import type { Descartados } from './leer';
import type { DatosEstanteria, IdLugar } from './tipos';

/** Lo de La estantería que se muestra al traer un archivo o al borrar. */

export const enPartes = ({ cosas, finales }: Descartados): string[] => [
  ...(cosas ? [cuantos(cosas, 'cosa en la estantería', 'cosas en la estantería')] : []),
  ...(finales ? [cuantos(finales, 'vez que acabaste algo', 'veces que acabaste algo')] : []),
];

const enCada = (d: DatosEstanteria, en: IdLugar) => d.cosas.filter((x) => x.en === en).length;

/** Lo que hay, parte por parte. */
export function loQueHay(d: DatosEstanteria): string[] {
  const [voy, repisa, pila, caja] = (['voy', 'repisa', 'pila', 'caja'] as const).map((en) => enCada(d, en));
  return [
    ...(voy ? [cuantos(voy, 'cosa empezada', 'cosas empezadas')] : []),
    ...(repisa ? [cuantos(repisa, 'cosa terminada', 'cosas terminadas')] : []),
    ...(pila ? [`${pila} en la pila`] : []),
    ...(caja ? [`${caja} en la caja`] : []),
  ];
}

export const filasTotales = (d: DatosEstanteria): [string, string][] => [
  ['Empezadas', String(enCada(d, 'voy'))],
  ['Terminadas', String(enCada(d, 'repisa'))],
  ['En la pila', String(enCada(d, 'pila'))],
  ['En la caja', String(enCada(d, 'caja'))],
];
