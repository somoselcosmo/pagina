import { mayuscula } from '../../base/fechas';
import { enLista, sinTildes } from '../../base/formato';
import { planActual, rachaDe, seMarcoSolo, type DelDia } from './cuentas';
import type { Habito, Plan, Rato } from './tipos';

/** Cómo se dicen las cosas de Hábitos. */

export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const enPlural = (dia: string) => (dia.endsWith('s') ? dia : `${dia}s`);

export function cadaCuanto({ dias, veces }: Pick<Plan, 'dias' | 'veces'>): string {
  if (veces) return veces === 1 ? 'Una vez por semana' : `${veces} veces por semana`;
  const suyos = dias.map((n) => DIAS[n]);
  switch (dias.join('')) {
    case '0123456':
      return 'Todos los días';
    case '01234':
      return 'De lunes a viernes';
    case '012345':
      return 'De lunes a sábado';
    case '56':
      return 'Los fines de semana';
  }
  if (suyos.length === 6) return `Todos los días menos el ${DIAS.find((x) => !suyos.includes(x))}`;
  return suyos.length === 1 ? `Los ${enPlural(suyos[0])}` : mayuscula(enLista(suyos));
}

const EN: Record<Rato, string> = { manana: ', por la mañana', dia: '', noche: ', de noche' };
export const cuando = (plan: Pick<Plan, 'dias' | 'veces'>, rato: Rato) => cadaCuanto(plan) + EN[rato];

/** En qué se cuenta: el agua, en vasos. */
export const esDeVasos = (h: Pick<Habito, 'nombre' | 'solo'>) => h.solo === 'agua' || /\bagua\b/.test(sinTildes(h.nombre));
export const deCuantas = (h: Pick<Habito, 'nombre' | 'solo'>, meta: number) => (esDeVasos(h) ? `${meta} ${meta === 1 ? 'vaso' : 'vasos'}` : `${meta} ${meta === 1 ? 'vez' : 'veces'}`);

export const deRacha = (van: number, en: 'dias' | 'semanas') => `${van} ${en === 'dias' ? (van === 1 ? 'día' : 'días') : van === 1 ? 'semana' : 'semanas'}`;

/** Lo que va debajo del nombre en su renglón. */
export function notaDe({ h, estado, lleva, meta }: DelDia, hoy: string, esHoy: boolean, enLaSemana: number): string {
  if (estado === 'pausa') return 'En pausa';
  if (estado === 'descansa') return cadaCuanto(planActual(h));
  if (meta > 1) return `${lleva} de ${deCuantas(h, meta)}${h.solo === 'agua' && (h.vistos[hoy] ?? 0) > 0 && esHoy ? ', según Alimentación' : ''}`;
  if (h.solo === 'gastos') {
    if (seMarcoSolo(h, hoy) && esHoy) return 'Se marcó solo, con Finanzas';
    if (estado !== 'hecho' && esHoy) return 'Se marca solo cuando anotes algo en Finanzas';
  }
  const plan = planActual(h);
  if (plan.veces) return `${enLaSemana} de ${plan.veces} esta semana`;
  if (!esHoy) return cadaCuanto(plan);
  const { van, en, espera } = rachaDe(h, hoy);
  if (van < 2) return cadaCuanto(plan);
  return espera && estado === 'falta' ? `Racha de ${deRacha(van, en)}. Hoy no la sueltes.` : `Racha de ${deRacha(van, en)}`;
}

/** 'Leer', 'Leer y Caminar', 'Leer, Caminar y 2 más' */
export const algunos = (nombres: readonly string[], tope = 3) =>
  enLista(nombres.length > tope ? [...nombres.slice(0, tope - 1), `${nombres.length - tope + 1} más`] : [...nombres]);
