/* Una noche, dicha de muchas maneras: «anoche dormí de 11 a 6», «me acosté a las 11 y me levanté a las 6», «dormí 7 horas». Va para Salud. */
import { sumarDias } from '../../base/fechas';
import { deDormir, deDosHoras, enMinutos, las, loQuePide, minutosDichos, NOCHE, UNA_HORA } from '../../modulos/dormir';
import { limiteDe } from '../../modulos/salud/sueno/cuentas';
import type { Contexto, Sale, Trozo } from '../tipos';

const LAS = `(?:las? |(?=media ?noche))(?:como a las )?${UNA_HORA}(?![\\p{L}\\d])`;
/** Entre el verbo y la hora caben pocas palabras: «me acosté muy tarde, como a las 2». */
const LUEGO = '(?!\\p{L})[^.;:\\n\\d]{0,28}?(?<!\\p{L})';
const DURMIO = '(?:dormi|descanse)';
const SE_ACOSTO = '(?:me acoste|me dormi|me fui (?:a (?:dormir|acostar(?:me)?|la cama)|para la cama)|me quede dormid[oa])';
const SE_LEVANTO = '(?:me (?:levante|desperte|pare)|madrugue|amaneci)';
const DE_A = new RegExp(`(?<!\\p{L})(?:${DURMIO}|${SE_ACOSTO})${LUEGO}(?:de|desde) (?:las? )?${UNA_HORA} (?:a|hasta)(?: las?)? ${UNA_HORA}(?![\\p{L}\\d])`, 'u');
const ACOSTADO = new RegExp(`(?<!\\p{L})${SE_ACOSTO}${LUEGO}(?:a|tipo|sobre|desde|casi|eran|hasta|a eso de) ${LAS}`, 'u');
const LEVANTADO = new RegExp(`(?<!\\p{L})${SE_LEVANTO}${LUEGO}(?:a|tipo|sobre|desde|casi|eran|hasta|a eso de) ${LAS}`, 'u');
const CUANTO = new RegExp(`(?<!\\p{L})${DURMIO}(?!\\p{L})`, 'u');
/** La siesta, la espera y el viaje no son la noche. */
const NO_ES = /(?<!\p{L})(?:siesta|siestica|almorzar|almuerzo|de la tarde|(?:por|en|esta) (?:la )?tarde|al? medio ?dia|bus|carro|avion|clase|reunion)(?!\p{L})/u;
/** Menos de esto, sin decir a qué hora, es un rato. */
const UN_RATO = 120;

export const seLevanto = (p: string) => LEVANTADO.test(p);

/** `fecha`, el día del que se habla: «anoche» y «ayer» son la noche que empezó ese día, y esa se guarda en el que sigue. */
export function deDormida({ p, no, otro }: Pick<Trozo, 'p' | 'no' | 'otro'>, c: Contexto, fecha: string): Sale | null {
  if (no || otro || NO_ES.test(p)) return null;
  const { sueno } = c.salud;
  const [a, l] = [ACOSTADO.exec(p), LEVANTADO.exec(p)];
  const de = DE_A.exec(p);
  const dur = CUANTO.test(p) ? minutosDichos(p) : 0;
  let acosto = de ? enMinutos(de.slice(0, 5), 'acostarse') : a && enMinutos(a, 'acostarse');
  let levanto = de ? enMinutos([de[0], ...de.slice(5, 9)], 'levantarse') : l && enMinutos(l, 'levantarse');
  let supuse: string | undefined;
  // «Me acosté temprano», si es su hábito: a la hora en que se cumple.
  const temprano = acosto === null && !dur && new RegExp(`(?<!\\p{L})${SE_ACOSTO} (?:bien |mas |muy )?temprano`, 'u').test(p) && c.habitos.habitos.find((h) => !h.hasta && h.solo === 'sueno' && deDormir(h.nombre)?.que === 'temprano');
  if (temprano) {
    const pide = loQuePide(temprano.nombre, { min: sueno.meta, antes: limiteDe(sueno) });
    if ('antes' in pide) [acosto, supuse] = [(pide.antes + 1440) % 1440, `Puse que te dormiste a ${las(pide.antes)}`];
  }
  if (acosto === null && !dur) return null;
  if (acosto === null && levanto === null && dur < UN_RATO) return null;
  if (levanto === null) {
    levanto = acosto !== null && dur ? (acosto + dur) % 1440 : sueno.levanta;
    if (acosto === null || !dur) supuse = supuse ? `${supuse} y te levantaste a ${las(levanto)}` : `Puse que te levantaste a ${las(levanto)}`;
  }
  const noche = deDosHoras(acosto ?? (levanto - dur + 1440) % 1440, levanto);
  if (!noche || noche.desperto - noche.dormi < NOCHE[0]) return null;
  return { a: 'salud', fecha: fecha < c.hoy ? sumarDias(fecha, 1) : c.hoy, ...(supuse && { supuse }), dato: { que: 'noche', ...noche } };
}
