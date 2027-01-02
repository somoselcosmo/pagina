/* Las frases de Almanaque, lo que toca hacer, y lo que ya se hizo, que puede ser de Casa. */
import { entender as entenderFecha } from '../../base/entender';
import { mayuscula as mayusculaDe, sumarDias } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { SURTIDO as DE_LA_CASA } from '../../modulos/casa/surtido';
import type { IdCosa } from '../../modulos/casa/tipos';
import { seUsa } from '../../modulos/catalogo';
import { elMejor, parecido, POR_HACER } from '../cortar';
import { con, dice, plano } from '../frase';
import type { Contexto, Sale, Trozo } from '../tipos';
import { DEL_MEDICO } from './salud';

/** Lo que toca hacer, sin el «tengo que» ni el «recuérdame». */
export const loQueToca = (que: string) =>
  mayusculaDe(
    limpiar(que.replace(/^(?:y |que |mij[oa] |amor |hola |oye |porfa(?:vor)? |por favor |es (?=el |la ))*(?:(?:tengo|hay|toca|debo|me toca|necesito|quiero|voy|vamos|falta|tenemos)(?: que| a)? (?=\p{L}+(?:ar|er|ir))|recordar(?:me)?(?: que)? |recu[eé]rdame |acordarme (?:de )?(?:que )?|(?:que )?no (?:se me |me |se )?olvid(?:e|ar|arme)(?: de)? |pendiente(?: de)? |tengo |la |el |hay )+/iu, '')),
  );
/** Con quién es la cita. */
export const conQuien = (que: string) => mayusculaDe(limpiar(que.replace(/^(?:una )?cita (?!m[eé]dica$)(?:con (?:el |la )?|de |en )?/i, ''))) || que;

/** «Esta mañana» es hoy, no mañana. */
export const cuandoDice = (t: string, hoy: string) => entenderFecha(t.replace(/(?<!\p{L})(?:hoy )?esta ma[ñn]ana(?!\p{L})/giu, 'hoy'), hoy);

export function delAlmanaque(x: Trozo, c: Contexto): Sale | null {
  const marca = new RegExp(`^(?:y |que )*(?:${POR_HACER})`, 'u').exec(x.p);
  const e = cuandoDice(x.t, c.hoy);
  const cuando = e.fecha ?? (e.hora ? c.hoy : '');
  if (!cuando && !marca && !e.repite) return null;
  // En pasado no es algo por hacer, y «hasta el viernes» no es algo del viernes.
  if (!marca && (x.verbos.length || con('hasta (?:el|la) (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|proxim[oa]|otr[oa]|\\d+)').test(x.p))) return null;
  let que = loQueToca(e.que);
  if (!que || que.length < 3) return null;
  que = que.replace(/(?: (?:antes|de|del|para|el|la|a|en|por))+$/i, '').replace(/^(Cumple(?:años)? de )(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase());
  // «Hoy llamar al banco» es algo por hacer; «hoy no quiero hablar con nadie», no.
  if (!marca && !e.hora && !e.repite && cuando === c.hoy && !/^\p{L}+(?:ar|er|ir)(?:me|te|se|le|les|lo|la)?(?!\p{L})/u.test(plano(que))) return null;
  if (dice(x.p, DEL_MEDICO) && cuando && !x.otro && c.modulos.includes('salud')) return { a: 'salud', fecha: cuando, dato: { que: 'cita', con: conQuien(que), hora: e.hora ?? '' } };
  return { a: 'almanaque', fecha: cuando || c.hoy, dato: { que: 'nota', texto: que.slice(0, 120), hora: e.hora ?? '', repite: e.repite ?? '', dias: e.dias ?? [] } };
}

/** Algo que estaba por hacer y ya se hizo: en Casa, o escrito en Almanaque. */
export function yaSeHizo(x: Trozo, c: Contexto, fecha: string): Sale | null {
  if (!x.verbos.length) return null;
  return (seUsa('casa') ? deLaCasa(x, c, fecha) : null) ?? deLasNotas(x, c);
}
function deLaCasa(x: Trozo, c: Contexto, fecha: string): Sale | null {
  const tarea = elMejor(c.casa.tareas, (y) => parecido(x, y.nombre));
  if (tarea) return { a: 'casa', fecha, dato: { que: 'hecho', id: tarea.id, nombre: tarea.nombre } };
  const conocida = elMejor(Object.entries(DE_LA_CASA) as [IdCosa, (typeof DE_LA_CASA)[IdCosa]][], ([, y]) => (y.tarea ? parecido(x, y.tarea) : 0));
  return conocida ? { a: 'casa', fecha, dato: { que: 'hecho', id: '', nombre: conocida[1].tarea, nueva: { cosa: conocida[0], cada: conocida[1].cada } } } : null;
}
function deLasNotas(x: Trozo, c: Contexto): Sale | null {
  const nota = elMejor(c.almanaque.notas.filter((y) => !y.repite && !y.hechas.length && y.fecha <= sumarDias(c.hoy, 14)), (y) => parecido(x, y.que));
  return nota ? { a: 'almanaque', fecha: c.hoy, dato: { que: 'hecho', id: nota.id, nombre: nota.que } } : null;
}
