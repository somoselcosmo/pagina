import { sinTildes } from '../base/formato';
import type { Ejercicio } from './asuntos';

/*
 * Un hábito de moverse, por su nombre: «Caminar 20 minutos», «Ir al gimnasio», «Hacer ejercicio». De ahí sale qué se
 * anota en Salud al marcarlo, y qué de lo que se anota allá lo cumple.
 */

/** Se mira de arriba abajo: «ejercicio en casa» es de la casa, no uno cualquiera. */
const CUAL: readonly (readonly [Ejercicio, string])[] = [
  ['casa', '(?:ejercicios?|entren\\p{L}*|rutina) en (?:la |mi )?casa|sentadillas|flexiones|lagartijas|abdominales|burpees|saltar (?:la )?(?:cuerda|lazo)'],
  ['gimnasio', 'gimnasio|gym|pesas|crossfit'],
  ['nadar', 'nadar|natacion'],
  ['bici', 'bici|bicicleta|cicla|ciclovia|ciclismo|spinning'],
  ['futbol', 'futbol|futsal|microfutbol|jugar micro'],
  ['bailar', 'bailar|baile|zumba|rumbaterapia'],
  ['correr', 'trotar|trote|correr'],
  ['caminar', 'caminar|caminata|pasear (?:a|al|a la|a mi) perr\\p{L}*|\\d[\\d.]{3,} pasos|mil pasos'],
];
/** Los que Salud no tiene por su nombre: allá quedan como «Otra cosa». */
const OTROS = 'yoga|pilates|tenis|baloncesto|basquet(?:bol)?|voleibol|patinar|patinaje|boxeo|karate|taekwondo|escalar|escalada|remar|eliptica|aerobicos|subir (?:las )?escaleras';
const CUALQUIERA = 'ejercicios?|ejercitar(?:me|se)?|entrenar|entrenamiento|entreno|deportes?|cardio|mover(?:me|se)?(?: el cuerpo| un rato)?';
/** Ver fútbol no es jugarlo, y los ejercicios de inglés no cuentan. */
const NO_ES = '^(?:no|dejar|evitar|menos|ver|mirar|leer|oir|escuchar|estudiar|comprar|lavar|limpiar|arreglar|guardar)(?!\\p{L})|ejercicios? (?:de|del) (?!fuerza|cardio|pierna|brazo|abdom|espalda|pecho|gluteo)\\p{L}+|mover (?!el cuerpo)\\p{L}+';
const tiene = (t: string, patron: string) => new RegExp(`(?<!\\p{L})(?:${patron})(?!\\p{L})`, 'u').test(t);

const EN_LETRAS: Record<string, number> = { diez: 10, quince: 15, veinte: 20, veinticinco: 25, treinta: 30, 'cuarenta y cinco': 45, cuarenta: 40, cincuenta: 50, sesenta: 60, noventa: 90 };
const CUANTOS = new RegExp(`(\\d{1,3}|${Object.keys(EN_LETRAS).join('|')}) ?(?:min|mins|minutos?)(?!\\p{L})`, 'u');

/** Cuántos minutos dice. 0 si no dice. */
function minutosDe(t: string): number {
  if (tiene(t, 'hora y media')) return 90;
  if (tiene(t, 'media hora')) return 30;
  const horas = t.match(/(?<!\p{L})(una|dos|tres|[1-5]) horas?(?!\p{L})/u);
  if (horas) return ({ una: 1, dos: 2, tres: 3 }[horas[1]] ?? Number(horas[1])) * 60;
  const min = t.match(CUANTOS);
  return min ? (EN_LETRAS[min[1]] ?? Number(min[1])) : 0;
}

export interface DeMoverse {
  que: Ejercicio;
  /** 0 si no dice cuánto */
  min: number;
  /** «Hacer ejercicio», sin decir cuál: lo cumple cualquiera */
  cualquiera: boolean;
}

/** Como se cuenta cuando ya se hizo: «caminé», «fui trotando». */
const EN_INFINITIVO: Record<string, string> = { camine: 'caminar', trote: 'trotar', corri: 'correr', nade: 'nadar', baile: 'bailar', pedalee: 'bicicleta', entrene: 'entrenar', patine: 'patinar', reme: 'remar', ejercite: 'ejercicio', jugue: 'jugar', pasee: 'pasear', subi: 'subir', piscina: 'nadar', padel: 'tenis', caminando: 'caminar', trotando: 'trotar', corriendo: 'correr', pie: 'caminar' };
/** «camine 40 minutos» → «caminar 40 minutos». Va sin tildes. */
export const enInfinitivo = (plano: string) => plano.replace(/[a-z]+/g, (w) => EN_INFINITIVO[w] ?? w);

/** null si el nombre no es de hacer ejercicio. */
export function deMoverse(nombre: string): DeMoverse | null {
  const t = sinTildes(nombre);
  if (tiene(t, NO_ES)) return null;
  const min = minutosDe(t);
  const que = CUAL.find(([, patron]) => tiene(t, patron))?.[0];
  if (que) return { que, min, cualquiera: false };
  if (tiene(t, OTROS)) return { que: 'otro', min, cualquiera: false };
  return tiene(t, CUALQUIERA) ? { que: 'otro', min, cualquiera: true } : null;
}

/** El de un hábito que ya se une con Salud: si le cambiaron el nombre y ya no se entiende, es uno cualquiera. */
export const elDe = (nombre: string): DeMoverse => deMoverse(nombre) ?? { que: 'otro', min: 0, cualquiera: true };
