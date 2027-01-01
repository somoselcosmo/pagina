/* Las cuentas de Salud: las semanas, qué cambió entre dos medidas y la respuesta de arriba. */
import { diasDelMes, diasEntre, fechaDe, mesDe, MESES, nombreDia, sumarDias, sumarMeses } from '../../base/fechas';
import { IDS, type DatosSalud, type Id, type Marcha, type Mov, type Que, type Toma } from './tipos';

/** 'sábado' */
export const diaDe = (f: string) => nombreDia(f).split(',')[0].toLowerCase();
/** '26 de enero' */
export const diaMes = (f: string) => `${fechaDe(f).getDate()} de ${MESES[fechaDe(f).getMonth()]}`;
/** '26 ene' */
export const diaCorto = (f: string) => `${fechaDe(f).getDate()} ${MESES[fechaDe(f).getMonth()].slice(0, 3)}`;
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1, useGrouping: 'always' });
/** '88,5' o '1.780' */
export const cifra = (n: number) => numero.format(n);

// ---------- Las semanas ----------

export interface Dia {
  min: number;
  /** Cómo va el cuerpo en la carrera: 1 camina y 2 corre. */
  brio: number;
}
export interface Semana {
  lunes: string;
  /** Los siete días, o hasta hoy si es esta semana */
  dias: Dia[];
}
const BRIO: Record<Que, number> = { caminar: 1, correr: 2, bici: 1.7, bailar: 1.2, futbol: 1.9, gimnasio: 1, casa: 1.1, nadar: 1.3, otro: 0.9 };

export const lunesDe = (f: string) => sumarDias(f, -((fechaDe(f).getDay() + 6) % 7));
export const minutos = (dias: readonly Dia[]) => dias.reduce((t, d) => t + d.min, 0);

/** Esta semana y las de antes, de la más vieja a la de ahora. No salen las de antes de lo primero que se anotó. */
export function semanas(movs: readonly Mov[], hoy: string, cuantas = 5): Semana[] {
  const esta = lunesDe(hoy);
  const tope = sumarDias(esta, -7 * (cuantas - 1));
  const primera = movs.length ? lunesDe(movs[0].fecha) : esta;
  const recientes = movs.filter((m) => m.fecha >= tope);
  const l: Semana[] = [];
  for (let lunes = primera > esta ? esta : primera > tope ? primera : tope; lunes <= esta; lunes = sumarDias(lunes, 7)) {
    const dias = Array.from({ length: lunes === esta ? diasEntre(esta, hoy) + 1 : 7 }, (_, i): Dia => {
      const f = sumarDias(lunes, i);
      const suyos = recientes.filter((m) => m.fecha === f);
      // Si ese día hizo varias cosas, corre como en la más larga.
      const larga = suyos.reduce<Mov | undefined>((a, b) => (a && a.min >= b.min ? a : b), undefined);
      return { min: suyos.reduce((t, m) => t + m.min, 0), brio: larga ? BRIO[larga.que] : 0 };
    });
    l.push({ lunes, dias });
  }
  return l;
}

const HACE = ['Esta semana', 'La semana pasada', 'Hace dos semanas', 'Hace tres semanas', 'Hace un mes'];
/** Con cuál se corre: la de hace un mes o, si todavía no hay, la más vieja. Solo hasta este mismo día: si no, un lunes no sería justo. */
export function laDeAntes(l: readonly Semana[], hoy: string): { dias: Dia[]; dice: string } | undefined {
  const hace = Math.min(4, l.length - 1);
  if (hace < 1) return undefined;
  const van = l.at(-1)!.dias.length;
  return { dias: l.at(-1 - hace)!.dias.slice(0, van), dice: van < 7 ? `${HACE[hace]}, hasta el ${diaDe(hoy)}` : HACE[hace] };
}

// ---------- Los días que cuentan para la comida ----------

/** Un día cuenta si se movió estos minutos. */
export const YA_CUENTA = 20;
/** De cada semana completa, cuántos días se movió. null: está vacía, y no se sabe si no se movió o no lo anotó. */
export function ultimasCuatro({ movs, vacias }: Pick<DatosSalud, 'movs' | 'vacias'>, hoy: string): { lunes: string; dias: number | null }[] {
  if (!movs.length) return [];
  const minDe = new Map<string, number>();
  // Lo que no dice cuánto también cuenta: lo marcó un hábito, o van las series.
  for (const m of movs) minDe.set(m.fecha, (minDe.get(m.fecha) ?? 0) + (m.min || YA_CUENTA));
  const esta = lunesDe(hoy);
  return [28, 21, 14, 7]
    .map((n) => sumarDias(esta, -n))
    // La semana en que empezó a anotar no está completa.
    .filter((lunes) => lunes >= movs[0].fecha)
    .map((lunes) => {
      const suyos = Array.from({ length: 7 }, (_, i) => minDe.get(sumarDias(lunes, i)) ?? 0);
      return { lunes, dias: suyos.some(Boolean) ? suyos.filter((n) => n >= YA_CUENTA).length : vacias[lunes] === 'quieto' ? 0 : null };
    });
}
/** Cuántos días de esta semana ya cuentan. */
export function diasDeEsta(movs: readonly Mov[], hoy: string): number {
  const dias = new Map<string, number>();
  for (const m of movs) if (m.fecha >= lunesDe(hoy) && m.fecha <= hoy) dias.set(m.fecha, (dias.get(m.fecha) ?? 0) + (m.min || YA_CUENTA));
  return [...dias.values()].filter((n) => n >= YA_CUENTA).length;
}
/** La semana vacía por la que hay que preguntar: la más vieja primero. */
export const porPreguntar = (d: Pick<DatosSalud, 'movs' | 'vacias'>, hoy: string) => ultimasCuatro(d, hoy).find((s) => s.dias === null && !d.vacias[s.lunes])?.lunes;

// ---------- El cronómetro ----------

/** Lo que va, en milisegundos. */
export const loQueVa = (m: Marcha, ahora: number) => m.lleva + (m.corre ? Math.max(0, ahora - m.desde) : 0);
/** 4:05, o 1:04:05 */
export function reloj(ms: number): string {
  const s = Math.floor(ms / 1000);
  const [h, m] = [Math.floor(s / 3600), Math.floor(s / 60) % 60];
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s % 60).padStart(2, '0')}`;
}
/** Con más de esto, casi seguro se quedó prendido. */
export const DEMASIADO = 5 * 3_600_000;

// ---------- Cuándo se mide ----------

/** Al despertar, tres mañanas: las que caen en estos días son de una misma vez, y vale la del medio. */
const VENTANA = 6;
export const MANANAS = 3;
/** El mismo día del otro mes, o el último si ese mes es más corto. */
export const enUnMes = (f: string) => {
  const mes = sumarMeses(mesDe(f), 1);
  return `${mes}-${String(Math.min(Number(f.slice(8)), diasDelMes(mes))).padStart(2, '0')}`;
};
/** Hasta aquí una medida todavía es de ahora, y dos seguidas están a «un mes». */
const VIEJA = 45;
const cuantas = (t: Toma) => IDS.filter((id) => t[id]).length;
/** Cuándo toca otra vez: un mes después de la última. Una medida suelta, a mitad de mes, no la corre. '' si no se ha medido. */
export function proxima(tomas: readonly Toma[]): string {
  const ultima = tomas.at(-1);
  if (!ultima) return '';
  const completa = tomas.findLast((t) => cuantas(t) > 1);
  if (completa && diasEntre(completa.fecha, ultima.fecha) <= VIEJA) return enUnMes(completa.fecha);
  // De tres mañanas de pulso, la primera.
  return enUnMes(ultima.pulso ? vecesDelPulso(tomas).at(-1)!.desde : ultima.fecha);
}

// ---------- Contra cuál se compara ----------

/** Con menos días que estos no hay nada que comparar. */
const MINIMO = 20;
/** Las mañanas del pulso, agrupadas por vez. */
function vecesDelPulso(tomas: readonly Toma[]): { desde: string; fecha: string; suyos: number[] }[] {
  const veces: { desde: string; fecha: string; suyos: number[] }[] = [];
  for (const { fecha, pulso } of tomas) {
    if (!pulso) continue;
    const va = veces.at(-1);
    if (va && diasEntre(va.desde, fecha) <= VENTANA) Object.assign(va, { fecha, suyos: [...va.suyos, pulso] });
    else veces.push({ desde: fecha, fecha, suyos: [pulso] });
  }
  return veces;
}
const delMedio = (l: readonly number[]) => {
  const [o, m] = [l.toSorted((a, b) => a - b), l.length >> 1];
  return l.length % 2 ? o[m] : Math.round((o[m - 1] + o[m]) / 2);
};
/** Las tomas de una medida. Del pulso, una sola por vez: la del medio. */
const lasDe = (tomas: readonly Toma[], id: Id): Toma[] => (id === 'pulso' ? vecesDelPulso(tomas).map(({ fecha, suyos }) => ({ id: fecha, fecha, pulso: delMedio(suyos) })) : tomas.filter((t) => t[id]));
/** Si hoy, al despertar, toca el pulso: cuál de las tres mañanas es. 0 si no toca. No se le pide a quien nunca se lo ha tomado. */
export function tocaPulso(tomas: readonly Toma[], hoy: string): number {
  const va = vecesDelPulso(tomas).at(-1);
  if (!va || va.fecha >= hoy) return 0;
  if (va.suyos.length < MANANAS && diasEntre(va.desde, hoy) <= VENTANA) return va.suyos.length + 1;
  const tarde = diasEntre(enUnMes(va.desde), hoy);
  return tarde >= 0 && tarde <= 14 ? 1 : 0;
}

/** Lo que se midió un mes antes de ese día: la más cercana a treinta días. */
export function deAntes(tomas: readonly Toma[], id: Id, fecha: string): Toma | undefined {
  const lejos = (t: Toma) => Math.abs(diasEntre(t.fecha, fecha) - 30);
  return lasDe(tomas, id).filter((t) => diasEntre(t.fecha, fecha) >= MINIMO).reduce<Toma | undefined>((a, b) => (a && lejos(a) < lejos(b) ? a : b), undefined);
}
/** La última de una medida, con la suya de un mes antes. */
export interface Par {
  id: Id;
  ahora: number;
  fecha: string;
  antes?: number;
  /** El día de la de antes. '' si no hay */
  desde: string;
}
export function parDe(tomas: readonly Toma[], id: Id): Par | undefined {
  const ultima = lasDe(tomas, id).at(-1);
  if (!ultima) return undefined;
  const antes = deAntes(tomas, id, ultima.fecha);
  return { id, ahora: ultima[id]!, fecha: ultima.fecha, antes: antes?.[id], desde: antes?.fecha ?? '' };
}
export const lasMedidas = (tomas: readonly Toma[]): Par[] => IDS.flatMap((id) => parDe(tomas, id) ?? []);

/** Las que piden fuerza: se hacen de corrido, a cualquier hora. */
export const FUERZA: readonly Id[] = ['silla', 'plancha'];
const conFuerza = (t: Toma) => FUERZA.some((id) => t[id]);
/** Lo que se midió en una misma vez, aunque fuera en varios días: hasta esa fecha, y desde donde ya sería otra. */
const deEsaVez = (tomas: readonly Toma[], fecha: string) => FUERZA.filter((id) => tomas.some((t) => t[id] && t.fecha <= fecha && diasEntre(t.fecha, fecha) < MINIMO));
/** Lo que falta para terminar esta vez las de fuerza: lo que se midió la otra o, si es la primera, las dos. */
export function porMedir(tomas: readonly Toma[], hoy: string): Id[] {
  const ultima = tomas.findLast(conFuerza);
  if (!ultima || diasEntre(ultima.fecha, hoy) >= MINIMO) return [];
  const [hechas, otra] = [deEsaVez(tomas, ultima.fecha), tomas.findLast((t) => conFuerza(t) && diasEntre(t.fecha, ultima.fecha) >= MINIMO)];
  return (otra ? deEsaVez(tomas, otra.fecha) : FUERZA).filter((id) => !hechas.includes(id));
}

const NUMEROS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
/** 'un mes', 'dos meses', 'un año' */
export function cuantoHace(desde: string, hasta: string): string {
  const meses = Math.max(1, Math.round(diasEntre(desde, hasta) / 30.4));
  if (meses < 12) return meses === 1 ? 'un mes' : `${NUMEROS[meses]} meses`;
  const anos = Math.round(meses / 12);
  return anos === 1 ? 'un año' : `${NUMEROS[anos] ?? anos} años`;
}
/** De cuándo son las de antes, si todas son de lo mismo. */
export function haceCuanto(pares: readonly Par[]): string | undefined {
  const [uno, ...mas] = new Set(pares.filter((p) => p.antes).map((p) => cuantoHace(p.desde, p.fecha)));
  return mas.length ? undefined : uno;
}

// ---------- Qué cambió ----------

export type Quedo = 'mejor' | 'igual' | 'casi' | 'peor';
export interface Cambio {
  queda: Quedo;
  dice: string;
}
/** Una diferencia de esto o menos no cuenta como cambio: medir a mano no es tan exacto, y el cuerpo cambia de un día a otro. Son cálculo propio (notas/28-salud.md). */
const CASI: Record<Id, (antes: number) => number> = { pulso: () => 4, silla: () => 2, plancha: (antes) => Math.max(5, antes * 0.15) };
const UNIDAD: Record<Id, (n: number, mas: string) => string> = {
  pulso: (n, mas) => `${cifra(n)} ${n === 1 ? 'latido' : 'latidos'} ${mas} por minuto`,
  silla: (n, mas) => `${cifra(n)} ${n === 1 ? 'vez' : 'veces'} ${mas} en 30 segundos`,
  plancha: (n, mas) => `${cifra(n)} ${n === 1 ? 'segundo' : 'segundos'} ${mas}`,
};
export function compara(id: Id, antes: number, ahora: number): Cambio {
  const d = Math.round((ahora - antes) * 10) / 10;
  if (!d) return { queda: 'igual', dice: { pulso: `Los mismos ${ahora} latidos por minuto`, silla: ahora === 1 ? 'La misma vez' : `Las mismas ${ahora} veces`, plancha: ahora === 1 ? 'El mismo segundo' : `Los mismos ${cifra(ahora)} segundos` }[id] };
  const dice = UNIDAD[id](Math.abs(d), d > 0 ? 'más' : 'menos');
  if (Math.abs(d) <= CASI[id](antes)) return { queda: 'casi', dice };
  return { queda: d > 0 === (id === 'silla' || id === 'plancha') ? 'mejor' : 'peor', dice };
}

/** Los latidos por minuto, según el segundo de cada toque. Cada hueco se compara con el del medio: así un latido que se pasó, o un toque doble, no daña la cuenta. */
export function pulsoDe(toques: readonly number[]): number | undefined {
  if (toques.length < 12) return undefined;
  const huecos = toques.slice(1).map((t, i) => t - toques[i]);
  const medio = huecos.toSorted((a, b) => a - b)[Math.floor(huecos.length / 2)];
  const latidos = huecos.reduce((van, h) => van + Math.round(h / medio), 0);
  return Math.round((latidos * 60) / (toques.at(-1)! - toques[0]));
}

const N = ['cero', 'una', 'dos', 'tres'];
export const SOLA: Record<Id, string> = { pulso: 'el pulso', silla: 'la silla', plancha: 'la plancha' };

export interface Respuesta {
  /** En dos renglones */
  dice: [string, string];
  /** 'hace un mes', o 'antes' si las medidas se comparan con días muy distintos */
  que: string;
  /** Hay de verdad con qué contestar */
  sabe: boolean;
}
/** Lo que contesta la primera pantalla. Solo con las medidas de ahora: las de hace más de mes y medio ya no dicen cómo va. */
export function respuesta(tomas: readonly Toma[], hoy: string): Respuesta {
  const nose = (...dice: [string, string]): Respuesta => ({ dice, que: 'hace un mes', sabe: false });
  const ultima = tomas.at(-1);
  if (!ultima) return nose('Todavía', 'no sé');
  if (diasEntre(ultima.fecha, hoy) > VIEJA) return nose('Mídete', 'y te cuento');
  const pares = lasMedidas(tomas).filter((p) => p.antes && diasEntre(p.fecha, hoy) <= VIEJA);
  if (!pares.length) {
    const faltan = diasEntre(hoy, proxima(tomas));
    return faltan > 25 ? nose('En un mes', 'te cuento') : faltan > 1 ? nose(`En ${faltan} días`, 'te cuento') : faltan === 1 ? nose('Mañana', 'te cuento') : nose('Mídete', 'y te cuento');
  }
  const hace = haceCuanto(pares);
  const si2 = (...dice: [string, string]): Respuesta => ({ dice, que: hace ? `hace ${hace}` : 'antes', sabe: true });
  const quedo = pares.map((p) => compara(p.id, p.antes!, p.ahora).queda);
  const [si, no] = [quedo.filter((q) => q === 'mejor').length, quedo.filter((q) => q === 'peor').length];
  if (!si) return no ? si2('Esta vez', 'no') : si2('Igual que', hace ? `hace ${hace}` : 'antes');
  if (pares.length === 1) return si2('Sí, en', SOLA[pares[0].id]);
  if (si === pares.length) return si2('Sí, en', `las ${N[si]}`);
  return si > no ? si2(`Sí, en ${N[si]}`, `de ${N[pares.length]}`) : si2(`En ${N[si]} sí,`, `en ${N[no]} no`);
}
