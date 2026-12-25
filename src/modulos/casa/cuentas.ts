import { diasDelMes, diasEntre, mesDe, mesesEntre, sumarMeses } from '../../base/fechas';
import type { Cara } from '../dibujos/Casita';
import { SURTIDO } from './surtido';
import type { Contacto, DatosCasa, Garantia, IdCosa, Tarea, Vez } from './tipos';

/** Unos meses después, el mismo día. Si ese mes no lo tiene, el último: del 31 de agosto, en seis meses, al 28 de febrero. */
export function masMeses(fecha: string, meses: number): string {
  const mes = sumarMeses(mesDe(fecha), meses);
  return `${mes}-${String(Math.min(Number(fecha.slice(8)), diasDelMes(mes))).padStart(2, '0')}`;
}

// ---------- Cuándo le toca a cada cosa ----------

export const ultimaVez = (t: Tarea): Vez | undefined => t.veces.at(-1);
/** El día que le vuelve a tocar. Si no se sabe cuándo fue la última vez, se cuenta desde que se agregó. */
export const tocaEl = (t: Tarea): string => masMeses(ultimaVez(t)?.fecha ?? t.desde, t.cada);
/** Los días que faltan: 0 es hoy, y negativo, que ya tocaba. */
export const faltan = (t: Tarea, hoy: string): number => diasEntre(hoy, tocaEl(t));
/** No se sabe cuándo fue la última vez, y todavía no es seguro que ya toque: es para cuando se pueda. */
export const cuandoSePueda = (t: Tarea, hoy: string): boolean => !ultimaVez(t) && faltan(t, hoy) > 0;

/** Primero lo que ya toca; después, lo que no se sabe cuándo fue, y lo demás por su fecha. */
export function porTurno(tareas: readonly Tarea[], hoy: string): Tarea[] {
  const puesto = (t: Tarea) => (faltan(t, hoy) <= 0 ? 0 : cuandoSePueda(t, hoy) ? 1 : 2);
  return tareas.toSorted((a, b) => puesto(a) - puesto(b) || faltan(a, hoy) - faltan(b, hoy));
}

/** Lo que se ofrece desde Inicio: lo que ya toca o toca esta semana, o lo que está para cuando se pueda. */
export function laQueSigue(tareas: readonly Tarea[], hoy: string): Tarea | undefined {
  const [t] = porTurno(tareas, hoy);
  return t && (faltan(t, hoy) < 8 || cuandoSePueda(t, hoy)) ? t : undefined;
}

// ---------- El polvo ----------

/** El de lo que no se sabe cuándo fue la última vez: se nota, pero no es el de lo que ya tocaba. */
const SIN_SABER = 0.45;
/** Con menos de esto se ve limpia. */
export const SE_NOTA = 0.12;

/** Cuánto polvo tiene, de 0 a 1. Se empieza a empolvar tres meses antes o, si le toca más seguido, cuando va un poco menos de la mitad del tiempo. */
export function polvoDe(t: Tarea, hoy: string): number {
  const ventana = Math.min(90, t.cada * 18);
  const polvo = Math.min(0.94, Math.max(0, 1 - faltan(t, hoy) / ventana) ** 1.15);
  return cuandoSePueda(t, hoy) ? Math.max(SIN_SABER, polvo) : polvo;
}

/** Una cosa en su cuarto. */
export interface EnCasa {
  id: IdCosa;
  polvo: number;
  /** Ya se pasó su día */
  tarde: boolean;
}

/** Cada cosa que hay, una vez: si le tocan varias, vale la que tenga más polvo. */
export function enLaCasa(tareas: readonly Tarea[], hoy: string): EnCasa[] {
  const hay = new Map<IdCosa, EnCasa>();
  for (const t of tareas) {
    const [polvo, tarde, antes] = [polvoDe(t, hoy), faltan(t, hoy) < 0, hay.get(t.cosa)];
    hay.set(t.cosa, { id: t.cosa, polvo: Math.max(polvo, antes?.polvo ?? 0), tarde: tarde || !!antes?.tarde });
  }
  return [...hay.values()];
}

/** Qué parte de la casa está al día, de 0 a 1. */
export const alDia = (tareas: readonly Tarea[], hoy: string): number => (tareas.length ? tareas.filter((t) => polvoDe(t, hoy) < 0.5).length / tareas.length : 0);

/** La cara de la casa por fuera: si algo ya toca, estornuda. */
export const caraDe = (tareas: readonly Tarea[], hoy: string): Cara => (!tareas.length ? 'bien' : tareas.some((t) => faltan(t, hoy) <= 0) ? 'estornudo' : 'feliz');

// ---------- Quién lo hizo ----------

/** Los que se ofrecen de primeros: quien ya lo hizo, del más reciente al más viejo, y después los del oficio. Tres, para que quepan. */
export function sugeridos(d: DatosCasa, { cosa, veces }: Pick<Tarea, 'cosa' | 'veces'>): Contacto[] {
  const hizo = veces.toReversed().map((v) => v.quien);
  const { oficios } = SURTIDO[cosa];
  const puesto = (c: Contacto) => {
    const [ya, oficio] = [hizo.indexOf(c.id), oficios.indexOf(c.oficio)];
    return ya >= 0 ? ya : oficio >= 0 ? hizo.length + oficio : Infinity;
  };
  return d.contactos.filter((c) => puesto(c) < Infinity).toSorted((x, y) => puesto(x) - puesto(y)).slice(0, 3);
}

/** Cómo se llama quien lo hizo. '' si no se dijo. */
export const nombreDe = (d: DatosCasa, v: Pick<Vez, 'quien' | 'era'>): string => (v.quien === 'yo' ? 'Yo' : (d.contactos.find((c) => c.id === v.quien)?.nombre ?? v.era ?? ''));

/** Lo que ha hecho alguien en la casa, de lo más nuevo a lo más viejo. */
export const trabajosDe = (d: DatosCasa, contacto: string): { tarea: Tarea; vez: Vez }[] =>
  d.tareas.flatMap((tarea) => tarea.veces.filter((v) => v.quien === contacto).map((vez) => ({ tarea, vez }))).toSorted((a, b) => (a.vez.fecha < b.vez.fecha ? 1 : a.vez.fecha > b.vez.fecha ? -1 : 0));

/** Para marcar: solo las cifras y, si lo trae, el más del indicativo. */
export const paraLlamar = (telefono: string): string => (telefono.trim().startsWith('+') ? '+' : '') + telefono.replace(/[^\d*#]/g, '');

/** El número como lo pide WhatsApp: con el indicativo del país y sin signos. '' si no parece un celular. */
export function paraWhatsapp(telefono: string): string {
  const cifras = telefono.replace(/\D/g, '');
  if (telefono.trim().startsWith('+')) return cifras.length > 7 ? cifras : '';
  // Los celulares de Colombia tienen diez cifras y empiezan por 3.
  if (/^3\d{9}$/.test(cifras)) return `57${cifras}`;
  return /^573\d{9}$/.test(cifras) ? cifras : '';
}

// ---------- Las garantías ----------

/** Las que se vencen primero van de primeras, y las vencidas, al final. */
export const enLaPuerta = (garantias: readonly Garantia[], hoy: string): Garantia[] =>
  garantias.toSorted((a, b) => Number(a.hasta < hoy) - Number(b.hasta < hoy) || (a.hasta < b.hasta ? -1 : a.hasta > b.hasta ? 1 : 0));

/** Meses completos entre dos días. */
export const mesesCompletos = (desde: string, hasta: string): number => mesesEntre(desde, hasta) - (masMeses(desde, mesesEntre(desde, hasta)) > hasta ? 1 : 0);
