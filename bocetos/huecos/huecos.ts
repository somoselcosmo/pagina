/* Lo que se quiere dejar, y sus cuentas. En el boceto va aparte de los hábitos de verdad. */
import { diasEntre, sumarDias } from '../../src/base/fechas';

export interface Hueco {
  id: string;
  /** Como se dice: «Café después de las 2», sin «dejar» */
  nombre: string;
  desde: string;
  /** Los días en que se cayó. Un día sin nada es un día sin caer */
  caidas: readonly string[];
}

/** Con cuántos días sin caer, de los últimos treinta, queda sellado del todo. */
export const SELLA = 30;

export const cayoEl = (h: Hueco, f: string) => h.caidas.includes(f);
/** Desde la última vez, o desde que se empezó. */
export const sinCaer = (h: Hueco, hoy: string) => diasEntre([h.desde, ...h.caidas.filter((f) => f <= hoy)].sort().at(-1)!, hoy);
/** Qué tanto está sellado, de 0 a 1. Caer un día quita ese día, no todo lo que se llevaba. */
export function sellado(h: Hueco, hoy: string): number {
  let bien = 0;
  for (let n = 0; n < SELLA; n++) {
    const f = sumarDias(hoy, -n);
    if (f > h.desde && !cayoEl(h, f)) bien++;
  }
  return bien / SELLA;
}
/** Los que estaban abiertos ese día. */
export const abiertosEl = (l: readonly Hueco[], f: string) => l.filter((h) => cayoEl(h, f));

export function notaDelHueco(h: Hueco, fecha: string, hoy: string): string {
  if (fecha !== hoy) return cayoEl(h, fecha) ? 'Ese día caíste' : 'Ese día no caíste';
  if (cayoEl(h, hoy)) {
    const llevaba = sinCaer({ ...h, caidas: h.caidas.filter((f) => f !== hoy) }, hoy);
    return llevaba > 1 ? `Caíste hoy. Llevabas ${llevaba} días` : 'Caíste hoy. Mañana es otro día';
  }
  const n = sinCaer(h, hoy);
  return n === 0 ? 'Empiezas hoy' : n === 1 ? '1 día sin caer' : `${n} días sin caer`;
}
