/* Lo que se quiere dejar, y sus cuentas. En el boceto va aparte de los hábitos de verdad. */
import { diasDelMes, diasEntre, mayuscula, mesDe, sumarDias } from '../../src/base/fechas';
import { limpiar } from '../../src/base/formato';

export interface Hueco {
  id: string;
  /** Como se dice: «Café después de las 2», sin «dejar» */
  nombre: string;
  desde: string;
  /** Los días en que se cayó. Un día sin nada es un día sin caer */
  caidas: readonly string[];
  /** Con qué se tapa: uno de los hábitos, o lo que se escribió */
  tapa: { habito: string } | { texto: string } | null;
  /** Cuál de las grietas de la matera es la suya */
  lugar: number;
  /** El día en que pasó a lo que ya se dejó. '' si todavía se está dejando */
  dejado: string;
}

/** Con cuántos días sin caer, de los últimos treinta, queda sellado del todo. */
export const SELLA = 30;
/** Cuántos a la vez: uno por cada grieta que cabe en la matera sin pasarle por la cara. */
export const TOPE = 4;

export const activos = (l: readonly Hueco[]) => l.filter((h) => !h.dejado);
export const cayoEl = (h: Hueco, f: string) => h.caidas.includes(f);
/** Desde la última vez, o desde que se empezó. */
export const sinCaer = (h: Hueco, hoy: string) => diasEntre([h.desde, ...h.caidas.filter((f) => f <= hoy)].sort().at(-1)!, hoy);
/** Qué tanto está sellado, de 0 a 1. Caer un día quita ese día, no todo lo que se llevaba. */
export function sellado(h: Hueco, hoy: string): number {
  if (h.dejado) return 1;
  let bien = 0;
  for (let n = 0; n < SELLA; n++) {
    const f = sumarDias(hoy, -n);
    if (f > h.desde && !cayoEl(h, f)) bien++;
  }
  return bien / SELLA;
}
/** Los que estaban abiertos ese día. */
export const abiertosEl = (l: readonly Hueco[], f: string) => l.filter((h) => cayoEl(h, f));

/** El tiempo más largo sin caer. */
export function elMasLargo(h: Hueco, hoy: string): number {
  const cortes = [h.desde, ...h.caidas, hoy];
  return Math.max(...cortes.slice(1).map((f, i) => diasEntre(cortes[i], f) - (f === hoy && !cayoEl(h, hoy) ? 0 : 1)), 0);
}

/** Cuántos días se cayó en un mes, y cuántos se llevaba dejando. null si ese mes todavía no. */
export function enMes(h: Hueco, mes: string, hoy: string) {
  const [primero, ultimo] = [`${mes}-01`, `${mes}-${diasDelMes(mes)}`];
  const [de, a] = [h.desde > primero ? h.desde : primero, [ultimo, hoy, h.dejado || hoy].sort()[0]];
  if (de > a) return null;
  return { cayo: h.caidas.filter((f) => mesDe(f) === mes).length, dias: diasEntre(de, a) + 1 };
}
/** En cuántos días de ese mes se regó por algún lado. */
export const seRego = (l: readonly Hueco[], mes: string) => new Set(l.flatMap((h) => h.caidas).filter((f) => mesDe(f) === mes)).size;

export function notaDelHueco(h: Hueco, fecha: string, hoy: string): string {
  if (fecha !== hoy) return cayoEl(h, fecha) ? 'Ese día caíste' : 'Ese día no caíste';
  if (cayoEl(h, hoy)) {
    const llevaba = sinCaer({ ...h, caidas: h.caidas.filter((f) => f !== hoy) }, hoy);
    return llevaba > 1 ? `Caíste hoy. Llevabas ${llevaba} días` : 'Caíste hoy. Mañana es otro día';
  }
  const n = sinCaer(h, hoy);
  const dice = n === 0 ? 'Empiezas hoy' : n === 1 ? '1 día sin caer' : `${n} días sin caer`;
  return sellado(h, hoy) === 1 ? `${dice}. ¡Sellada!` : dice;
}

// ---------- Escribirlo ----------

const DEJAR = /^(?:(?:yo )?(?:quiero|voy a|tengo que|debo|necesito) )?(?:dejar de|dejar|no|menos|nada de|evitar|parar de|sin|cero) (?:(?:tanto|tanta|tantos|tantas) )?(?:(?:el|la|los|las|mi|al) )?/i;
/** «Dejar de fumar» y «no comer dulces» son cosas para dejar. */
export const pareceDejar = (texto: string) => DEJAR.test(limpiar(texto)) && limpiar(texto).replace(DEJAR, '') !== '';
/** El nombre es lo que se hace: a «dejar el café» le queda «Café». */
export const nombreDelHueco = (texto: string) => mayuscula(limpiar(limpiar(texto).replace(DEJAR, ''))).slice(0, 60);

/** Lo que se suele querer dejar. Lo escogió Claude, y se puede escribir cualquier otra cosa. */
export const DE_SIEMPRE = ['Celular en la cama', 'Café de noche', 'Gaseosa', 'Fumar', 'Trasnochar', 'Dulces entre comidas', 'Comerme las uñas', 'Comprar por comprar', 'Aplazar la alarma'];

/** El primer sitio libre. Si solo quedan los de lo que ya se dejó, le toca el más viejo. */
export function lugarLibre(l: readonly Hueco[]): number {
  const libres = [0, 1, 2, 3].filter((n) => !activos(l).some((h) => h.lugar === n));
  return libres.find((n) => !l.some((h) => h.lugar === n)) ?? libres[0];
}
