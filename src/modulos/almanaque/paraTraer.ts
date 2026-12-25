import { cuantos } from '../../base/formato';
import type { Descartados } from './leer';
import type { DatosAlmanaque } from './tipos';

/** Lo de El almanaque que se muestra al traer un archivo o al borrar. */

export const enPartes = ({ notas }: Descartados): string[] => (notas ? [cuantos(notas, 'cosa escrita a lápiz', 'cosas escritas a lápiz')] : []);

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosAlmanaque): string[] => enPartes({ notas: d.notas.length });

export const filasTotales = (d: DatosAlmanaque): [string, string][] => [['Cosas a lápiz', String(d.notas.length)]];
