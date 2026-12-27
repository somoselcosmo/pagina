/*
 * La meta de comida cuenta con que la persona se mueve ciertos días a la semana. Aquí se compara eso con los que de
 * verdad se movió. Lo dicen igual Salud y la tarjeta de Alimentación, y la meta solo cambia si la persona lo toca.
 * Cómo se decidió está en notas/28-salud.md.
 */
import { diasEntre } from '../base/fechas';
import { enLista } from '../base/formato';
import type { Asuntos } from './asuntos';

export type Nivel = Asuntos['metasDeComida'];

export interface OtraMeta {
  /** El que dijo */
  de: Nivel;
  /** El que cuadra con lo que hace */
  a: Nivel;
  sube: boolean;
  /** Los días que se movió en cada una de las cuatro semanas */
  dias: number[];
}

const SEMANAS = 4;
/** Con tres semanas para el mismo lado ya no es casualidad. */
const PARA_EL_MISMO_LADO = 3;
/** Si contestó que la dejaba, no se le vuelve a decir en cuatro semanas. */
const DESCANSA = 28;

/** Otra meta, si la de ahora no cuadra con las últimas cuatro semanas. Si alguna no se sabe, no se propone nada. */
export function otraMeta(niveles: readonly Nivel[] | null, semanas: readonly Asuntos['movidos'][] | null, hoy: string): OtraMeta | undefined {
  const de = niveles?.find((n) => n.es);
  if (!de || semanas?.length !== SEMANAS || (de.vista && diasEntre(de.vista, hoy) < DESCANSA)) return undefined;
  const dias = semanas.map((s) => s.dias);
  const medio = Math.round(dias.reduce((t, n) => t + n, 0) / SEMANAS);
  const a = niveles!.find((n) => n.desde <= medio && medio <= n.hasta);
  // Con los mínimos de Avocado, dos niveles pueden dar la misma meta.
  if (!a || a === de || a.kcal === de.kcal) return undefined;
  const sube = a.desde > de.desde;
  const conEl = dias.filter((n) => (sube ? n > de.hasta : n < de.desde)).length;
  return conEl >= PARA_EL_MISMO_LADO ? { de, a, sube, dias } : undefined;
}

/** 'no hacías ejercicio', 'te movías 1 o 2 días por semana', 'te movías de 3 a 5 días por semana' */
export const loQueDijo = ({ desde, hasta }: Nivel, si = 'te movías', no = 'no hacías ejercicio'): string =>
  hasta === 0 ? no : `${si} ${hasta - desde > 1 ? `de ${desde} a` : `${desde} o`} ${hasta} días por semana`;

/** 'En las últimas cuatro semanas fueron 3, 4, 4 y 5.' */
export const loQueHizo = ({ dias }: OtraMeta): string => `En las últimas cuatro semanas fueron ${enLista(dias.map(String))}.`;
