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

// ---------- Lo del médico ----------

/** Una cita. Los otros módulos solo saben que ese día hay una, y a qué hora (comparte.ts). */
export interface Cita {
  id: string;
  /** Con quién: «Odontología» */
  que: string;
  fecha: string;
  /** '15:00', o '' si no se sabe */
  hora: string;
  donde: string;
  /** Lo que quiere preguntar ese día */
  preguntas: string[];
  /** El gasto que se anotó con ella en otro módulo (conFinanzas.ts) */
  gasto?: string;
}

/** Algo que toma todos los días. */
export interface Remedio {
  id: string;
  nombre: string;
  /** Como le dijeron que lo tomara: «Una en ayunas» */
  dice: string;
  /** Cuántas al día */
  alDia: number;
  /** Cuántas le quedan, o null si no las cuenta: unas gotas, un jarabe */
  quedan: number | null;
  /** Las que traía la última que compró */
  trae: number;
  /** El último día en que tomó, y cuántas ese día */
  fecha: string;
  veces: number;
  /** El día en que la puso en la lista de mercado, o '' */
  pedido: string;
}

/** Algo que sintió, para contarlo en la próxima cita. */
export interface Sentido {
  id: string;
  fecha: string;
  que: string;
}

export const SANGRES = ['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'] as const;
/** Lo que hay que saber en una emergencia. Lo que no se llenó va en ''. */
export interface Emergencia {
  sangre: (typeof SANGRES)[number] | '';
  alergias: string;
  eps: string;
  /** A quién, y su teléfono */
  avisar: string;
  telefono: string;
}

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
  /** De la más vieja a la más nueva */
  citas: Cita[];
  /** En el orden en que se agregaron */
  remedios: Remedio[];
  /** De lo más viejo a lo más nuevo */
  senti: Sentido[];
  emergencia: Emergencia;
}

/** Los minutos de la semana: es lo mínimo que recomienda la OMS para adultos, si el ejercicio es medio (notas/28-salud.md). */
export const META = 150;
export const SIN_EMERGENCIA: Emergencia = { sangre: '', alergias: '', eps: '', avisar: '', telefono: '' };
export const NADA: DatosSalud = { version: 1, movs: [], tomas: [], meta: META, marcha: null, vacias: {}, citas: [], remedios: [], senti: [], emergencia: SIN_EMERGENCIA };

/** Hasta dónde llega cada número: caben todos los que se pueden poner en la pantalla. */
export const TOPE = {
  min: [0, 1440],
  meta: [10, 2000],
  pulso: [25, 250],
  silla: [1, 200],
  plancha: [1, 3600],
  cintura: [30, 250],
  alDia: [1, 24],
  quedan: [0, 999],
  trae: [1, 999],
} as const satisfies Record<'min' | 'meta' | 'alDia' | 'quedan' | 'trae' | Id, readonly [number, number]>;
/** Hasta dónde llega cada texto. */
export const LARGO = { que: 60, donde: 60, pregunta: 160, nombre: 60, dice: 80, senti: 200, alergias: 160, eps: 60, avisar: 60, telefono: 25 };
