/** Dónde quedó la cometa en el cielo. */
export interface Punto {
  /** 0 es calma y 1, agitación */
  viento: number;
  /** 0 es mal y 1, bien */
  altura: number;
}

/** Lo que trae un clima, con un toque. */
export const QUE = { trabajo: 'Trabajo', familia: 'Familia', plata: 'Plata', descanso: 'Descanso', salud: 'Salud', amistades: 'Amistades' } as const;
export type Que = keyof typeof QUE;
export const QUE_IDS = Object.keys(QUE) as Que[];

export interface Marca extends Punto {
  id: string;
  fecha: string;
  /** 'HH:MM'. '' si se marcó otro día, de memoria */
  hora: string;
  que: Que[];
  texto: string;
  /** Se escribió en un buen momento, pero ya no se quiere ver en el paraguas */
  fuera?: true;
}

/** Algo que hace bien, guardado directamente en el paraguas. */
export interface Cosa {
  id: string;
  fecha: string;
  texto: string;
}

export interface DatosAnimo {
  version: 1;
  /** Por día y por hora */
  marcas: Marca[];
  cosas: Cosa[];
  /** En Inicio la cortina está cerrada: no se ve cómo está el cielo */
  cortina: boolean;
}

export const LARGO = { texto: 280 };
