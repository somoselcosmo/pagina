import type { IdModulo } from '../catalogo';

/** Cada cuánto vuelve algo. 'dos' es cada dos semanas. */
export const REPITE_IDS = ['dia', 'semana', 'dos', 'mes', 'ano'] as const;
export type Repite = (typeof REPITE_IDS)[number];

/** Algo escrito a lápiz en el almanaque. */
export interface Nota {
  id: string;
  que: string;
  /** El día para el que se escribió o, si se repite, la primera vez */
  fecha: string;
  /** 'HH:MM'. '' si es a cualquier hora */
  hora: string;
  repite: '' | Repite;
  /** Si es cada semana, qué días: 0 es lunes. Si no, vacío */
  dias: number[];
  /** Las hojas donde se tachó. Si no se repite es una sola, y puede no ser la de su fecha: lo que no se tacha va pasando */
  hechas: string[];
  /** Si se repite: las veces que no salen, porque se quitaron o se pasaron a otro día */
  menos: string[];
  /** Si se repite: el último día. '' si sigue */
  hasta: string;
}

/** Quién pone su sello. El que no está aquí, sí; menos Ánimo, que solo lo pone si la persona lo prende. */
export type Sellos = Partial<Record<IdModulo, boolean>>;

export interface DatosAlmanaque {
  version: 1;
  notas: Nota[];
  /** La primera hoja que sigue pegada: las de antes ya se arrancaron. '' si todavía no se ha abierto */
  pegada: string;
  sellos: Sellos;
}

export const LARGO = { que: 120 };

/** Quién puso algo en la hoja: la persona a lápiz, o un módulo con su sello. */
export type De = 'yo' | IdModulo;

/** Algo que sale en una hoja. */
export interface Cosa {
  /** No se repite dentro de la hoja */
  id: string;
  de: De;
  que: string;
  hora: string;
  hecha: boolean;
  /** El día en que tocaba, si no es el de esta hoja. '' si es de esta */
  viene: string;
  /** No es de ningún día: sale en la hoja del día hasta que se haga */
  sinDia?: true;
  /** Si es de la persona */
  nota?: Nota;
  /** Lo que el módulo dice de más: «12 cosas» */
  dato?: string;
  /** En qué vista de su módulo está, si no es en la entrada */
  en?: string;
  /** Lo que vale */
  cuanto?: number;
  /** Es plata que entra */
  entra?: boolean;
}
