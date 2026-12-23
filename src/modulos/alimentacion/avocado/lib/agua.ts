import { decimal } from './formato';
import type { Perfil } from './tipos';

/** Un vaso de agua. */
export const VASO_ML = 250;

/** Cálculo aproximado y muy usado: unos 35 ml de agua al día por cada kilo de peso. */
export const ML_POR_KG = 35;

/** La meta calculada queda entre 6 y 16 vasos (1,5 a 4 litros). */
export const VASOS_CALCULADA = { min: 6, max: 16 };

/** Una meta puesta a mano puede ir de 4 a 20 vasos (1 a 5 litros). */
export const VASOS_A_MANO = { min: 4, max: 20 };

/** Lo más que se puede anotar en un día: 10 litros (por si se toca «+» de más). */
export const MAXIMO_DIA_ML = 10000;

/** Agua al día según el peso, en ml, redondeada a vasos enteros. */
export function aguaCalculadaMl(pesoKg: number): number {
  const vasos = Math.round((pesoKg * ML_POR_KG) / VASO_ML);
  return Math.min(VASOS_CALCULADA.max, Math.max(VASOS_CALCULADA.min, vasos)) * VASO_ML;
}

export interface MetaAgua {
  ml: number;
  /** La que sale del peso, aunque haya una meta a mano */
  calculadaMl: number;
  /** true si la persona puso la meta a mano */
  manual: boolean;
}

export function metaAgua(perfil: Perfil): MetaAgua {
  const calculadaMl = aguaCalculadaMl(perfil.pesoKg);
  const manual = perfil.metaAguaMl !== undefined;
  return { ml: manual ? perfil.metaAguaMl! : calculadaMl, calculadaMl, manual };
}

/** 2750 → "2,75" (litros, sin la unidad) */
export const litros = (ml: number) => decimal(ml / 1000, 2);

/** 2750 → "11 vasos (2,75 L)" */
export function textoVasos(ml: number): string {
  const vasos = ml / VASO_ML;
  return `${decimal(vasos, 1)} ${vasos === 1 ? 'vaso' : 'vasos'} (${litros(ml)} L)`;
}
