import type { RecetaMia } from './tipos';

/*
 * Cómo se llaman las recetas de la app. Van aparte porque también los usa lo que Alimentación comparte (comparte.ts), que
 * se baja con la app: las recetas completas solo se bajan con el módulo.
 */
export const NOMBRES = {
  ajiaco: 'Ajiaco con pollo',
  frijoles: 'Fríjoles guisados',
  calentado: 'Calentado',
  sudado: 'Pollo sudado con papa y yuca',
  lentejas: 'Lentejas guisadas',
  espaguetis: 'Espaguetis con carne',
  arrozpollo: 'Arroz con pollo',
  sancocho: 'Sancocho de pollo',
  ahuyama: 'Crema de ahuyama',
  mojarra: 'Mojarra frita',
  pericos: 'Huevos pericos',
  changua: 'Changua',
} as const;
export type IdReceta = keyof typeof NOMBRES;

/** Lo que hay que dejar listo la noche antes: «Dejar los fríjoles en agua». */
export const ANTES: Readonly<Partial<Record<string, string>>> = { frijoles: 'los fríjoles en agua' };

export const conMinuscula = (nombre: string) => nombre.charAt(0).toLowerCase() + nombre.slice(1);

/** «ajiaco con pollo». Una propia, como se escribió y entre comillas. undefined: ya no está. */
export function comoSeDice(id: string, mias: readonly RecetaMia[]): string | undefined {
  if (Object.hasOwn(NOMBRES, id)) return conMinuscula(NOMBRES[id as IdReceta]);
  const mia = mias.find((r) => r.id === id);
  return mia && `«${mia.nombre}»`;
}
