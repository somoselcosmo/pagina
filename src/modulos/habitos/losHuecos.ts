import { diasDelMes, diasEntre, mayuscula, mesDe, sumarDias } from '../../base/fechas';
import { limpiar, sinTildes } from '../../base/formato';
import type { EnGrieta } from '../dibujos/Matera';
import { LARGO, type DatosHabitos, type Hueco } from './tipos';

/*
 * Lo que se está dejando. Se marca solo si se cae: un día sin nada es un día sin caer. Va aparte de los hábitos, donde
 * marcar quiere decir lo contrario, y ningún otro módulo lo ve: no está en comparte.ts.
 */

/** Con cuántos días seguidos sin caer queda sellado del todo. */
export const SELLA = 30;
/** Cuántos a la vez: uno por cada grieta que cabe en la matera sin pasarle por la cara. */
export const TOPE = 4;

/** Los datos con esos huecos, y la versión que les toca. */
export const conHuecos = (d: Pick<DatosHabitos, 'habitos'>, huecos: Hueco[]): DatosHabitos => ({ version: huecos.length ? 2 : 1, habitos: d.habitos, huecos });

export const activos = (l: readonly Hueco[]) => l.filter((h) => !h.dejado);

/** El primer sitio libre en la matera. Si solo quedan los de lo que ya se dejó, le toca el del más viejo. */
export function lugarLibre(l: readonly Hueco[]): number {
  const libres = [0, 1, 2, 3].filter((n) => !activos(l).some((h) => h.lugar === n));
  return libres.find((n) => !l.some((h) => h.lugar === n)) ?? l.find((h) => libres.includes(h.lugar))?.lugar ?? l.length % TOPE;
}

// ---------- Un día ----------

export const cayoEl = (h: Hueco, fecha: string) => h.caidas.includes(fecha);
/** Los que estaban abiertos ese día. */
export const abiertosEl = (l: readonly Hueco[], fecha: string) => l.filter((h) => cayoEl(h, fecha));
/** Lo que se estaba dejando ese día. Lo de hoy sale aunque se haya empezado con la fecha del celular adelantada. */
export const losDelDia = (l: readonly Hueco[], fecha: string, hoy: string) => l.filter((h) => (fecha === hoy ? !h.dejado : h.desde <= fecha && (!h.dejado || fecha < h.dejado)));

/** Cuántos días van desde la última vez o, si no ha caído, desde que empezó. */
export const sinCaer = (h: Hueco, hoy: string) => Math.max(0, diasEntre([h.desde, ...h.caidas.filter((f) => f <= hoy)].sort().at(-1)!, hoy));

/** Qué tanto está sellado, de 0 a 1: los días sin caer de los últimos treinta. Caer un día quita ese día, no lo demás. */
export function sellado(h: Hueco, hoy: string): number {
  if (h.dejado) return 1;
  const van = Math.min(SELLA, Math.max(0, diasEntre(h.desde, hoy)));
  const primero = sumarDias(hoy, 1 - van);
  return (van - h.caidas.filter((f) => f >= primero && f <= hoy).length) / SELLA;
}

/** El tiempo más largo sin caer, contando el de ahora. */
export function elMasLargo(h: Hueco, hoy: string): number {
  let [mejor, antes] = [sinCaer(h, hoy), h.desde];
  for (const f of h.caidas) {
    mejor = Math.max(mejor, diasEntre(antes, f) - 1);
    antes = f;
  }
  return mejor;
}

// ---------- Un mes ----------

/** Cuántos días se cayó en un mes, y cuántos se llevaba dejando. null si ese mes no se estaba dejando. */
export function enMes(h: Hueco, mes: string, hoy: string): { cayo: number; dias: number } | null {
  const de = [`${mes}-01`, h.desde].sort()[1];
  const a = [`${mes}-${diasDelMes(mes)}`, h.dejado || hoy, hoy].sort()[0];
  return de > a ? null : { cayo: h.caidas.filter((f) => f >= de && f <= a).length, dias: diasEntre(de, a) + 1 };
}

/** En cuántos días de ese mes se regó por algún lado. */
export const seRego = (l: readonly Hueco[], mes: string) => new Set(l.flatMap((h) => h.caidas).filter((f) => mesDe(f) === mes)).size;

// ---------- En la matera ----------

/** Las grietas de ahora, y por cuáles se regó ese día. */
export const grietasDe = (l: readonly Hueco[], fecha: string, hoy: string): EnGrieta[] => l.map((h) => ({ id: h.id, lugar: h.lugar, sello: sellado(h, hoy), abierta: cayoEl(h, fecha) }));

/** Las de una matera de la repisa: cada una sellada según los días de ese mes en que no se cayó. Lo que ya se dejó se queda sellado. */
export const grietasDelMes = (l: readonly Hueco[], mes: string, hoy: string): EnGrieta[] =>
  l.flatMap((h) => {
    const m = enMes(h, mes, hoy);
    if (!m) return h.dejado && mesDe(h.dejado) < mes ? [{ id: h.id, lugar: h.lugar, sello: 1 }] : [];
    return [{ id: h.id, lugar: h.lugar, sello: 1 - m.cayo / m.dias }];
  });

// ---------- Cómo se dice ----------

/** Lo que va debajo del nombre en su renglón. */
export function notaDelHueco(h: Hueco, fecha: string, hoy: string): string {
  if (fecha !== hoy) return cayoEl(h, fecha) ? 'Ese día caíste' : 'Ese día no caíste';
  if (cayoEl(h, hoy)) {
    const llevaba = sinCaer({ ...h, caidas: h.caidas.filter((f) => f !== hoy) }, hoy);
    return llevaba > 1 ? `Caíste hoy. Llevabas ${llevaba} días` : 'Caíste hoy. Mañana es otro día';
  }
  const n = sinCaer(h, hoy);
  const dice = n === 0 ? 'Empiezas hoy' : n === 1 ? '1 día sin caer' : `${n} días sin caer`;
  return sellado(h, hoy) === 1 ? `${dice}. ¡Sellado!` : dice;
}

// ---------- Escribirlo ----------

const ANTES = '(?:yo )?(?:quiero|voy a|vamos a|tengo que|debo|necesito|me gustaria) ';
const DEJAR = '(?:dejar de|dejar|parar de|no|menos|nada de|evitar|sin|cero|quitarme)';
const DE_DEJAR = new RegExp(`^(?:${ANTES})?${DEJAR} (?:tant[oa]s? )?(?:(?:el|la|los|las|mi|mis|al) )?`);
/** Todavía no ha dicho qué. */
const A_MEDIAS = new RegExp(`^(?:${ANTES}|(?:${ANTES})?${DEJAR})$`);

/** Lo que queda al quitar «dejar de», «no», «menos»… Se busca sin tildes, y se corta en el mismo sitio de lo que se escribió. */
function loDeDejar(texto: string): string | null {
  const escrito = limpiar(texto.normalize('NFC'));
  const plano = sinTildes(escrito);
  if (A_MEDIAS.test(plano) || A_MEDIAS.test(`${plano} `)) return '';
  const m = plano.length === escrito.length ? plano.match(DE_DEJAR) : null;
  return m && escrito.slice(m[0].length);
}
/** «Dejar de fumar» y «no comer dulces» son cosas para dejar. */
export const pareceDejar = (texto: string) => !!loDeDejar(texto);
/** El nombre es lo que se hace: a «dejar el café» le queda «Café». */
export const nombreDelHueco = (texto: string) => mayuscula(limpiar(loDeDejar(texto) ?? texto).replace(/[\s.,;:!]+$/, '').slice(0, LARGO.nombre).trim());

export const esElMismo = (a: string, b: string) => sinTildes(a) === sinTildes(b);

/** Lo que se suele querer dejar. */
export const PARA_DEJAR: readonly string[] = ['Celular en la cama', 'Café de noche', 'Gaseosa', 'Fumar', 'Trasnochar', 'Dulces entre comidas', 'Comerme las uñas', 'Comprar por comprar', 'Aplazar la alarma'];
