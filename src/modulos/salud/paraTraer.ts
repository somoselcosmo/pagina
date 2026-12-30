import { cuantos } from '../../base/formato';
import { conEmergencia, type Descartados } from './leer';
import type { DatosSalud } from './tipos';

/** Lo de Salud que se muestra al traer un archivo o al borrar. */

/** Cuánto hay de cada cosa. `emergencia` es 1 si hay algo de lo que se llena para una emergencia. */
export type Cuanto = Descartados & { emergencia: number };

export const enPartes = ({ movs, tomas, noches, cuerpo, citas, remedios, senti, emergencia }: Descartados & Partial<Cuanto>): string[] => [
  ...(movs ? [cuantos(movs, 'vez que te moviste', 'veces que te moviste')] : []),
  ...(tomas ? [cuantos(tomas, 'día con tus medidas', 'días con tus medidas')] : []),
  ...(noches ? [cuantos(noches, 'noche', 'noches')] : []),
  ...(cuerpo ? [cuantos(cuerpo, 'día con el metro', 'días con el metro')] : []),
  ...(citas ? [cuantos(citas, 'cita', 'citas')] : []),
  ...(remedios ? [cuantos(remedios, 'remedio', 'remedios')] : []),
  ...(senti ? [cuantos(senti, 'cosa que sentiste', 'cosas que sentiste')] : []),
  ...(emergencia ? ['tus datos para una emergencia'] : []),
];

export const loQueHay = (d: DatosSalud): string[] =>
  enPartes({ movs: d.movs.length, tomas: d.tomas.length, noches: d.noches.length, cuerpo: d.cuerpo.length, citas: d.citas.length, remedios: d.remedios.length, senti: d.senti.length, emergencia: Number(conEmergencia(d)) });

export const filasTotales = (d: DatosSalud): [string, string][] => [
  ['Veces que te moviste', String(d.movs.length)],
  ['Minutos en total', String(d.movs.reduce((t, m) => t + m.min, 0))],
  ['Días con tus medidas', String(d.tomas.length)],
  ['Noches', String(d.noches.length)],
  ['Días con el metro', String(d.cuerpo.length)],
  ['Citas', String(d.citas.length)],
  ['Remedios', String(d.remedios.length)],
  ['Cosas que sentiste', String(d.senti.length)],
];
