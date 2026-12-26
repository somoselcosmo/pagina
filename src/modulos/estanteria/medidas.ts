import { CLASES } from './clases';
import { ultimoFinal } from './cuentas';
import type { Cosa, IdClase } from './tipos';

/* Cuánto mide cada cosa en la repisa, y cuáles caben en cada una. En pixeles. */

/** Siempre el mismo número para lo mismo: así cada cosa sale igual todas las veces. */
export const revuelto = (t: string): number => [...t].reduce((a, l) => (a * 31 + l.charCodeAt(0)) % 997, 7);

/** Las que se ven del lomo de una serie. */
export const CAJAS = 6;
export const cajasDe = (x: Pick<Cosa, 'temporadas'>): number => Math.min(CAJAS, x.temporadas?.length ?? 1);
export const ANCHO_CAJA = 13;

type Medible = Pick<Cosa, 'clase' | 'titulo' | 'largo' | 'temporadas'>;

/** Lo más flaco que queda un lomo: donde cabe el dedo sin tocar el de al lado. */
const DEDO = 44;
/** El lomo: un libro es más gordo si tiene más páginas. */
export function lomoDe(x: Medible): { ancho: number; alto: number } {
  if (x.clase === 'libro') return { ancho: Math.round(Math.min(78, Math.max(DEDO, 36 + x.largo / 16))), alto: 136 + (revuelto(x.titulo) % 5) * 6 };
  if (x.clase === 'serie') return { ancho: 38 + cajasDe(x) * ANCHO_CAJA, alto: 134 };
  return { ancho: x.titulo.length > 17 ? 50 : DEDO, alto: 132 };
}

/** El sitio que hay en el lomo para el título: a lo largo y a lo ancho. */
export function sitioEnLomo(x: Medible): { largo: number; ancho: number } {
  const { ancho, alto } = lomoDe(x);
  if (x.clase === 'libro') return { largo: alto - 40, ancho: ancho - 6 };
  if (x.clase === 'serie') return { largo: alto - 16, ancho: 32 };
  return { largo: alto - 16, ancho: ancho - 18 };
}

/** Lo ancho de la tapa, y su forma: el alto de cada una si mide 1 de ancho. */
export const TAPAS: Record<IdClase, { ancho: number; forma: number }> = {
  libro: { ancho: 100, forma: 172 / 120 },
  pelicula: { ancho: 94, forma: 172 / 120 },
  serie: { ancho: 98, forma: 172 / 120 },
  disco: { ancho: 100, forma: 1 },
  juego: { ancho: 92, forma: 112 / 100 },
  otra: { ancho: 128, forma: 104 / 140 },
};
/** Un disco asoma el vinilo por un lado. */
export const CON_VINILO = 1.24;

/** Va con la tapa a la vista: en lo que se va, lo que encantó, y lo que no tiene lomo. */
export const deFrente = (x: Cosa): boolean => x.en === 'voy' || ultimoFinal(x)?.parecio === 'encanto' || ['disco', 'juego', 'otra'].includes(x.clase);

/** El hueco de lo que está prestado. */
export const HUECO = 70;
/** Lo que se deja entre una cosa y la otra, y en la orilla. */
const [AIRE, ORILLA] = [2, 5];

export const anchoDe = (x: Cosa): number => (x.prestado ? HUECO : deFrente(x) ? TAPAS[x.clase].ancho * (x.clase === 'disco' ? CON_VINILO : 1) + 4 : lomoDe(x).ancho) + AIRE;

export interface Repisa {
  cosas: Cosa[];
  /** Las placas de cada año, y dónde van */
  placas: { x: number; texto: string }[];
}

const SIN_ANO = 'Hace tiempo';
/** Lo que mide una placa, con su letra. */
const anchoPlaca = (t: string): number => t.length * 8 + 16;

/** Reparte lo terminado en repisas, en orden. Donde empieza un año va su placa. */
export function enRepisas(cosas: readonly Cosa[], cabe: number): Repisa[] {
  const l: Repisa[] = [];
  let [usado, hastaPlaca, ano] = [Infinity, 0, ''];
  for (const x of cosas) {
    const [ancho, suyo] = [anchoDe(x), ultimoFinal(x)?.fecha.slice(0, 4) || SIN_ANO];
    const placaEn = Math.max(usado, hastaPlaca);
    // Si no cabe la cosa, o la placa del año que empieza, van en la que sigue.
    if (usado + ancho > cabe || (suyo !== ano && placaEn + anchoPlaca(suyo) > cabe)) {
      l.push({ cosas: [], placas: [] });
      [usado, hastaPlaca] = [ORILLA, 0];
    }
    const r = l.at(-1)!;
    if (suyo !== ano) {
      const en = Math.max(usado, hastaPlaca);
      r.placas.push({ x: en, texto: suyo });
      [hastaPlaca, ano] = [en + anchoPlaca(suyo) + 4, suyo];
    }
    r.cosas.push(x);
    usado += ancho;
  }
  return l;
}

/** En la de arriba van de a tres, para que se vean las cintas. */
export const DE_A = 3;
export const deATres = (cosas: readonly Cosa[]): Cosa[][] => Array.from({ length: Math.ceil(cosas.length / DE_A) }, (_, i) => cosas.slice(i * DE_A, (i + 1) * DE_A));

// ---------- La pila ----------

/** Un libro acostado: lo que ocupa a lo ancho, en partes de cien; qué tan gordo es, y cuánto se sale. */
export function acostado(x: Cosa, puesto: number): { ancho: number; alto: number; corrido: number } {
  const r = revuelto(x.titulo);
  return { ancho: Math.min(94, 72 + (r % 4) * 4 + puesto * 1.5), alto: Math.round(Math.min(74, 48 + (x.largo / CLASES[x.clase].porHora) * 1.2)), corrido: (r % 5) * 5 - 10 };
}
