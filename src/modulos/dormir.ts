import { laHora } from '../base/cuando';
import { limpiar, sinTildes } from '../base/formato';

/*
 * Dormir, para los módulos que hablan de eso: las horas de una noche y los hábitos de dormir, que se entienden por su
 * nombre: «Dormir 7 horas», «Dormir mejor», «Acostarme temprano», «Dormirme antes de las 11». Las noches las lleva Salud.
 */

/** Lo más corta y lo más larga que puede ser una noche, en minutos. */
export const NOCHE = [60, 960] as const;
/** Cuánto se puede querer dormir. */
export const META = [300, 600] as const;

// ---------- Las horas de una noche: minutos desde la medianoche del día en que se despertó ----------

const UN_DIA = 1440;
const p2 = (n: number) => String(n).padStart(2, '0');
const enElDia = (min: number) => ((min % UN_DIA) + UN_DIA) % UN_DIA;
/** -75 → '22:45', como lo escribe el reloj del celular */
export const deReloj = (min: number) => {
  const m = enElDia(min);
  return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
};
/** -75 → '10:45 p. m.' */
export const hora = (min: number) => laHora(deReloj(min));
/** -75 → '10:45' */
export const horaCorta = (min: number) => hora(min).split('\u00a0')[0];
/** 'las 10:45', 'la 1:20' */
export const las = (min: number) => `${horaCorta(min).startsWith('1:') ? 'la' : 'las'} ${horaCorta(min)}`;
/** 'las 11', y si no es en punto, 'las 10:45' */
export const lasEnPunto = (min: number) => las(min).replace(':00', '');

/** Las dos horas del reloj, '23:00' y '06:00', como una noche. null si no puede ser una. */
export function deDosHoras(dormi: number, desperto: number): { dormi: number; desperto: number } | null {
  const n = { dormi: dormi >= desperto ? dormi - UN_DIA : dormi, desperto };
  const dura = n.desperto - n.dormi;
  return dura >= NOCHE[0] && dura <= NOCHE[1] ? n : null;
}

// ---------- Una hora dicha: «a las 11 y media» ----------

const LETRAS: Record<string, number> = { una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
const MINUTOS: Record<string, number> = { media: 30, cuarto: 15, cinco: 5, diez: 10, quince: 15, veinte: 20, veinticinco: 25, cuarenta: 40 };
/** Una hora. Lleva cuatro grupos: la hora, los minutos, «y media» y de qué parte del día. */
export const UNA_HORA = `(\\d{1,2}|${Object.keys(LETRAS).join('|')}|media ?noche)(?:[:.](\\d{2}))?(?: y (\\d{1,2}|${Object.keys(MINUTOS).join('|')}))?(?: en punto)?(?: ?(a\\.? ?m|p\\.? ?m|de la (?:manana|madrugada|noche|tarde)))?`;

/** Lo que encontró UNA_HORA, en minutos del día. Sin decir de qué parte, al acostarse es de noche y al levantarse es de mañana. null si no es una hora */
export function enMinutos([, h, m, y, parte]: readonly (string | undefined)[], al: 'acostarse' | 'levantarse'): number | null {
  const n = /^media ?noche/.test(h!) ? 0 : (LETRAS[h!] ?? Number(h));
  const min = m ? Number(m) : y ? (MINUTOS[y] ?? Number(y)) : 0;
  if (n > 23 || min > 59) return null;
  const de = parte?.replace(/[. ]/g, '');
  const tarde = de === 'pm' || de === 'delatarde' || ((de === 'delanoche' || (!de && al === 'acostarse')) && n >= 6 && n < 12) || (!de && al === 'levantarse' && n === 12);
  // Las 12 de la noche son las 0, y las 12 del día, las 12.
  const es = n > 12 ? n : (n % 12) + (tarde ? 12 : 0);
  return es * 60 + min;
}

// ---------- Los hábitos de dormir ----------

/** «Dormir 7 horas»: `min` es 0 si no dice cuántas. «Acostarme temprano»: `antes` es null si no dice a qué hora. */
export type DeDormir = { que: 'horas'; min: number } | { que: 'temprano'; antes: number | null };

const ACOSTARSE = '(?:acostar(?:me|se)|dormir(?:me|se)?|ir(?:me|se)? a (?:dormir|acostar(?:me|se)|la cama))';
/** Cuántas horas. De «7 a 8 horas» vale lo menos. */
const HORAS = /(?<![\p{L}\d:.,])(?:(?<!mas )(?<!menos )de )?(\d{1,2}|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?:[.,](\d)|:(\d{2}))?(?: ?(?:a|o|-) ?(?:\d{1,2}|seis|siete|ocho|nueve|diez))? ?(?:horas?|hrs?|h)(?!\p{L})(?: y (media|cuarto|\d{1,2})(?: ?min(?:utos?)?)?)?/u;
/** Dormir a otro, dormir la siesta y lo que se hace antes de dormir no son estos. */
const NO_ES = new RegExp(`^(?:no|dejar|evitar|menos|nunca)(?!\\p{L})|siesta|(?:antes de|al|para|despues de|sin|hasta) (?:dormir|acostar|ir)|(?:dormir|acostar) (?:al?|con|en|sin) (?!menos|mas tardar|las? ${UNA_HORA})`, 'u');
/** «Siete horas y media» → 450. 0 si no dice cuántas. Ya va sin tildes */
export const minutosDichos = (t: string) => {
  const m = HORAS.exec(t);
  return m ? minutosDe(m) : 0;
};
const minutosDe = ([, h, decima, m, y]: RegExpMatchArray) => (LETRAS[h] ?? Number(h)) * 60 + (decima ? Number(decima) * 6 : m ? Number(m) : y ? (MINUTOS[y] ?? Number(y)) : 0);

/** null si el nombre no es de un hábito de dormir, o pide algo que no puede ser la meta de nadie. */
export function deDormir(nombre: string): DeDormir | null {
  const t = limpiar(sinTildes(nombre));
  if (NO_ES.test(t) || !/(?<!\p{L})(?:dormir|acostar|sueno|descansar|a la cama)/u.test(t)) return null;
  const horas = HORAS.exec(t);
  if (horas) {
    const min = minutosDe(horas);
    return min >= META[0] && min <= META[1] ? { que: 'horas', min } : null;
  }
  const antes = new RegExp(`${ACOSTARSE} .*?(?:antes de|a|sobre|tipo) las? ${UNA_HORA}`, 'u').exec(t);
  if (antes) {
    const min = enMinutos(antes, 'acostarse');
    return min === null ? null : { que: 'temprano', antes: min >= UN_DIA / 2 ? min - UN_DIA : min };
  }
  if (new RegExp(`^${ACOSTARSE} (?:mas |bien |muy )?temprano`, 'u').test(t)) return { que: 'temprano', antes: null };
  return /^(?:dormir|descansar) (?:mas|mejor|bien|(?:lo )?suficiente|mis horas|completo)$/.test(t) ? { que: 'horas', min: 0 } : null;
}

/** 450 → '7 horas y media' */
export const enHorasDichas = (min: number) => {
  const [h, m] = [Math.floor(min / 60), min % 60];
  return `${h} horas${m === 30 ? ' y media' : m ? ` y ${m} minutos` : ''}`;
};
/** El mismo nombre, con otras horas: «Dormir 7 horas» → «Dormir 8 horas». */
export function conHoras(nombre: string, min: number): string {
  const t = sinTildes(nombre);
  const m = t.length === nombre.length && HORAS.exec(t);
  return m ? nombre.slice(0, m.index) + enHorasDichas(min) + nombre.slice(m.index + m[0].length) : nombre;
}

/** Lo que tiene que pasar en una noche para que cuente: durar tanto, o empezar a más tardar a esa hora. */
export type Pide = { min: number } | { antes: number };
/** Lo que pide un hábito. Lo que no dice su nombre sale de la meta de Salud. */
export function loQuePide(nombre: string, meta: { min: number; antes: number }): Pide {
  const x = deDormir(nombre);
  return x?.que === 'temprano' ? { antes: x.antes ?? meta.antes } : { min: x?.min || meta.min };
}
export const alcanza = (n: { min: number; dormi: number }, pide: Pide) => ('min' in pide ? n.min >= pide.min : n.dormi <= pide.antes);
