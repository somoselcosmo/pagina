import type { Actividad, Comida, Meta, Objetivo, Perfil, Ritmo, Sexo } from './tipos';

export const FACTOR_ACTIVIDAD: Record<Actividad, number> = {
  sedentario: 1.2,
  ligero: 1.375,
  moderado: 1.55,
  activo: 1.725,
  muy_activo: 1.9,
};

/** Cuánto se ajustan las calorías para bajar de peso. */
export const AJUSTE_BAJAR = -0.2;

/** Cuánto se suben las calorías para subir de peso, según el ritmo. */
export const AJUSTE_SUBIR: Record<Ritmo, number> = {
  despacio: 0.1,
  rapido: 0.2,
};

/** Ajuste de las calorías por el objetivo (y por el ritmo, al subir): 0,1 es un 10 % más. */
export function ajusteObjetivo(objetivo: Objetivo, ritmo: Ritmo = 'despacio'): number {
  if (objetivo === 'subir') return AJUSTE_SUBIR[ritmo];
  return objetivo === 'bajar' ? AJUSTE_BAJAR : 0;
}

/** Más o menos cuántas kcal de más hacen falta para subir un kilo. */
export const KCAL_POR_KILO = 7700;

/** Kilos que se suben al mes comiendo esas kcal de más cada día, redondeado a medio kilo. Es solo una idea aproximada. */
export function kilosAlMes(kcalDeMasAlDia: number): number {
  return Math.max(0.5, Math.round(((kcalDeMasAlDia * 30) / KCAL_POR_KILO) * 2) / 2);
}

export const MINIMO_KCAL: Record<Sexo, number> = { hombre: 1500, mujer: 1200 };

/** Reparto orientativo de las calorías del día entre las comidas. */
export const REPARTO_COMIDAS: Record<Comida, number> = {
  desayuno: 0.25,
  almuerzo: 0.35,
  cena: 0.25,
  snacks: 0.15,
};

export const PROTEINA_G_POR_KG = 1.8;
export const PORCENTAJE_GRASAS = 0.25;

/** Edad en años cumplidos a una fecha dada. */
export function edad(nacimiento: string, hoy: Date = new Date()): number {
  const [a, m, d] = nacimiento.split('-').map(Number);
  let anios = hoy.getFullYear() - a;
  const mes = hoy.getMonth() + 1;
  if (mes < m || (mes === m && hoy.getDate() < d)) anios--;
  return anios;
}

/** Tasa metabólica basal (fórmula Mifflin-St Jeor). */
export function tmb(sexo: Sexo, pesoKg: number, alturaCm: number, anios: number): number {
  const base = 10 * pesoKg + 6.25 * alturaCm - 5 * anios;
  return sexo === 'hombre' ? base + 5 : base - 161;
}

/** Reparte las calorías en proteínas, grasas y carbohidratos (en gramos). */
export function macros(kcal: number, pesoKg: number) {
  const proteinasG = PROTEINA_G_POR_KG * pesoKg;
  const grasasG = (kcal * PORCENTAJE_GRASAS) / 9;
  const carbohidratosG = Math.max(0, (kcal - proteinasG * 4 - grasasG * 9) / 4);
  return {
    proteinasG: Math.round(proteinasG),
    grasasG: Math.round(grasasG),
    carbohidratosG: Math.round(carbohidratosG),
  };
}

export function calcularMeta(p: Perfil, hoy: Date = new Date()): Meta {
  const basal = tmb(p.sexo, p.pesoKg, p.alturaCm, edad(p.nacimiento, hoy));
  const gasto = basal * FACTOR_ACTIVIDAD[p.actividad];
  const conAjuste = gasto * (1 + ajusteObjetivo(p.objetivo, p.ritmo));
  const calculada = Math.max(MINIMO_KCAL[p.sexo], conAjuste);
  const kcal = Math.round(p.metaManualKcal ?? calculada);
  return {
    tmb: Math.round(basal),
    gasto: Math.round(gasto),
    calculadaKcal: Math.round(calculada),
    minimoAplicado: conAjuste < MINIMO_KCAL[p.sexo],
    manual: p.metaManualKcal !== undefined,
    kcal,
    ...macros(kcal, p.pesoKg),
  };
}
