import { diasDelMes, mesDe, sumarMeses } from '../../base/fechas';
import type { DatosHabitos, Habito, Plan, Rato } from './tipos';

/*
 * Las cuentas de Hábitos: qué toca cada día, cómo va la racha y cuánto se ha cumplido. Con diez años de datos son miles
 * de días por hábito: por eso los días se cuentan como números seguidos, y lo de cada hábito se guarda hasta que cambie.
 */

const DIA_MS = 86_400_000;
export const numeroDe = (iso: string): number => {
  const [a, m, d] = iso.split('-').map(Number);
  return Date.UTC(a, m - 1, d) / DIA_MS;
};
export const isoDeNumero = (n: number) => new Date(n * DIA_MS).toISOString().slice(0, 10);
/** 0 es lunes y 6, domingo. El día 0 fue un jueves. */
const cualDia = (n: number) => (((n + 3) % 7) + 7) % 7;
export const diaDeLaSemana = (iso: string) => cualDia(numeroDe(iso));

// ---------- Un hábito, un día ----------

/** El plan de ahora: el último. */
export const planActual = (h: Habito): Plan => h.planes.at(-1)!;
/** El que valía ese día. null si no estaba sembrado. */
export const planEn = (h: Habito, fecha: string): Plan | null => (h.hasta && fecha >= h.hasta ? null : (h.planes.findLast((p) => p.desde <= fecha) ?? null));
const metaEn = (h: Habito, fecha: string) => (h.planes.findLast((p) => p.desde <= fecha) ?? h.planes[0]).meta;

/** Cuántas veces lleva ese día: lo que se marcó, o lo que se vio en el otro módulo si es más. */
export const cuantoLleva = (h: Habito, fecha: string) => Math.max(h.hechos[fecha] ?? 0, h.vistos[fecha] ?? 0);
export const cumplido = (h: Habito, fecha: string) => cuantoLleva(h, fecha) >= metaEn(h, fecha);
/** Lo cumplió el otro módulo: a mano no se puede devolver. */
export const seMarcoSolo = (h: Habito, fecha: string) => h.solo !== '' && (h.vistos[fecha] ?? 0) >= metaEn(h, fecha);
/**
 * Lo cumplió el otro módulo, y con un toque aquí no se puede devolver. Sí se puede si es una sola cuenta con él (`juntos`):
 * se quita un vaso, o el ejercicio que este hábito anotó. Pero si se pide uno solo y van varios, quitar uno no cambia nada.
 */
export const noSeDevuelve = (h: Habito, fecha: string, juntos: boolean) => seMarcoSolo(h, fecha) && !(juntos && (metaEn(h, fecha) > 1 || cuantoLleva(h, fecha) === 1));
/** Lo mismo, si el toque borra el día completo: solo si van justo los que otro toque vuelve a poner. */
export const noSeDevuelveElDia = (h: Habito, fecha: string, juntos: boolean) => seMarcoSolo(h, fecha) && !(juntos && cuantoLleva(h, fecha) === metaEn(h, fecha));

export type Estado =
  | 'hecho'
  | 'falta'
  /** Unas veces por semana, y todavía hay días de sobra: hoy se puede, pero no se cuenta como pendiente */
  | 'puede'
  /** Ya completó las de la semana */
  | 'cumplida'
  /** Ese día no toca */
  | 'descansa'
  | 'pausa';

/** Cuántas lleva en la semana de ese día. */
export function enLaSemana(h: Habito, fecha: string): number {
  const n = numeroDe(fecha);
  const lunes = n - cualDia(n);
  let van = 0;
  for (let i = lunes; i < lunes + 7; i++) if (cumplido(h, isoDeNumero(i))) van++;
  return van;
}

/** Cómo va un hábito en un día. null si ese día no estaba en la matera. */
export function estadoEn(h: Habito, fecha: string, hoy: string): Estado | null {
  if (h.hasta && (fecha >= h.hasta || fecha === hoy)) return null;
  // Si se sembró con la fecha del celular adelantada, hoy sale de todas maneras.
  const p = planEn(h, fecha) ?? (fecha === hoy ? h.planes[0] : null);
  if (cumplido(h, fecha)) return 'hecho';
  if (!p) return null;
  if (p.pausa) return 'pausa';
  const dia = diaDeLaSemana(fecha);
  if (!p.veces) return p.dias.includes(dia) ? 'falta' : 'descansa';
  const faltan = p.veces - enLaSemana(h, fecha);
  if (faltan <= 0) return 'cumplida';
  // Quedan tantos días como veces: si hoy no, ya no se alcanza. La semana en que se sembró no obliga.
  const lunes = isoDeNumero(numeroDe(fecha) - dia);
  return fecha === hoy && p.desde <= lunes && faltan >= 7 - dia ? 'falta' : 'puede';
}

// ---------- Todo un día ----------

export interface DelDia {
  h: Habito;
  estado: Estado;
  lleva: number;
  meta: number;
}

export interface UnDia {
  /** Lo que ese día se hizo, falta o se puede hacer, en el orden en que se sembró */
  filas: DelDia[];
  /** Lo que ese día no toca, o está en pausa */
  descansan: DelDia[];
  hechos: number;
  /** Lo que toca sí o sí, más lo que se hizo */
  total: number;
}

export const RATOS: readonly { id: Rato; nombre: string; icono: 'amanecer' | 'sol' | 'luna' }[] = [
  { id: 'manana', nombre: 'Mañana', icono: 'amanecer' },
  { id: 'dia', nombre: 'Durante el día', icono: 'sol' },
  { id: 'noche', nombre: 'Noche', icono: 'luna' },
];

export function delDia(d: DatosHabitos, fecha: string, hoy: string): UnDia {
  const todas = d.habitos.flatMap((h): DelDia[] => {
    const estado = estadoEn(h, fecha, hoy);
    return estado ? [{ h, estado, lleva: cuantoLleva(h, fecha), meta: metaEn(h, fecha) }] : [];
  });
  const filas = todas.filter((x) => x.estado === 'hecho' || x.estado === 'falta' || x.estado === 'puede');
  const hechos = filas.filter((x) => x.estado === 'hecho').length;
  return { filas, descansan: todas.filter((x) => !filas.includes(x)), hechos, total: hechos + filas.filter((x) => x.estado === 'falta').length };
}

/** Ese día se hizo todo lo que tocaba. */
export const todoListo = (d: UnDia) => d.total > 0 && d.hechos === d.total;

/**
 * Los que salen en Inicio, si no caben todos: primero los que faltan. `antes` son los que ya se están viendo: uno cumplido le da su
 * puesto a uno que falta, y los demás no se mueven. Si faltan más de los que caben, el último puesto es para decir cuántos son.
 */
export function losQueSalen(filas: readonly DelDia[], caben: number, antes: readonly string[] = []): string[] {
  const ids = (l: readonly DelDia[]) => l.map((x) => x.h.id);
  const faltan = ids(filas.filter((x) => x.estado !== 'hecho'));
  const puestos = faltan.length > caben ? caben - 1 : caben;
  const siguen = antes.filter((id) => filas.some((x) => x.h.id === id));
  const afuera = faltan.filter((id) => !siguen.includes(id));
  const salen = siguen.map((id) => (faltan.includes(id) ? id : (afuera.shift() ?? id)));
  // Si sobra uno, se va el último de los cumplidos o, si no hay, el último.
  while (salen.length > puestos) salen.splice(salen.findLastIndex((id) => !faltan.includes(id)), 1);
  const nuevos = [...afuera, ...ids(filas).filter((id) => !faltan.includes(id) && !salen.includes(id))].slice(0, puestos - salen.length);
  // Al llegar van en el orden del día.
  return antes.length ? [...salen, ...nuevos] : ids(filas).filter((id) => nuevos.includes(id));
}

/** Lo que se dice en Inicio cuando lo demás ya está. '' si hoy no falta ninguno. Los que hoy ya no se pueden cumplir, como el de una noche corta, no se cobran. */
export function porMarcar(d: DatosHabitos, hoy: string, yaNo: ReadonlySet<string> = new Set()): string {
  const faltan = delDia(d, hoy, hoy).filas.filter((x) => x.estado === 'falta' && !yaNo.has(x.h.id)).length;
  return !faltan ? '' : faltan === 1 ? 'Solo te falta un hábito.' : 'Solo te faltan los hábitos.';
}

// ---------- La racha ----------

export interface Racha {
  van: number;
  /** En qué se cuenta: los que tienen sus días, en días; los que van por veces, en semanas */
  en: 'dias' | 'semanas';
  /** Lo último se falló, y la racha está esperando */
  espera: boolean;
  /** El último día que se falló en esta racha y no la dañó. '' si no hay */
  perdono: string;
  mejor: number;
  /** Cuándo se llegó a la mejor */
  mejorFue: string;
}

/** Lo que se hizo, por número de día. */
function hechosDe(h: Habito): Set<number> {
  const l = new Set<number>();
  for (const fecha of new Set([...Object.keys(h.hechos), ...Object.keys(h.vistos)])) if (cumplido(h, fecha)) l.add(numeroDe(fecha));
  return l;
}

/** Camina por la vida de un hábito y va contando. Un fallo se perdona; dos seguidos la devuelven a cero. */
function contarRacha(h: Habito, hoy: string): Racha {
  const hechos = hechosDe(h);
  const planes = h.planes.map((p) => ({ ...p, n: numeroDe(p.desde) }));
  const fin = Math.min(numeroDe(hoy), h.hasta ? numeroDe(h.hasta) - 1 : Infinity);
  const empieza = Math.min(planes[0].n, ...hechos);
  const en = planActual(h).veces ? 'semanas' : 'dias';
  const r: Racha = { van: 0, en, espera: false, perdono: '', mejor: 0, mejorFue: '' };
  let fallos = 0;
  let fallo = 0;
  const bien = (n: number) => {
    if (fallos === 1 && r.van) r.perdono = isoDeNumero(fallo);
    fallos = 0;
    r.van++;
    if (r.van > r.mejor) [r.mejor, r.mejorFue] = [r.van, isoDeNumero(n)];
  };
  const mal = (n: number) => {
    fallo = n;
    if (++fallos < 2) return;
    r.van = 0;
    r.perdono = '';
  };
  let cual = -1;
  const avanzar = (n: number) => {
    while (cual + 1 < planes.length && planes[cual + 1].n <= n) cual++;
    return planes[cual];
  };
  /** Cuántas van en la semana que termina ese día, y si valía el mismo plan desde el lunes. */
  const deLaSemana = (domingo: number) => {
    let van = 0;
    for (let i = domingo - 6; i <= domingo; i++) if (hechos.has(i)) van++;
    return van;
  };
  if (en === 'dias') {
    for (let n = empieza; n <= fin; n++) {
      const p = avanzar(n);
      if (hechos.has(n)) bien(n);
      else if (n < fin + (h.hasta ? 1 : 0) && p && !p.pausa) {
        if (!p.veces) p.dias.includes(cualDia(n)) && mal(n);
        else if (cualDia(n) === 6 && p.n <= n - 6 && deLaSemana(n) < p.veces) mal(n);
      }
    }
  } else {
    const pide = planActual(h).veces;
    for (let domingo = empieza - cualDia(empieza) + 6; domingo - 6 <= fin; domingo += 7) {
      const p = avanzar(Math.min(domingo, fin));
      const suyas = p?.veces || Math.min(pide, p?.dias.length ?? pide);
      if (deLaSemana(domingo) >= suyas) bien(Math.min(domingo, fin));
      else if (domingo < fin + (h.hasta ? 1 : 0) && p && !p.pausa && p.n <= domingo - 6) mal(domingo);
    }
  }
  r.espera = fallos === 1 && r.van > 0;
  return r;
}

/** Cada hábito es otro cuando cambia: mientras sea el mismo, sus cuentas sirven. */
function recordar<R>(contar: (h: Habito, cuando: string, hoy: string) => R) {
  const guardado = new WeakMap<Habito, Map<string, R>>();
  return (h: Habito, cuando: string, hoy: string): R => {
    let suyo = guardado.get(h);
    if (!suyo) guardado.set(h, (suyo = new Map()));
    const clave = `${cuando} ${hoy}`;
    if (!suyo.has(clave)) suyo.set(clave, contar(h, cuando, hoy));
    return suyo.get(clave)!;
  };
}

const lasRachas = recordar((h, _, hoy) => contarRacha(h, hoy));
export const rachaDe = (h: Habito, hoy: string) => lasRachas(h, '', hoy);

// ---------- Un mes ----------

export interface DelMes {
  hechos: number;
  /** Los que ya pasaron, más lo de hoy si se hizo */
  tocaban: number;
  /** Todos los del mes */
  total: number;
  /** En qué se cuentan */
  en: 'dias' | 'veces';
}

/**
 * Cuánto se cumplió un hábito en un mes ('AAAA-MM'). Los que van por veces se miden por semanas completas: cada una es del
 * mes en que cae su domingo.
 */
export const delMes = recordar((h, mes, hoy): DelMes => {
  const r: DelMes = { hechos: 0, tocaban: 0, total: 0, en: (h.planes.findLast((p) => mesDe(p.desde) <= mes) ?? h.planes[0]).veces ? 'veces' : 'dias' };
  const primero = numeroDe(`${mes}-01`);
  const ultimo = primero + diasDelMes(mes) - 1;
  const ahora = numeroDe(hoy);
  for (let n = primero; n <= ultimo; n++) {
    const fecha = isoDeNumero(n);
    const p = planEn(h, fecha);
    const hecho = n <= ahora && cumplido(h, fecha) && !(h.hasta && fecha >= h.hasta);
    if (p?.veces) continue;
    const toca = !!p && !p.pausa && p.dias.includes(cualDia(n));
    if (hecho || toca) r.total++;
    if (hecho || (toca && n < ahora)) r.tocaban++;
    if (hecho) r.hechos++;
  }
  for (let domingo = primero + 6 - cualDia(primero); domingo <= ultimo; domingo += 7) {
    const p = planEn(h, isoDeNumero(domingo));
    if (!p?.veces) continue;
    let van = 0;
    for (let n = domingo - 6; n <= Math.min(domingo, ahora); n++) if (planEn(h, isoDeNumero(n))?.veces && cumplido(h, isoDeNumero(n))) van++;
    // Una semana a medias, porque ahí se sembró o se pausó, solo suma.
    const pide = !p.pausa && numeroDe(p.desde) <= domingo - 6 ? p.veces : Math.min(van, p.veces);
    const buenas = Math.min(van, pide);
    r.total += pide;
    r.tocaban += domingo < ahora ? pide : buenas;
    r.hechos += buenas;
  }
  return r;
});

/** Qué tan alta va su flor ese mes, de 0 a 1. */
export const crece = (h: Habito, mes: string, hoy: string) => {
  const { hechos, total } = delMes(h, mes, hoy);
  return total ? hechos / total : 0;
};

export interface UnMes {
  mes: string;
  habitos: Habito[];
  /** Cuánto se cumplió, de 0 a 1 */
  parte: number;
}

/** La matera de un mes. Lo que se quitó no sale en el mes en que se quitó, pero sí en los de antes. */
export function materaDelMes(d: DatosHabitos, mes: string, hoy: string): UnMes {
  const suyos = d.habitos.filter((h) => !h.hasta || mesDe(h.hasta) > mes).map((h) => ({ h, m: delMes(h, mes, hoy) })).filter(({ m }) => m.total > 0);
  const [hechos, tocaban] = (['hechos', 'tocaban'] as const).map((k) => suyos.reduce((t, { m }) => t + m[k], 0));
  return { mes, habitos: suyos.map(({ h }) => h), parte: tocaban ? hechos / tocaban : 0 };
}

/** Las materas de los meses que ya pasaron, la última primero. Un mes sin nada cumplido no deja matera. */
export function repisa(d: DatosHabitos, hoy: string): UnMes[] {
  const primero = d.habitos.map((h) => mesDe([h.planes[0].desde, ...Object.keys(h.hechos), ...Object.keys(h.vistos)].reduce((a, b) => (a < b ? a : b)))).sort()[0];
  const l: UnMes[] = [];
  for (let mes = sumarMeses(mesDe(hoy), -1); primero && mes >= primero; mes = sumarMeses(mes, -1)) {
    const m = materaDelMes(d, mes, hoy);
    if (m.parte > 0) l.push(m);
  }
  return l;
}
