/** Lo que guarda la Cocina: el menú, las recetas que escribe la persona y lo que hay en su casa. */

/** Un plato puesto en un día. */
export interface EnMenu {
  receta: string;
  /** Para cuántos */
  personas: number;
  /** 'cocinado': ya se hizo; 'anotado': y además quedó en el diario */
  hecho: '' | 'cocinado' | 'anotado';
  /** Ya se dejó listo lo de la noche antes: los fríjoles en agua */
  listo?: true;
  /** Lo que ya se le pidió a Mercado para este plato: cuánto de cada cosa (compras.ts) */
  pedido: Record<string, number>;
}

/** Algo que lleva una receta propia, como lo escribió la persona: «2 tazas de garbanzos». */
export interface Renglon {
  id: string;
  texto: string;
}

export interface PasoMio {
  texto: string;
  /** 0: no hay que esperar */
  minutos: number;
  /** Lo que se echa en este paso, por id */
  echa: string[];
}

export interface RecetaMia {
  id: string;
  nombre: string;
  /** Para cuántos está escrita */
  personas: number;
  /** Se hace en sartén, y no en olla */
  sarten: boolean;
  /** Las calorías de un plato, si la persona las sabe */
  kcal: number | null;
  lleva: Renglon[];
  pasos: PasoMio[];
}

export interface DatosCocina {
  /** Los platos de cada día: { '2026-12-26': […] } */
  menu: Record<string, EnMenu[]>;
  recetas: RecetaMia[];
  /** Lo que ya hay en la casa, y el día en que se marcó */
  casa: Record<string, string>;
  /** Lo que se compró en Mercado y ya se acabó: de cada cosa, la última compra que ya no cuenta (despensa.ts) */
  acabado: Record<string, string>;
  /** Ya se preguntó qué hay siempre en la casa */
  basico: boolean;
  /** Para cuántos se cocina casi siempre */
  personas: number;
}

export const LARGO = { nombre: 50, renglon: 80, paso: 300 };
export const TOPE = { personas: 10, renglones: 40, pasos: 30, minutos: 600, kcal: 5000 };
