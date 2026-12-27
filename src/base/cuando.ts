import { diasEntre, fechaCorta, laHora as deNumeros, nombreDe } from './fechas';

/* Cómo se dice cuándo es algo: el día y la hora, como los diría una persona. */

/** '15:00' → '3:00 p. m.'. Al mediodía, '12:00 m.' */
export function laHora(hora: string): string {
  const [h, min] = hora.split(':').map(Number);
  return h === 12 && !min ? '12:00\u00a0m.' : deNumeros(h, min);
}
/** 'a las 3:00 p. m.' */
export const aLaHora = (hora: string): string => `a ${Number(hora.slice(0, 2)) % 12 === 1 ? 'la' : 'las'} ${laHora(hora)}`;

/** 'hoy', 'mañana', 'el sábado', 'el sábado 9' o 'el sábado 9 de enero', según qué tan lejos queda. */
export function elDia(fecha: string, hoy: string): string {
  const faltan = diasEntre(hoy, fecha);
  if (faltan === 0) return 'hoy';
  if (faltan === 1) return 'mañana';
  if (faltan === -1) return 'ayer';
  const dia = `el ${nombreDe(fecha)}`;
  if (faltan > 1 && faltan < 7) return dia;
  return fecha.slice(0, 7) === hoy.slice(0, 7) ? `${dia} ${Number(fecha.slice(8))}` : `${dia} ${fechaCorta(fecha, hoy)}`;
}

/** 'a hoy', 'a mañana', 'al sábado' */
export const alDia = (fecha: string, hoy: string): string => `a ${elDia(fecha, hoy)}`.replace(/^a el /, 'al ');
