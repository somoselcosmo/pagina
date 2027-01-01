import type { Ejercicio } from '../asuntos';
import { META as META_DE_SUENO, NOCHE } from '../dormir';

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
  /** Minutos. 0: no se sabe cuánto fue. Lo marcó un hábito, o dice otra cosa en `detalle` */
  min: number;
  como: Como;
  /** Como lo llama la persona, si no es uno de los de arriba: «Pilates» */
  nombre?: string;
  /** Lo que no son minutos: «3 series de 12 · 20 kg» */
  detalle?: string;
  /** Está como lo dejó el hábito que lo marcó (recibe.ts). Al cambiarlo en Salud ya no es de él */
  deHabito?: true;
}

/** Las tres medidas que dicen si está en mejor forma. */
export const IDS = ['pulso', 'silla', 'plancha'] as const;
export type Id = (typeof IDS)[number];
/** Lo que se midió un día. Hay una sola por día, y su id es la fecha. */
export type Toma = { id: string; fecha: string } & Partial<Record<Id, number>>;

// ---------- El sueño ----------

/** Cómo amaneció. */
export const AMANECIO = ['descansado', 'normal', 'cansado'] as const;
export type Amanecio = (typeof AMANECIO)[number];
/** Una noche. Hay una sola por día, y su id es la fecha: la del día en que se despertó. Las horas van en minutos desde la medianoche de ese día: antes de las 12 son negativas. */
export interface Noche {
  id: string;
  fecha: string;
  dormi: number;
  desperto: number;
  amanecio?: Amanecio;
}
export { NOCHE };
/** Cuánto quiere dormir, y a qué hora se levanta casi siempre. En minutos. */
export interface MetaDeSueno {
  meta: number;
  levanta: number;
}
/** Siete horas es lo mínimo para un adulto (notas/40-el-sueno.md). */
export const SUENO: MetaDeSueno = { meta: 420, levanta: 360 };

// ---------- El cuerpo, con el metro ----------

/** Este nombre queda en los datos: después no se cambia. */
export const ZONAS = ['cuello', 'pecho', 'brazo', 'antebrazo', 'cintura', 'cadera', 'muslo', 'pantorrilla'] as const;
export type Zona = (typeof ZONAS)[number];
/** Los centímetros de cada zona que se midió un día. Su id es la fecha. */
export type Medido = { id: string; fecha: string } & Partial<Record<Zona, number>>;
/** Qué quiere con su peso. */
export const QUIERES = ['subir', 'mantener', 'bajar'] as const;
export type Quiere = (typeof QUIERES)[number];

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
  /** El gasto que se anotó con ella en otro módulo (conOtros.ts) */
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
  /** La 2 trae el sueño y las zonas del cuerpo, y la 3, ejercicios con su nombre y sus series. Mientras no haya nada de eso es la 1, y la abre también una versión anterior de la app */
  version: 1 | 2 | 3;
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
  /** De la más vieja a la más nueva */
  noches: Noche[];
  sueno: MetaDeSueno;
  /** Cuándo tocó «Me voy a dormir», en milisegundos. 0 si está despierto */
  acostado: number;
  /** De lo más viejo a lo más nuevo */
  cuerpo: Medido[];
  /** Las zonas que sigue. Vacía: las que van con lo que quiere */
  zonas: Zona[];
  /** Lo que contestó aquí, si ningún otro módulo lo sabe */
  quiere: Quiere | '';
}

/** Los minutos de la semana: es lo mínimo que recomienda la OMS para adultos, si el ejercicio es medio (notas/28-salud.md). */
export const META = 150;
export const SIN_EMERGENCIA: Emergencia = { sangre: '', alergias: '', eps: '', avisar: '', telefono: '' };
export const NADA: DatosSalud = { version: 1, movs: [], tomas: [], meta: META, marcha: null, vacias: {}, citas: [], remedios: [], senti: [], emergencia: SIN_EMERGENCIA, noches: [], sueno: SUENO, acostado: 0, cuerpo: [], zonas: [], quiere: '' };

/** Hasta dónde llega cada número: caben todos los que se pueden poner en la pantalla. */
export const TOPE = {
  min: [0, 1440],
  meta: [10, 2000],
  pulso: [25, 250],
  silla: [1, 200],
  plancha: [1, 3600],
  sueno: META_DE_SUENO,
  zona: [10, 250],
  alDia: [1, 24],
  quedan: [0, 999],
  trae: [1, 999],
} as const satisfies Record<'min' | 'meta' | 'sueno' | 'zona' | 'alDia' | 'quedan' | 'trae' | Id, readonly [number, number]>;
/** Hasta dónde llega cada texto. */
export const LARGO = { ejercicio: 40, detalle: 60, que: 60, donde: 60, pregunta: 160, nombre: 60, dice: 80, senti: 200, alergias: 160, eps: 60, avisar: 60, telefono: 25 };
