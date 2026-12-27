import type { ColorFlor, Forma } from '../dibujos/Flor';

/** A qué hora del día va. 'dia' es a cualquier hora. */
export type Rato = 'manana' | 'dia' | 'noche';

/** Lo que se marca solo con lo que se anota en otro módulo. '' si solo se marca a mano. El agua y el ejercicio se marcan en cualquiera de los dos */
export type Solo = '' | 'agua' | 'ejercicio' | 'gastos';
export const SOLOS: readonly Solo[] = ['', 'agua', 'ejercicio', 'gastos'];

/** Cada cuánto toca, desde un día. Al cambiarlo se agrega otro: lo que ya pasó se sigue midiendo como era entonces. */
export interface Plan {
  desde: string;
  /** 0 es lunes y 6, domingo. Vacío: unas veces por semana, el día que sea */
  dias: number[];
  /** Cuántas veces por semana. 0 si tiene sus días */
  veces: number;
  /** Cuántas veces en el día, o cuántos vasos. Casi siempre, una */
  meta: number;
  pausa?: true;
}

export interface Habito {
  id: string;
  nombre: string;
  rato: Rato;
  forma: Forma;
  color: ColorFlor;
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

export interface DatosHabitos {
  version: 1;
  /** En el orden en que se sembraron */
  habitos: Habito[];
}

export const LARGO = { nombre: 60 };
/** Hasta cuántas veces en un día se pueden contar */
export const MAX_META = 30;
export const TODOS_LOS_DIAS = [0, 1, 2, 3, 4, 5, 6];
