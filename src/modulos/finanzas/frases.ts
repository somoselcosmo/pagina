import { diasEntre, fechaCorta, mesDe } from '../../base/fechas';
import type { Cada, ClaseCuenta } from './tipos';

/** Las palabras que se repiten en varias pantallas. */

export const CADA: readonly { valor: Cada; texto: string }[] = [
  { valor: 'semana', texto: 'Cada semana' },
  { valor: 'catorcena', texto: 'Cada 14 días' },
  { valor: 'quincena', texto: 'El 15 y el 30' },
  { valor: 'mes', texto: 'Cada mes' },
  { valor: 'bimestre', texto: 'Cada 2 meses' },
  { valor: 'trimestre', texto: 'Cada 3 meses' },
  { valor: 'semestre', texto: 'Cada 6 meses' },
  { valor: 'anio', texto: 'Cada año' },
];
export const nombreCada = (c: Cada) => CADA.find((x) => x.valor === c)!.texto;

export const CLASES: readonly { valor: ClaseCuenta; texto: string }[] = [
  { valor: 'efectivo', texto: 'Efectivo' },
  { valor: 'banco', texto: 'Banco o billetera del celular' },
  { valor: 'ahorro', texto: 'Ahorros' },
  { valor: 'tarjeta', texto: 'Tarjeta de crédito' },
];
export const DIBUJO_CUENTA = { efectivo: 'billete', banco: 'banco', ahorro: 'ahorro', tarjeta: 'tarjeta' } as const;
export const COLOR_CUENTA = { efectivo: 'verde', banco: 'azul', ahorro: 'dorado', tarjeta: 'morado' } as const;

const DEL_QUE_CORRE = { gastado: 'Llevas gastado', quedan: 'Te quedan', sobran: 'Quedan', pasado: 'Te pasaste por' };
const DEL_QUE_PASO = { gastado: 'Gastaste', quedan: 'Te quedaron', sobran: 'Quedaron', pasado: 'Te pasaste por' };
const DEL_QUE_VIENE = { gastado: 'Vas a gastar', quedan: 'Te quedarían', sobran: 'Quedarían', pasado: 'Te pasarías por' };
/** Cómo se habla de un mes: del que va corriendo, de uno que ya pasó o de uno que no ha llegado. */
export const delMesSeDice = (mes: string, hoy: string) => (mes === mesDe(hoy) ? DEL_QUE_CORRE : mes < hoy ? DEL_QUE_PASO : DEL_QUE_VIENE);

/** 'Hoy', 'Mañana', 'En 5 días', 'Era hace 3 días' o '20 de enero' */
export function cuandoToca(fecha: string, hoy: string): string {
  const d = diasEntre(hoy, fecha);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Mañana';
  if (d === -1) return 'Era ayer';
  if (d < 0) return `Era hace ${-d}\u00a0días`;
  return d <= 10 ? `En\u00a0${d}\u00a0días` : fechaCorta(fecha, hoy);
}
