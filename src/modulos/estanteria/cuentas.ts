import { diasEntre, sumarDias } from '../../base/fechas';
import { sinTildes } from '../../base/formato';
import { CLASES, horasDe } from './clases';
import type { Cosa, Final, IdClase, IdLugar } from './tipos';

export const enLugar = (cosas: readonly Cosa[], en: IdLugar): Cosa[] => cosas.filter((x) => x.en === en);
/** La última vez que se acabó. */
export const ultimoFinal = (x: Cosa): Final | undefined => x.finales.at(-1);

/** Las de las repisas: lo último que se acabó va de primero, y lo que no se sabe cuándo fue, de último. */
export const terminadas = (cosas: readonly Cosa[]): Cosa[] => {
  const cuando = (x: Cosa) => ultimoFinal(x)?.fecha ?? '';
  return enLugar(cosas, 'repisa').toSorted((a, b) => (cuando(a) < cuando(b) ? 1 : cuando(a) > cuando(b) ? -1 : 0));
};

/** En la que se va ahora: la última a la que se le movió la cinta. */
export const laDeAhora = (cosas: readonly Cosa[]): Cosa | undefined => enLugar(cosas, 'voy').toSorted((a, b) => (a.movida < b.movida ? 1 : a.movida > b.movida ? -1 : 0))[0];

/** Qué parte lleva, de 0 a 1. */
export const parteDe = (x: Pick<Cosa, 'va' | 'largo'>): number => x.va / x.largo;

// ---------- Cuándo se acaba ----------

/** Antes de estos días no se adivina: con lo de una sola tarde no se sabe el paso. */
export const PARA_ADIVINAR = 3;
/** Más allá de esto ya no es una fecha, sino una burla. */
const MUY_LEJOS = 730;

/** Los días que faltan para acabarla a este paso. null si todavía no se sabe, e Infinity si la cinta no se ha movido. */
function diasQueFaltan(x: Cosa, hoy: string, va: number): number | null {
  const dias = x.desde ? diasEntre(x.desde, hoy) : 0;
  if (dias < PARA_ADIVINAR || va >= x.largo) return null;
  const corrio = va - x.desdeVa;
  return corrio > 0 ? Math.ceil(((x.largo - va) * dias) / corrio) : Infinity;
}

/** A este paso, qué día se acaba. null si no se puede decir. */
export function seAcaba(x: Cosa, hoy: string, va = x.va): string | null {
  const dias = diasQueFaltan(x, hoy, va);
  return dias === null || dias > MUY_LEJOS ? null : sumarDias(hoy, dias);
}

// ---------- Lo que hay que devolver ----------

export interface Plazo {
  /** Los que quedan: 0 es hoy, y negativo, que ya se pasó */
  dias: number;
  /** Si a este paso no alcanza, cuánto habría que adelantar cada día. 0 si alcanza, o si no se sabe */
  alDia: number;
}

export function plazoDe(x: Cosa, hoy: string, va = x.va): Plazo | null {
  if (!x.ajeno?.para) return null;
  const dias = diasEntre(hoy, x.ajeno.para);
  const faltan = x.en === 'voy' ? diasQueFaltan(x, hoy, va) : null;
  return { dias, alDia: faltan !== null && dias > 0 && faltan > dias ? Math.ceil((x.largo - va) / dias) : 0 };
}

/** Las que hay que devolver en estos días, o que ya tocaba: la más urgente, primero. */
export const porDevolver = (cosas: readonly Cosa[], hoy: string, enDias: number): Cosa[] =>
  cosas.filter((x) => x.ajeno?.para && diasEntre(hoy, x.ajeno.para) <= enDias).toSorted((a, b) => (a.ajeno!.para < b.ajeno!.para ? -1 : 1));

/** Se le puede prestar a alguien: está en su repisa, y es mía. */
export const sePuedePrestar = (x: Cosa): boolean => x.en === 'repisa' && CLASES[x.clase].sePresta && !x.ajeno && !x.devuelto && !x.prestado;

/** La gente que ya se nombró: a quien se le presta, o quien recomienda. Sin repetir. */
export function gente(cosas: readonly Cosa[], cuantas = 5): string[] {
  const salen = new Map<string, string>();
  for (const n of [...cosas.map((x) => x.prestado?.a), ...cosas.map((x) => x.reco)]) if (n && !salen.has(sinTildes(n))) salen.set(sinTildes(n), n);
  return [...salen.values()].slice(0, cuantas);
}

// ---------- Buscar ----------

export interface Filtro {
  clase: IdClase | '';
  busca: string;
}
export const SIN_FILTRO: Filtro = { clase: '', busca: '' };

export function sale(x: Cosa, { clase, busca }: Filtro): boolean {
  if (clase && x.clase !== clase) return false;
  const quiero = sinTildes(busca);
  return !quiero || sinTildes([x.titulo, x.de, x.prestado?.a, x.ajeno?.de, x.reco].join(' ')).includes(quiero);
}

// ---------- La pila ----------

/** Cuánto tiempo se tiene. */
export const RATOS = [
  { id: '', texto: 'Lo que sea', cabe: () => true },
  { id: 'corto', texto: 'Un rato', cabe: (h: number) => h <= 3 },
  { id: 'medio', texto: 'Unos días', cabe: (h: number) => h > 3 && h <= 15 },
  { id: 'largo', texto: 'Varias semanas', cabe: (h: number) => h > 15 },
] as const;
export type IdRato = (typeof RATOS)[number]['id'];

export const cabeEn = (x: Cosa, rato: IdRato): boolean => RATOS.find((r) => r.id === rato)!.cabe(horasDe(x));

/** Saca una de la pila. No repite las que ya salieron, a no ser que ya hayan salido todas; y la última, nunca dos veces seguidas. */
export function escoger(cosas: readonly Cosa[], rato: IdRato, yaSalieron: readonly string[] = [], azar: () => number = Math.random): Cosa | undefined {
  const van = enLugar(cosas, 'pila').filter((x) => cabeEn(x, rato));
  const nuevas = van.filter((x) => !yaSalieron.includes(x.id));
  const otras = van.filter((x) => x.id !== yaSalieron.at(-1));
  const de = nuevas.length ? nuevas : otras.length ? otras : van;
  return de[Math.floor(azar() * de.length)];
}
