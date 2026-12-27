import type { Ejercicio } from '../asuntos';

/** Lo que se hace para moverse, en el orden en que sale. Este nombre queda en los datos: después no se cambia. */
export const QUES = ['caminar', 'correr', 'bici', 'bailar', 'futbol', 'gimnasio', 'casa', 'nadar', 'otro'] as const satisfies readonly Ejercicio[];
export type Que = Ejercicio;

/** Qué tan duro fue, según si se podía hablar. */
export const COMOS = ['suave', 'medio', 'fuerte'] as const;
export type Como = (typeof COMOS)[number];

/** Una vez que la persona se movió. */
export interface Mov {
  id: string;
  fecha: string;
  que: Que;
  /** Minutos. 0: lo marcó un hábito, y no se sabe cuánto fue */
  min: number;
  como: Como;
  /** Está como lo dejó el hábito que lo marcó (recibe.ts). Al cambiarlo en Salud ya no es de él */
  deHabito?: true;
}

/** Las cuatro medidas. */
export const IDS = ['pulso', 'silla', 'plancha', 'cintura'] as const;
export type Id = (typeof IDS)[number];
/** Lo que se midió un día. Hay una sola por día, y su id es la fecha. */
export type Toma = { id: string; fecha: string } & Partial<Record<Id, number>>;

/** El cronómetro. Va con la hora del reloj: así sigue contando con la pantalla apagada o la app cerrada. */
export interface Marcha {
  que: Que;
  /** Cuándo empezó, en milisegundos */
  empezo: number;
  /** Cuándo arrancó la última vez, después de la última pausa */
  desde: number;
  /** Lo que llevaba en la última pausa, en milisegundos */
  lleva: number;
  corre: boolean;
}

/** Una semana sin nada anotado: no se movió, o no lo anotó. Solo la persona sabe cuál. */
export type Vacia = 'quieto' | 'olvido';

export interface DatosSalud {
  version: 1;
  /** Del más viejo al más nuevo */
  movs: Mov[];
  /** De la más vieja a la más nueva */
  tomas: Toma[];
  /** Los minutos que quiere moverse en la semana */
  meta: number;
  marcha: Marcha | null;
  /** Las semanas vacías por las que ya se preguntó, por su lunes */
  vacias: Record<string, Vacia>;
}

/** Los minutos de la semana: es lo mínimo que recomienda la OMS para adultos, si el ejercicio es medio (notas/28-salud.md). */
export const META = 150;
export const NADA: DatosSalud = { version: 1, movs: [], tomas: [], meta: META, marcha: null, vacias: {} };

/** Hasta dónde llega cada número: caben todos los que se pueden poner en la pantalla. */
export const TOPE = {
  min: [0, 1440],
  meta: [10, 2000],
  pulso: [25, 250],
  silla: [1, 200],
  plancha: [1, 3600],
  cintura: [30, 250],
} as const satisfies Record<'min' | 'meta' | Id, readonly [number, number]>;
