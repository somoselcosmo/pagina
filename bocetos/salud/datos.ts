/* Datos inventados. La persona del boceto no existe. */
import { diasEntre, MESES, sumarDias } from '../../src/base/fechas';
import { DIAS, diaSemana } from '../../src/modulos/almanaque/calendario';
import type { Clima } from '../../src/modulos/dibujos/Cometa';

export const HOY = '2026-12-26';

export const QUE = {
  caminar: 'Caminar',
  futbol: 'Fútbol',
  gimnasio: 'Gimnasio',
  bailar: 'Bailar',
  trotar: 'Trotar',
  bici: 'Bici',
  nadar: 'Nadar',
  yoga: 'Yoga',
  otra: 'Otra cosa',
} as const;
export type Que = keyof typeof QUE;
export const COMO = { suave: 'Suave', ganas: 'Con ganas', aire: 'Sin aire' } as const;
export type Como = keyof typeof COMO;
export interface Mov {
  id: string;
  fecha: string;
  que: Que;
  min: number;
  como: Como;
}

/** Un día, con lo que se sabe de él. `min` es 0 si dijo que descansó, y null si no anotó nada: no es lo mismo. */
export interface Dia {
  fecha: string;
  min: number | null;
  /** Horas que durmió la noche antes de ese día */
  dormi?: number;
  /** Qué parte de su meta de comida se comió */
  come?: number;
  clima?: Clima;
}

const LUNES = '2026-11-30';
/** Cuatro semanas, de lunes a domingo. */
export const FECHAS = Array.from({ length: 28 }, (_, i) => sumarDias(LUNES, i));

const cual = (i: number, que: Que, min: number, como: Como): Mov => ({ id: `m${i}`, fecha: FECHAS[i], que, min, como });
export const MOVS: Mov[] = [
  cual(0, 'gimnasio', 40, 'ganas'),
  cual(5, 'futbol', 45, 'aire'),
  cual(8, 'caminar', 35, 'suave'),
  cual(12, 'futbol', 70, 'aire'),
  cual(16, 'gimnasio', 40, 'ganas'),
  cual(21, 'caminar', 35, 'suave'),
  cual(24, 'bailar', 60, 'ganas'),
];
export const DESCANSOS = [1, 2, 4, 6, 7, 10, 11, 13, 14, 17, 19, 20, 22, 25].map((i) => FECHAS[i]);

const _ = undefined;
const enFechas = <T,>(l: (T | undefined)[]): Record<string, T> => Object.fromEntries(l.flatMap((x, i) => (x === _ ? [] : [[FECHAS[i], x]])));
export const SUENO = enFechas([6.5, 7.5, 6, 6.5, 6, 6, 7.5, 6, 6, 7, 6.5, _, 5.5, 7.5, 6, 6.5, 6, 7.5, 6, _, 6.5, 6, 7, 6.5, 6, 5]);
export const COME = enFechas([0.95, 1, 0.92, 1.12, 0.97, 1.2, _, 0.98, 1.15, 0.94, 0.99, 1, 1.22, 0.9, 0.96, 0.93, 1, 0.98, 1.1, 1.18, 0.95, 0.96, 1, 0.92, 1.3, _, 0.35]);
export const CLIMA = enFechas<Clima>([
  'despejado', 'nublado', 'neblina', 'nublado', 'ventarron', 'sol', 'despejado',
  'nublado', 'sol', 'nublado', 'lluvia', 'nublado', 'sol', 'despejado',
  'neblina', 'nublado', 'sol', 'nublado', 'tormenta', 'despejado', 'nublado',
  'sol', 'nublado', 'neblina', 'sol', 'despejado',
]);

// ---------- Decirlo en palabras ----------

export { DIAS, diaSemana, diasEntre, sumarDias };
export const letra = (f: string) => 'LMMJVSD'[diaSemana(f)];
export const elDia = (f: string) => (f === HOY ? 'hoy' : f === sumarDias(HOY, -1) ? 'ayer' : `el ${DIAS[diaSemana(f)]}`);
export const elDe = (f: string) => `${Number(f.slice(8))} de ${MESES[Number(f.slice(5, 7)) - 1]}`;
export const conFecha = (f: string) => `${DIAS[diaSemana(f)]} ${Number(f.slice(8))}`;
export const delAl = (de: string, a: string) =>
  `${Number(de.slice(8))}${de.slice(0, 7) === a.slice(0, 7) ? '' : ` de ${MESES[Number(de.slice(5, 7)) - 1]}`} al ${Number(a.slice(8))} de ${MESES[Number(a.slice(5, 7)) - 1]}`;
/** 6,17 horas son «6 h 10». De a cinco minutos: nadie sabe cuánto durmió con más detalle. */
export function horas(h: number) {
  const t = Math.round(h * 12) * 5;
  return `${Math.floor(t / 60)} h${t % 60 ? ` ${String(t % 60).padStart(2, '0')}` : ''}`;
}
export const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / (l.length || 1);
export const minutosDe = (dias: readonly Dia[]) => dias.reduce((t, d) => t + (d.min ?? 0), 0);
export const movidos = (dias: readonly Dia[]) => dias.filter((d) => (d.min ?? 0) >= 20).length;

/** Las noches después de un día en que se movió, y las demás. No entran las que siguen a un día sin anotar. */
export function trasMoverse(dias: readonly Dia[]) {
  const con: number[] = [];
  const sin: number[] = [];
  dias.forEach((d, i) => {
    const antes = dias[i - 1]?.min;
    if (d.dormi && antes !== undefined && antes !== null) (antes ? con : sin).push(d.dormi);
  });
  return { con: media(con), sin: media(sin), noches: con.length + sin.length };
}

// ---------- Cuidarme ----------

export type Momento = 'manana' | 'noche';
export interface Remedio {
  id: string;
  nombre: string;
  /** Como la persona lo escribió */
  dice: string;
  momento: Momento;
  forma: 'capsula' | 'redonda';
  quedan: number;
  trae: number;
}
export const REMEDIOS: Remedio[] = [
  { id: 'o', nombre: 'Omeprazol 20 mg', dice: 'Una en ayunas', momento: 'manana', forma: 'capsula', quedan: 8, trae: 14 },
  { id: 'l', nombre: 'Loratadina 10 mg', dice: 'Una antes de dormir', momento: 'noche', forma: 'redonda', quedan: 3, trae: 10 },
];
/** Las que se tomó esta semana. La del miércoles en la noche se le pasó. */
export const TOMAS = FECHAS.slice(21, 27).flatMap((f, i) => (i === 5 ? [`${f} manana`] : i === 2 ? [`${f} manana`] : [`${f} manana`, `${f} noche`]));

export type Fuerza = 'poco' | 'molesta' | 'duele';
export const FUERZA: Record<Fuerza, string> = { poco: 'Se siente', molesta: 'Molesta', duele: 'Duele mucho' };
export type Lado = 'frente' | 'espalda';
export interface Dolor {
  id: string;
  /** Dónde quedó la curita. Lo que no es de un lugar, como una gripa, no lleva. */
  sitio?: { lado: Lado; x: number; y: number };
  que: string;
  fuerza: Fuerza;
  desde: string;
  hasta?: string;
}
export const DOLORES: Dolor[] = [{ id: 'd1', sitio: { lado: 'espalda', x: 91, y: 168 }, que: 'La espalda baja', fuerza: 'molesta', desde: '2026-12-22' }];
