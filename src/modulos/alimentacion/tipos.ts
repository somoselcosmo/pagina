/** Los datos del módulo de Alimentación: los mismos que ya llevaba Avocado, menos el nombre, que va en los ajustes de la app. */

export type Sexo = 'hombre' | 'mujer';
export type Actividad = 'sedentario' | 'ligero' | 'moderado' | 'activo' | 'muy_activo';
export type Objetivo = 'bajar' | 'mantener' | 'subir';
/** Qué tan rápido subir de peso */
export type Ritmo = 'despacio' | 'rapido';
export type Comida = 'desayuno' | 'almuerzo' | 'cena' | 'snacks';

export interface Nutrientes {
  kcal: number;
  proteinas: number;
  carbohidratos: number;
  grasas: number;
}

export interface Porcion {
  nombre: string;
  gramos: number;
}

/** Un alimento, con sus valores por 100 g. */
export interface Alimento extends Nutrientes {
  id: string;
  nombre: string;
  /** Una de CATEGORIAS, o '' si es propio y no tiene */
  categoria: string;
  /** La primera es la de siempre: la que agrega el «+». Puede no haber ninguna. */
  porciones: Porcion[];
  /** Lo creó la persona */
  propio?: true;
  /** Otras palabras con las que se busca */
  buscar?: string[];
  /** Número de la ficha del USDA de donde salieron los valores */
  usda?: number;
  /** La ficha es de un alimento parecido, porque no hay una de este */
  parecidoA?: string;
  /** Receta propia: lo que lleva */
  lleva?: string[];
}

/** Lo que se comió. Guarda sus propios valores, para que el diario no cambie si cambia el alimento. */
export interface Registro extends Nutrientes {
  id: string;
  /** AAAA-MM-DD */
  fecha: string;
  comida: Comida;
  alimentoId: string;
  nombre: string;
  /** Nombre de la porción, o 'g' si se anotó en gramos */
  porcion: string;
  cantidad: number;
  gramos: number;
}

export interface Suplemento {
  id: string;
  nombre: string;
  /** «5 g», «1 cápsula»… o '' */
  cantidad: string;
}

/** Lo que pide la fórmula para calcular la meta. */
export interface Cuerpo {
  sexo: Sexo;
  /** AAAA-MM-DD */
  nacimiento: string;
  alturaCm: number;
  /** Solo cuenta mientras no haya ningún peso anotado */
  pesoKg: number;
  actividad: Actividad;
  objetivo: Objetivo;
  ritmo: Ritmo;
}

/** Un dato por día: { '2026-12-22': … } */
export type PorDia<T> = Record<string, T>;

export interface DatosAlimentacion {
  version: 1;
  /** Cuándo aceptó guardar lo que come, o '' si no ha aceptado. Son datos de salud. */
  permiso: string;
  /** Cuándo aceptó guardar también su peso y lo demás de su cuerpo, o ''. Va aparte: no es obligatorio. */
  permisoPeso: string;
  /** null si la persona no lo ha dado */
  cuerpo: Cuerpo | null;
  /** Meta de calorías puesta a mano. Si no hay, es la que sale de `cuerpo`. */
  metaKcal: number | null;
  /** Meta de agua puesta a mano, en ml. Si no hay, se calcula. */
  metaAguaMl: number | null;
  /** En el orden en que se anotaron */
  registros: Registro[];
  /** Los que creó la persona: primero los más nuevos */
  propios: Alimento[];
  /** ml de cada día */
  agua: PorDia<number>;
  /** kg de cada día, con un decimal */
  pesos: PorDia<number>;
  suplementos: Suplemento[];
  /** Los suplementos marcados cada día, por id */
  tomas: PorDia<string[]>;
}

export const COMIDAS: readonly { id: Comida; nombre: string; frase: string }[] = [
  { id: 'desayuno', nombre: 'Desayuno', frase: 'al desayuno' },
  { id: 'almuerzo', nombre: 'Almuerzo', frase: 'al almuerzo' },
  { id: 'cena', nombre: 'Cena', frase: 'a la cena' },
  { id: 'snacks', nombre: 'Entre comidas', frase: 'entre comidas' },
];

export const nombreComida = (c: Comida) => COMIDAS.find((x) => x.id === c)!.nombre;
export const fraseComida = (c: Comida) => COMIDAS.find((x) => x.id === c)!.frase;

export const LARGO = { alimento: 60, porcion: 30, suplemento: 40, cantidad: 20 } as const;
/** Lo que se acepta en cada campo. */
export const LIMITES = {
  pesoKg: [20, 400],
  alturaCm: [120, 220],
  metaKcal: [1000, 6000],
  porciones: [0.25, 50],
  gramos: [1, 5000],
} as const satisfies Record<string, readonly [number, number]>;

export const dentro = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;
