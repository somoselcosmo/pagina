import { diasEntre, fechaDe, mayuscula } from '../../../base/fechas';
import { enLista } from '../../../base/formato';
import { entero } from '../avocado/lib/formato';
import { conMinuscula } from './nombres';
import { duracion, kcalDe, type Receta } from './receta';

/** Cómo se dicen las cosas en la Cocina. */

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const diaDe = (dia: string) => DIAS[fechaDe(dia).getDay()];

/** «sáb» */
export const diaCorto = (dia: string) => diaDe(dia).slice(0, 3);
/** «hoy», «mañana», «el lunes» */
export const cualDia = (dia: string, hoy: string) => ['hoy', 'mañana'][diasEntre(hoy, dia)] ?? `el ${diaDe(dia)}`;
/** «Hoy, sábado 26», «Lunes 28» */
export function tituloDia(dia: string, hoy: string): string {
  const [cual, largo] = [cualDia(dia, hoy), `${diaDe(dia)} ${fechaDe(dia).getDate()}`];
  return mayuscula(cual.startsWith('el ') ? largo : `${cual}, ${largo}`);
}

/** «Sancocho de pollo» → «sancocho de pollo». Una propia se deja como se escribió. */
export const enFrase = (r: Receta) => (r.mia ? r.corto : conMinuscula(r.nombre));
export const juntas = (l: readonly Receta[]) => enLista(l.map(enFrase));

/** «45 min, 335 kcal» */
export function datosDe(r: Receta): string {
  const kcal = kcalDe(r);
  return [...(r.minutos ? [duracion(r.minutos)] : []), ...(kcal === null ? [] : [`${entero(kcal)} kcal`])].join(', ');
}
