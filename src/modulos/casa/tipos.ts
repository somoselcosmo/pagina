/** Lo que hay en la casa de muñecas. «otros» es la caja de herramientas del zarzo: ahí va lo que no está dibujado. */
export const COSA_IDS = ['tanque', 'canales', 'otros', 'colchon', 'ventilador', 'calentador', 'sofa', 'gato', 'nevera', 'estufa', 'filtro', 'lavadora', 'gas', 'extintor'] as const;
export type IdCosa = (typeof COSA_IDS)[number];

/** Los imanes de la nevera: cada teléfono es de un oficio. */
export const OFICIO_IDS = ['plomero', 'electricista', 'cerrajero', 'aseo', 'tecnico', 'maestro', 'drogueria', 'veterinaria', 'otro'] as const;
export type IdOficio = (typeof OFICIO_IDS)[number];

/** Una vez que se hizo. */
export interface Vez {
  id: string;
  fecha: string;
  /** Más o menos: al agregarla se dijo «hace unos 3 meses» */
  aprox?: true;
  /** 'yo', el id de un teléfono de la nevera, o '' si no se dijo */
  quien: string;
  /** Cómo se llamaba, si ya no está en la nevera */
  era?: string;
  /** 0: no costó, o no se dijo */
  costo: number;
  /** El gasto que se anotó en Finanzas */
  gasto?: string;
}

/** Algo que le toca a la casa cada tanto. */
export interface Tarea {
  id: string;
  cosa: IdCosa;
  nombre: string;
  /** Cada cuántos meses */
  cada: number;
  /** El día que se agregó. Si no se sabe cuándo fue la última vez, de aquí sale la primera fecha */
  desde: string;
  /** De la más vieja a la más nueva */
  veces: Vez[];
}

export interface Contacto {
  id: string;
  oficio: IdOficio;
  nombre: string;
  /** Como se escribió. '' si solo se sabe el nombre */
  telefono: string;
}

export interface Garantia {
  id: string;
  nombre: string;
  /** El día que se compró */
  compra: string;
  /** Hasta qué día va */
  hasta: string;
  /** Dónde está la factura */
  nota: string;
}

export interface DatosCasa {
  version: 1;
  tareas: Tarea[];
  contactos: Contacto[];
  garantias: Garantia[];
}

export const LARGO = { nombre: 50, telefono: 24, nota: 80 };
/** Diez años. */
export const CADA_MAXIMO = 120;
