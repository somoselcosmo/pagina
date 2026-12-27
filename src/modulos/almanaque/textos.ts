import { DIAS, diasEntre, fechaCorta, nombreDe, sumarDias } from '../../base/fechas';
import { cuantos, enLista, sinTildes } from '../../base/formato';
import type { Nota } from './tipos';

export { alDia, aLaHora, elDia, laHora } from '../../base/cuando';

/* Cómo se dice cada cosa. Todo sin internet y sin saber más de lo que está escrito. */

/** 'Lavar el tanque' → 'lavar el tanque'. Las siglas se quedan: 'SOAT'. */
export const minuscula = (t: string): string => (/^\p{Lu}[\p{Lu}\d]/u.test(t) ? t : t.charAt(0).toLocaleLowerCase('es') + t.slice(1));

/** De qué día viene algo que está en la hoja `hoja`: 'ayer', 'el lunes' o 'el 3 de diciembre' */
function desdeCuando(viene: string, hoja: string): string {
  const van = diasEntre(viene, hoja);
  return van === 1 ? 'ayer' : van < 7 ? `el ${nombreDe(viene)}` : `el ${fechaCorta(viene, hoja)}`;
}
/** Lo escrito a lápiz viene de otra hoja; lo de un módulo tocaba ese día. En la hoja de mañana, «ayer» es hoy. */
export function deDonde(viene: string, hoja: string, mia: boolean, hoy: string): string {
  const cuando = viene === hoy ? 'hoy' : hoja > hoy && viene === sumarDias(hoy, -1) ? 'ayer' : hoja > hoy ? desdeCuando(viene, hoy) : desdeCuando(viene, hoja);
  return mia ? `Viene de ${cuando}`.replace('de el ', 'del ') : `Tocaba ${cuando}`;
}

/** 'cada martes y jueves', 'cada mes'. '' si es una sola vez. */
export function cadaCuanto({ repite, dias }: Pick<Nota, 'repite' | 'dias'>): string {
  if (repite === 'semana') return dias.length === 7 ? 'todos los días' : dias.join() === '0,1,2,3,4' ? 'de lunes a viernes' : `cada ${enLista(dias.map((d) => DIAS[d]))}`;
  return { '': '', dia: 'cada día', dos: 'cada dos semanas', mes: 'cada mes', ano: 'cada año' }[repite];
}

// ---------- Lo que ya se hizo ----------

/** Los que no siguen la regla, y los que salen de ellos: «mantener» va con «tener». */
const RAROS = Object.entries({ hacer: 'hiciste', poner: 'pusiste', traer: 'trajiste', tener: 'tuviste', venir: 'viniste', decir: 'dijiste', ducir: 'dujiste', caer: 'caíste', eer: 'eíste', oír: 'oíste' });
const CORTOS: Record<string, string> = { ir: 'fuiste', dar: 'diste', ver: 'viste' };
/** No son verbos, aunque terminen igual. */
const COSAS = ['celular', 'lugar', 'hogar', 'collar', 'azucar', 'bar', 'mar', 'par', 'pilar', 'altar', 'solar', 'radar', 'taller', 'mujer', 'alquiler', 'alfiler', 'ayer', 'lider', 'poster', 'sueter'];

/** 'Limpiar la nevera' → 'Limpiaste la nevera'. Si no empieza por un verbo, 'Hecho: revisión del gas'. */
export function yaHecho(que: string): string {
  const [verbo, ...resto] = que.split(' ');
  const v = verbo.toLocaleLowerCase('es');
  const m = v.match(/^(\p{L}*)([aeií]r)(me|te|se)?((?:l[aeo]s?)?)$/u);
  if (!m || COSAS.includes(sinTildes(v)) || !(m[1] || m[2] === 'ir')) return `Hecho: ${minuscula(que)}`;
  const [, raiz, fin, propio, eso] = m;
  const entero = raiz + fin;
  const raro = RAROS.find(([x]) => entero.endsWith(x));
  const dicho = CORTOS[entero] ?? (raro ? entero.slice(0, -raro[0].length) + raro[1] : raiz + (fin === 'ar' ? 'aste' : 'iste'));
  const antes = [propio && 'te', eso].filter(Boolean).join(' ');
  const todo = [antes, dicho, ...resto].filter(Boolean).join(' ');
  return todo.charAt(0).toLocaleUpperCase('es') + todo.slice(1);
}

/** 'una cosa', '3 cosas' */
export const cosas = (n: number): string => (n === 1 ? 'una cosa' : cuantos(n, 'cosa', 'cosas'));
