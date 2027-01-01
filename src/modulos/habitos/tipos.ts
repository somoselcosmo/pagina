import type { ColorFlor, Forma } from '../dibujos/Flor';
import type { Pide } from '../dormir';
import type { Cual } from './iconos';

/** A qué hora del día va. 'dia' es a cualquier hora. */
export type Rato = 'manana' | 'dia' | 'noche';

/** Lo que se marca solo con lo que se anota en otro módulo. '' si solo se marca a mano. El agua, el ejercicio y las noches se anotan en cualquiera de los dos */
export type Solo = '' | 'agua' | 'ejercicio' | 'gastos' | 'sueno';
export const SOLOS: readonly Solo[] = ['', 'agua', 'ejercicio', 'gastos', 'sueno'];

/** Cada cuánto toca, desde un día. Al cambiarlo se agrega otro: lo que ya pasó se sigue midiendo como era entonces. */
export interface Plan {
  desde: string;
  /** 0 es lunes y 6, domingo. Vacío: unas veces por semana, el día que sea */
  dias: number[];
  /** Cuántas veces por semana. 0 si tiene sus días */
  veces: number;
  /** Cuántas veces en el día, o cuántos vasos. Casi siempre, una */
  meta: number;
  /** El de dormir: lo que tiene que pasar en una noche para que cuente. Sin esto, esos días no se miran en Salud */
  pide?: Pide;
  pausa?: true;
}

export interface Habito {
  id: string;
  nombre: string;
  rato: Rato;
  forma: Forma;
  color: ColorFlor;
  /** El dibujo que se escogió. Sin él, sale del nombre */
  icono?: Cual;
  solo: Solo;
  /** Del más viejo al de ahora. Siempre hay por lo menos uno */
  planes: Plan[];
  /** El día en que se quitó. '' si sigue en la matera */
  hasta: string;
  /** Lo que se marcó a mano, día por día */
  hechos: Record<string, number>;
  /** Lo que se vio en el otro módulo, día por día: si ese módulo se quita, lo que ya se cumplió no se pierde. Del ejercicio, 1 si lo anotó este hábito y 2 si se anotó allá */
  vistos: Record<string, number>;
}

/** Algo que se quiere dejar: un hueco por donde se riega lo bueno. En la matera es una grieta. */
export interface Hueco {
  id: string;
  /** Como se dice: «Café después de las 2», sin «dejar» */
  nombre: string;
  desde: string;
  /** Los días en que se cayó, en orden. Un día que no está es un día sin caer */
  caidas: string[];
  /** Con qué se tapa: uno de los hábitos sembrados, u otra cosa. null si no se ha escogido */
  tapa: { habito: string } | { texto: string } | null;
  /** Cuál de las grietas de la matera es la suya, de 0 a 3 */
  lugar: number;
  /** El día en que pasó a lo que ya se dejó. '' si todavía se está dejando */
  dejado: string;
}

export interface DatosHabitos {
  /** 2 si hay algo que se esté dejando: una app de antes de eso no lo conoce, y al marcar un hábito lo borraría */
  version: 1 | 2;
  /** En el orden en que se sembraron */
  habitos: Habito[];
  /** En el orden en que se empezaron a dejar */
  huecos: Hueco[];
}

export const LARGO = { nombre: 60 };
/** Hasta cuántas veces en un día se pueden contar */
export const MAX_META = 30;
export const TODOS_LOS_DIAS = [0, 1, 2, 3, 4, 5, 6];
