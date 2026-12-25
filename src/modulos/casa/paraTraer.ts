import { cuantos } from '../../base/formato';
import type { Descartados } from './leer';
import type { DatosCasa } from './tipos';

/** Lo de La casa que se muestra al traer un archivo o al borrar. */

export const enPartes = ({ tareas, veces, contactos, garantias }: Descartados): string[] => [
  ...(tareas ? [cuantos(tareas, 'cosa de la casa', 'cosas de la casa')] : []),
  ...(veces ? [cuantos(veces, 'vez anotada', 'veces anotadas')] : []),
  ...(contactos ? [cuantos(contactos, 'teléfono', 'teléfonos')] : []),
  ...(garantias ? [cuantos(garantias, 'garantía', 'garantías')] : []),
];

const cuentaDe = (d: DatosCasa): Descartados => ({ tareas: d.tareas.length, veces: d.tareas.reduce((n, t) => n + t.veces.length, 0), contactos: d.contactos.length, garantias: d.garantias.length });

/** Lo que hay, parte por parte. */
export const loQueHay = (d: DatosCasa): string[] => enPartes(cuentaDe(d));

export function filasTotales(d: DatosCasa): [string, string][] {
  const n = cuentaDe(d);
  return [
    ['Cosas de la casa', String(n.tareas)],
    ['Veces anotadas', String(n.veces)],
    ['Teléfonos', String(n.contactos)],
    ['Garantías', String(n.garantias)],
  ];
}
