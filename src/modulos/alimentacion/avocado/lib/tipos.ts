export type Sexo = 'hombre' | 'mujer';
export type Actividad = 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
export type Objetivo = 'bajar' | 'mantener' | 'subir';
/** Qué tan rápido subir de peso */
export type Ritmo = 'despacio' | 'rapido';
export type Tema = 'sistema' | 'claro' | 'oscuro';

export interface Perfil {
  nombre: string;
  sexo: Sexo;
  /** Fecha de nacimiento en formato AAAA-MM-DD */
  nacimiento: string;
  alturaCm: number;
  pesoKg: number;
  actividad: Actividad;
  objetivo: Objetivo;
  /** Ritmo para subir de peso (solo cuenta si el objetivo es subir). Sin dato: despacio. */
  ritmo?: Ritmo;
  /** Si la persona fija su meta a mano, se usa en vez del cálculo */
  metaManualKcal?: number;
  /** Meta de agua puesta a mano, en ml (si no, sale del peso) */
  metaAguaMl?: number;
}

export interface Meta {
  tmb: number;
  gasto: number;
  /** La meta que sale de la fórmula (aunque haya una meta a mano) */
  calculadaKcal: number;
  /** true si se subió la meta al mínimo de seguridad */
  minimoAplicado: boolean;
  /** true si la persona puso la meta a mano */
  manual: boolean;
  kcal: number;
  proteinasG: number;
  grasasG: number;
  carbohidratosG: number;
}

export interface Porcion {
  nombre: string;
  gramos: number;
}

/** Valores nutricionales por 100 g. */
export interface Alimento {
  id: string;
  nombre: string;
  /** Grupo en «Agregar alimento». Los propios sin categoría quedan en «Creados por ti» */
  categoria: string;
  kcal: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
  porciones: Porcion[];
  /** true si lo creó la persona */
  propio?: boolean;
}

export type Comida = 'desayuno' | 'almuerzo' | 'cena' | 'snacks';

export interface Nutrientes {
  kcal: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
}

/** Un alimento anotado en el diario. Guarda una copia de los valores para que el historial no cambie. */
export interface Registro extends Nutrientes {
  id: string;
  /** AAAA-MM-DD */
  fecha: string;
  comida: Comida;
  alimentoId: string;
  nombre: string;
  /** Nombre de la porción, o "g" si se anotó en gramos */
  porcion: string;
  cantidad: number;
  gramos: number;
}

/** Peso anotado cada día, en kg: { "2026-12-22": 78.5 }. */
export type Pesos = Record<string, number>;

/** Un suplemento de la lista de Hoy (creatina, vitaminas…). */
export interface Suplemento {
  id: string;
  nombre: string;
  /** Cuánto se toma, si se quiere anotar: "5 g", "1 cápsula" */
  cantidad?: string;
}

/** Suplementos tomados cada día: { "2026-12-22": ["id de la creatina"] }. Los días sin nada no aparecen. */
export type Tomas = Record<string, string[]>;
