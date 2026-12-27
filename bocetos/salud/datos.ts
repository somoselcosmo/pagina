/* Todo es inventado. Hoy es el sábado 26 de diciembre de 2026. */
import type { Que } from './actividades';

export const HOY = '2026-12-26';

export type Como = 'suave' | 'medio' | 'fuerte';
export interface Mov {
  id: string;
  fecha: string;
  que: Que;
  min: number;
  como: Como;
}
const hice = (fecha: string, que: Que, min: number, como: Como = 'medio'): Mov => ({ id: `${fecha}-${que}`, fecha: `2026-${fecha}`, que, min, como });
export const MOVS: Mov[] = [
  hice('11-24', 'caminar', 25, 'suave'), hice('11-28', 'caminar', 35),
  hice('12-01', 'caminar', 30), hice('12-03', 'bailar', 35), hice('12-05', 'caminar', 30),
  hice('12-07', 'caminar', 30), hice('12-09', 'correr', 25, 'fuerte'), hice('12-11', 'caminar', 40), hice('12-13', 'bici', 45),
  hice('12-14', 'caminar', 40), hice('12-16', 'correr', 30, 'fuerte'), hice('12-18', 'futbol', 60, 'fuerte'), hice('12-20', 'caminar', 35),
  hice('12-21', 'caminar', 35), hice('12-22', 'correr', 30, 'fuerte'), hice('12-24', 'bailar', 45), hice('12-25', 'caminar', 40), hice('12-26', 'correr', 40, 'fuerte'),
];
/** Los minutos de la semana: es lo mínimo que recomienda la OMS para adultos (notas/28-salud.md). */
export const META = 150;

export type Id = 'pulso' | 'silla' | 'plancha' | 'cintura';
export const IDS: Id[] = ['pulso', 'silla', 'plancha', 'cintura'];
export type Toma = { fecha: string } & Partial<Record<Id, number>>;
export const TOMAS: Toma[] = [
  { fecha: '2026-09-26', pulso: 82, silla: 12, plancha: 20, cintura: 91 },
  { fecha: '2026-10-26', pulso: 80, silla: 13, plancha: 28, cintura: 90 },
  { fecha: '2026-11-26', pulso: 78, silla: 14, plancha: 35, cintura: 88 },
  { fecha: HOY, pulso: 72, silla: 17, plancha: 48, cintura: 88 },
];

/** La meta de Alimentación según los días que dijo y los que de verdad hace. Es el ejemplo de notas/28-salud.md. */
export const [CON_POCOS, CON_MAS] = [2224, 2507];

export interface Remedio {
  id: string;
  nombre: string;
  dice: string;
  quedan: number;
}
export const REMEDIOS: Remedio[] = [
  { id: 'o', nombre: 'Omeprazol 20 mg', dice: 'Una en ayunas', quedan: 8 },
  { id: 'l', nombre: 'Loratadina 10 mg', dice: 'Una antes de dormir', quedan: 3 },
];
export interface Cita {
  que: string;
  fecha: string;
  hora?: string;
  donde?: string;
}
export const CITA: Cita = { que: 'Medicina general', fecha: '2026-12-29', hora: '15:00', donde: 'Consultorio 204' };
export interface Sentido {
  id: string;
  fecha: string;
  que: string;
}
export const SENTI: Sentido[] = [
  { id: 's1', fecha: '2026-12-22', que: 'Dolor en la espalda baja al levantarme' },
  { id: 's2', fecha: '2026-12-09', que: 'Dolor de cabeza toda la tarde' },
];
export type Dato = readonly [que: string, es: string];
export const EMERGENCIA: readonly Dato[] = [['Sangre', 'O+'], ['Alergias', 'Penicilina'], ['EPS', 'EPS de ejemplo'], ['Avisar a', 'Mamá, 300 000 0000']];
export const SANGRES = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'];
/** Lo demás que se pregunta para una emergencia, con lo que dice el campo vacío. */
export const PREGUNTAS: readonly Dato[] = [['Alergias', 'A qué remedio o comida'], ['EPS', 'Cómo se llama'], ['Avisar a', 'Nombre y teléfono']];
