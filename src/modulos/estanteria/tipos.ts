/** Lo que cabe en la estantería. «otra» es un paseo, una obra de teatro, un museo… */
export const CLASE_IDS = ['libro', 'pelicula', 'serie', 'disco', 'juego', 'otra'] as const;
export type IdClase = (typeof CLASE_IDS)[number];

/** Las telas de encuadernar. Sus colores están en estilos/cosas.css. */
export const TELA_IDS = ['rojo', 'azul', 'mostaza', 'verde', 'crema', 'morado', 'rosado', 'turquesa', 'negro', 'naranja'] as const;
export type IdTela = (typeof TELA_IDS)[number];

/** Con qué letra va el título */
export const LETRA_IDS = ['cuento', 'mano', 'recta'] as const;
export type IdLetra = (typeof LETRA_IDS)[number];

/** Lo que hay dibujado en la tapa (motivos.tsx) */
export const MOTIVO_IDS = ['mariposas', 'selva', 'sol', 'luna', 'monte', 'olas', 'ojo', 'casa', 'tunel', 'corazon', 'rayuela', 'estrella', 'gallina'] as const;
export type IdMotivo = (typeof MOTIVO_IDS)[number];

export const PARECIO_IDS = ['encanto', 'gusto', 'asi', 'no'] as const;
export type IdParecio = (typeof PARECIO_IDS)[number];

/** Dónde está: voy en ella, espera en la pila, la dejé en la caja o ya está en su repisa. */
export const LUGAR_IDS = ['voy', 'pila', 'caja', 'repisa'] as const;
export type IdLugar = (typeof LUGAR_IDS)[number];

export interface Tapa {
  tela: IdTela;
  letra: IdLetra;
  motivo: IdMotivo;
}

/** Una vez que se acabó. */
export interface Final {
  id: string;
  /** '2026-08-02', '2024' si solo se sabe el año, o '' si no se sabe */
  fecha: string;
  /** '' si no se dijo */
  parecio: IdParecio | '';
  /** La frase que dejó */
  dejo: string;
}

export interface Cosa {
  id: string;
  clase: IdClase;
  titulo: string;
  /** Quién la escribió, la dirigió o la canta; o dónde se ve */
  de: string;
  /** Páginas, minutos, capítulos u horas (clases.ts) */
  largo: number;
  /** No se dijo cuánto tiene: es lo que suele tener una así */
  aprox?: true;
  /** De una serie: cuántos capítulos tiene cada temporada. Suman `largo` */
  temporadas?: number[];
  tapa: Tapa;
  en: IdLugar;
  /** Hasta dónde va la cinta */
  va: number;
  /** El día que se empezó, y dónde iba la cinta: de ahí sale el paso. '' si no se ha empezado */
  desde: string;
  desdeVa: number;
  /** El último día que se movió la cinta. '' si no se ha empezado */
  movida: string;
  /** Quién la recomendó */
  reco: string;
  /** Me la prestaron. `para` es el día de devolverla, o '' */
  ajeno?: { de: string; para: string };
  /** Era prestada, y ya se devolvió */
  devuelto?: { de: string; fecha: string };
  /** La presté. `desde` es '' si no se sabe */
  prestado?: { a: string; desde: string };
  /** De la más vieja a la más nueva */
  finales: Final[];
}

export interface DatosEstanteria {
  version: 1;
  /** Lo último que se puso o se empezó va de primero */
  cosas: Cosa[];
}

export const TOPE = { titulo: 80, de: 50, persona: 24, dejo: 120, largo: 9999, temporadas: 40 };
