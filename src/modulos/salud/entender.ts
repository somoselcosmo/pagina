/*
 * Lo que se escribe en Registros, como uno habla: «Caminé 40 minutos ayer, sentadillas 3 de 12 con 20 kilos, cintura 87,5».
 * De ahí salen los ejercicios y las medidas del cuerpo, cada una en su día. Lo que no se entiende no sale, y se ve antes de guardar.
 */
import { con, diaDeAntes, dice, numeros, plano } from '../../base/dicho';
import { diasDelMes, diasEntre, mayuscula, mesDe, MESES, sumarDias, sumarMeses } from '../../base/fechas';
import { conPuntos, limpiar } from '../../base/formato';
import { deMoverse, enInfinitivo } from '../ejercicio';
import type { LoSuyo } from './cambios';
import { cifra } from './cuentas';
import { comoSuele } from './ques';
import { LARGO, TOPE, ZONAS, type Que, type Zona } from './tipos';

export type Dicho = ({ es: 'ejercicio' } & LoSuyo) | { es: 'medida'; zona: Zona; cm: number; fecha: string };
/** Ya dice cuánto fue: se puede guardar. */
export const yaDiceCuanto = (d: Dicho) => d.es === 'medida' || !!d.min || !!d.detalle;

/** Lo escrito y lo mismo sin tildes, letra por letra: lo que se quita de uno se quita del otro. */
class Trozo {
  t: string;
  p: string;
  constructor(t: string) {
    this.t = t;
    this.p = plano(t);
  }
  corta(i: number, f: number) {
    this.t = `${this.t.slice(0, i)} ${this.t.slice(f)}`;
    this.p = `${this.p.slice(0, i)} ${this.p.slice(f)}`;
  }
  /** Lo busca y, si está, lo quita. */
  toma(patron: string) {
    const m = con(patron).exec(this.p);
    if (m) this.corta(m.index, m.index + m[0].length);
    return m;
  }
}

const SE_CUENTAN = /^\s?(?:horas?|minutos?|series?|sets?|veces|vez|km|kilometros?|metros?|kilos?|segundos?)(?![a-z])/;
/** Los números dichos con letras pasan a cifras, y los decimales van con punto: «treinta y cinco» → «35», «87,5» → «87.5». */
function conCifras(t: string): string {
  let sale = t;
  const p = plano(t);
  for (const n of numeros(p).toReversed()) {
    // «Un partido» no es un número.
    if (n.v === 1 && /^un/.test(p.slice(n.i)) && !SE_CUENTAN.test(p.slice(n.f))) continue;
    sale = sale.slice(0, n.i) + n.v + sale.slice(n.f);
  }
  return sale;
}

const NUM = '(\\d+(?:\\.\\d+)?)';
const MES = MESES.join('|');
/** El día que dice, o undefined. Lo quita del trozo. */
function elDiaQueDice(x: Trozo, hoy: string): { fecha: string; alFinal: boolean } | undefined {
  const alFinal = (i: number, f: number) => !/[a-z0-9]/.test(x.p.slice(f)) && /[a-z0-9]/.test(x.p.slice(0, i));
  const quita = (i: number, f: number, fecha: string) => {
    const final = alFinal(i, f);
    x.corta(i, f);
    return { fecha, alFinal: final };
  };
  const hace = con('hace (\\d+) (dias?|semanas?)').exec(x.p);
  if (hace) return quita(hace.index, hace.index + hace[0].length, sumarDias(hoy, -Number(hace[1]) * (hace[2].startsWith('s') ? 7 : 1)));
  // «El 28 de diciembre», «el sábado 28», «el 28»: el último que pasó.
  const m = con(`(?:el )?(?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) )?(\\d{1,2}) de (${MES})`).exec(x.p) ?? con('el (?:(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo) )?(\\d{1,2})(?! ?(?:min|km|kg|kilos|series|de \\d))').exec(x.p);
  if (m) {
    const d = Number(m[1]);
    const meses = Array.from({ length: 12 }, (_, i) => sumarMeses(mesDe(hoy), -i)).filter((mes) => !m[2] || MESES[Number(mes.slice(5)) - 1] === m[2]);
    const fecha = meses.filter((mes) => d >= 1 && d <= diasDelMes(mes)).map((mes) => `${mes}-${String(d).padStart(2, '0')}`).find((f) => f <= hoy);
    if (fecha) return quita(m.index, m.index + m[0].length, fecha);
  }
  const antes = diaDeAntes(x.p, hoy, true);
  return antes ? quita(antes.i, antes.f, antes.fecha) : undefined;
}

/** Cuántos minutos dice, y los quita. */
function losMinutos(x: Trozo): number {
  let m: RegExpExecArray | null;
  if ((m = x.toma(`${NUM} ?(?:horas?|h) y media|hora y media`))) return Math.round(Number(m[1] ?? 1) * 60 + 30);
  if (x.toma('media hora')) return 30;
  if (x.toma('(?:3 )?cuartos? de hora')) return 15;
  if ((m = x.toma(`${NUM} ?(?:horas?|h)(?:(?: y| con)? (\\d+)(?: ?(?:minutos?|mins?|m))?)?`))) return Math.round(Number(m[1]) * 60 + Number(m[2] ?? 0));
  if ((m = x.toma(`${NUM} ?(?:minutos?|minuticos?|mins?)`) ?? /(\d+) ?'/.exec(x.p))) return Math.round(Number(m[1]));
  return 0;
}

/** Series, veces, kilos y distancia, en el orden en que se dicen. */
function loDemas(x: Trozo): string[] {
  const partes: string[] = [];
  const veces = (n: string) => `${n} ${n === '1' ? 'vez' : 'veces'}`;
  let m: RegExpExecArray | null;
  if ((m = x.toma('(\\d+) ?(?:(?:series?|sets?|rondas?) ?(?:de|por|x)?|x|de|por) ?(\\d+)(?: ?(segundos?|seg|s|repeticiones|reps?|veces))?'))) partes.push(`${m[1]} ${m[1] === '1' ? 'serie' : 'series'} de ${m[2]}${m[3]?.startsWith('s') ? ' segundos' : ''}`);
  else if ((m = x.toma('(\\d+) (?:series?|sets?|rondas?)'))) partes.push(`${m[1]} ${m[1] === '1' ? 'serie' : 'series'}`);
  if ((m = x.toma('(\\d+) ?(?:repeticiones|reps?|veces|vez)'))) partes.push(veces(m[1]));
  if ((m = x.toma('(\\d+) ?(?:segundos?|seg)'))) partes.push(`${m[1]} segundos`);
  if ((m = x.toma(`(?:x |con |a )?${NUM} ?(?:kilos?|kg|kgs)`))) partes.push(`${cifra(Number(m[1]))}\u00a0kg`);
  else if ((m = x.toma(`(?:x |con |a )?${NUM} ?(?:libras?|lbs?)`))) partes.push(`${cifra(Number(m[1]))}\u00a0lb`);
  if ((m = x.toma(`${NUM} ?(?:kilometros?|kms?|k)`))) partes.push(`${cifra(Number(m[1]))}\u00a0km`);
  else if ((m = x.toma(`${NUM} ?(?:metros|mts?|m)`))) partes.push(`${cifra(Number(m[1]))}\u00a0m`);
  return partes;
}

/** Lo que sobra al comienzo y al final del nombre. */
const SOBRA = 'hice|hicimos|hacer|fui|fuimos|jugue|jugamos|practique|entrene|tuve|estuve|me|nos|hoy|tambien|luego|despues|y|e|unas?|unos|un|como|casi|con|de|del|por|en|durante|a|al|la|el|los|las|mi|mis|mas|menos|otra|vez|x|ya|cada|total';
const AL_COMIENZO = new RegExp(`^(?:[^\\p{L}\\d]|(?:${SOBRA})(?![\\p{L}\\d]))+`, 'u');
const AL_FINAL = new RegExp(`(?:[^\\p{L}\\d)]|(?<![\\p{L}\\d])(?:${SOBRA}))+$`, 'u');
function suNombre(x: Trozo): string {
  const de = AL_COMIENZO.exec(x.p)?.[0].length ?? 0;
  const queda = x.p.slice(de);
  const a = de + queda.length - (AL_FINAL.exec(queda)?.[0].length ?? 0);
  // «Pierna: sentadilla» es una sentadilla.
  return mayuscula(limpiar(x.t.slice(de, a).split(':').at(-1)!).slice(0, LARGO.ejercicio).trim());
}
/** Lo que no agrega nada: con eso basta el nombre de siempre. */
const COMUN = /^(?:camin|trot|corr|nad(?:ar|e|ando)|natacion|bail(?:ar|e|ando)|montar|monte|bici|cicla|pedal|futbol|micro|gimnasio|gym|ejercicios?(?! de)|ejercitar|ejercite|entren|deporte|rutina en|moverme|movi|sali|pase[eo]|\d* ?pasos)/;
/** De estos, un número solo son minutos: «Yoga 30». De los demás, son veces: «Flexiones 20». */
const CON_TIEMPO: readonly Que[] = ['caminar', 'correr', 'bici', 'bailar', 'futbol', 'gimnasio', 'nadar'];

const zonaDe = (p: string) => ZONAS.find((z) => dice(p, `${z}s?`));

function unEjercicio(x: Trozo, fecha: string): Dicho[] {
  const conocido = deMoverse(enInfinitivo(x.p));
  // «No hice nada», y el peso, que va en otra parte.
  if (/^\s*(?:hoy )?no(?![a-z])|^\s*(?:mi )?(?:peso(?! muerto)|pese|pulso)(?![a-z])/.test(x.p)) return [];
  const partes: string[] = [];
  let min = 0;
  const pasos = x.toma('(\\d{3,6}) pasos');
  if (pasos) {
    partes.push(`${conPuntos(Number(pasos[1]))} pasos`);
    // A paso normal son unos cien por minuto.
    min = Math.round(Number(pasos[1]) / 500) * 5;
  }
  min = losMinutos(x) || min;
  partes.push(...loDemas(x));
  const que: Que = pasos ? 'caminar' : (conocido?.que ?? (partes.some((y) => /k?g$|lb$/.test(y)) ? 'gimnasio' : partes.some((y) => /^\d+ (?:series?|vez|veces)/.test(y)) ? 'casa' : 'otro'));
  if (!min && !partes.length) {
    const solo = x.toma('\\d{1,4}');
    const n = Number(solo?.[0] ?? 0);
    if (n && conocido && (CON_TIEMPO.includes(que) || que === 'otro')) min = n;
    else if (n) partes.push(`${n} ${n === 1 ? 'vez' : 'veces'}`);
  }
  const nombre = suNombre(x);
  if (!conocido && !pasos && (!nombre || (!min && !partes.length))) return [];
  const suyo = !nombre || COMUN.test(plano(nombre)) ? '' : nombre;
  const detalle = partes.join(' · ').slice(0, LARGO.detalle);
  return [{ es: 'ejercicio', fecha, que: !conocido && partes.length && que === 'otro' && !min ? 'casa' : que, min: Math.min(TOPE.min[1], min), como: comoSuele(que), ...(suyo && { nombre: suyo }), ...(detalle && { detalle }) }];
}

/** Un «y» separa dos cosas, menos en «una hora y 20» o «una hora y media». */
const SIGUE_LA_HORA = '(?<=hora|horas|\\dh|\\d h)\\s+y\\s+(?=medi[oa]|cuarto|\\d+\\s*(?:min|$|[,;.]|(?:y|ayer|hoy|en|el|de)\\s))';
const ENTRE_COSAS = new RegExp(`[;\\n]+|,(?!\\d)|\\.(?=\\s|$)|(?!${SIGUE_LA_HORA})\\s+y\\s+|\\s+(?:luego|despu[eé]s|tambi[eé]n)\\s+`, 'iu');

export function entender(escrito: string, hoy: string): Dicho[] {
  const trozos = conCifras(escrito).split(ENTRE_COSAS).filter((t) => t.trim()).map((t) => new Trozo(t));
  const dias = trozos.map((x) => elDiaQueDice(x, hoy));
  // Si solo se dijo un día, y fue al final, es el de todo: «Troté 20 minutos y bailé media hora ayer».
  const dichos = dias.filter(Boolean);
  let fecha = dichos.length === 1 && dias.at(-1)?.alFinal ? dias.at(-1)!.fecha : hoy;
  return trozos.flatMap((x, i): Dicho[] => {
    // Un día vale también para lo que sigue.
    fecha = dias[i]?.fecha ?? fecha;
    if (fecha > hoy || diasEntre(fecha, hoy) > 3650) fecha = hoy;
    const zona = zonaDe(x.p);
    const cm = zona && Number(/\d+(?:\.\d+)?/.exec(x.p)?.[0] ?? 0);
    if (zona && cm && cm >= 15 && cm <= 200 && !con('series?|min\\p{L}*|kg|kilos?|x|veces').test(x.p)) return [{ es: 'medida', zona, cm: Math.round(cm * 2) / 2, fecha }];
    return unEjercicio(x, fecha);
  });
}
