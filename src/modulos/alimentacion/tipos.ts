import type { Alimento, Perfil, Pesos, Registro, Ritmo, Suplemento as SuplementoDeAvocado, Tomas } from './avocado/lib/tipos';
import type { DatosCocina } from './cocina/tipos';

export type { Alimento, Comida, Nutrientes, Perfil, Porcion, Registro } from './avocado/lib/tipos';

/** Los datos del módulo de Alimentación: los de Avocado y los de Cocina, juntos en un solo cajón. El nombre de la persona va en los ajustes de la app. */

/** Lo que pide la fórmula para calcular la meta. */
export interface Cuerpo extends Omit<Perfil, 'nombre' | 'metaManualKcal' | 'metaAguaMl'> {
  ritmo: Ritmo;
}

export interface Suplemento extends SuplementoDeAvocado {
  /** «5 g», «1 cápsula»… o '' */
  cantidad: string;
}

/** Un dato por día: { '2026-12-22': … } */
export type PorDia<T> = Record<string, T>;

export interface DatosAlimentacion {
  /** La 2 trae Cocina */
  version: 2;
  /** Desde cuándo se guarda lo que come, o ''. Son datos de salud. */
  permiso: string;
  /** Desde cuándo se guarda también su peso y lo demás de su cuerpo, o ''. */
  permisoPeso: string;
  /** null si la persona no lo ha dado: Avocado empieza por la bienvenida */
  cuerpo: Cuerpo | null;
  /** Meta de calorías puesta a mano. Si no hay, es la que sale de `cuerpo`. */
  metaKcal: number | null;
  /** El día en que dijo con cuánto ejercicio cuenta su meta, o en que contestó que la dejaba así. '' si todavía no */
  nivelVisto: string;
  /** Lo que ya contestó sobre su plan de ejercicio (plan.ts): lo que dijo aquí y los días de Hábitos. '' si nada */
  planVisto: string;
  /** Dijo que va a hacer ejercicio, y falta sembrar el hábito: Hábitos todavía no está */
  porSembrar: boolean;
  /** Meta de agua puesta a mano, en ml. Si no hay, se calcula. */
  metaAguaMl: number | null;
  /** En el orden en que se anotaron */
  registros: Registro[];
  /** Los que creó la persona: primero los más nuevos */
  propios: Alimento[];
  /** ml de cada día */
  agua: PorDia<number>;
  /** kg de cada día, con un decimal */
  pesos: Pesos;
  suplementos: Suplemento[];
  /** Los suplementos marcados cada día, por id */
  tomas: Tomas;
  /** El menú y las recetas. Avocado no se entera de esto */
  cocina: DatosCocina;
}

/** Lo que se acepta en cada campo: caben todos los valores que deja poner Avocado. */
export const LIMITES = {
  pesoKg: [20, 400],
  alturaCm: [120, 220],
  metaKcal: [1000, 6000],
} as const satisfies Record<string, readonly [number, number]>;

export const dentro = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;
