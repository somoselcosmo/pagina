import { metaAgua } from './avocado/lib/agua';
import { calcularMeta } from './avocado/lib/calculos';
import { hoyISO } from './avocado/lib/fechas';
import { listaPesos, ultimoPeso } from './avocado/lib/peso';
import type { DatosAlimentacion, Perfil } from './tipos';

/** Lo que la app necesita saber de Alimentación sin abrirla. Las cuentas son las de Avocado. */

/** La persona, como la usa Avocado. null si todavía no ha puesto sus datos. */
export function perfilDe(d: DatosAlimentacion, nombre = ''): Perfil | null {
  if (!d.cuerpo) return null;
  return {
    nombre,
    ...d.cuerpo,
    pesoKg: ultimoPeso(listaPesos(d.pesos), hoyISO())?.kg ?? d.cuerpo.pesoKg,
    ...(d.metaKcal !== null && { metaManualKcal: d.metaKcal }),
    ...(d.metaAguaMl !== null && { metaAguaMl: d.metaAguaMl }),
  };
}

/** Las calorías de cada día, o null si no hay meta: ni a mano ni con qué calcularla. */
export function metaKcalDe(d: DatosAlimentacion): number | null {
  const perfil = perfilDe(d);
  return perfil ? calcularMeta(perfil).kcal : d.metaKcal;
}

/** Quita el peso y todo lo demás del cuerpo. Las metas quedan con el mismo número, como puestas a mano. */
export function sinPeso(d: DatosAlimentacion): DatosAlimentacion {
  const perfil = perfilDe(d);
  return { ...d, permisoPeso: '', cuerpo: null, pesos: {}, metaKcal: metaKcalDe(d), metaAguaMl: perfil ? metaAgua(perfil).ml : d.metaAguaMl };
}

// ---------- Para comparar al traer los datos ----------

export interface Totales {
  registros: number;
  /** Suma de las calorías de todo el diario */
  kcal: number;
  primera: string;
  ultima: string;
  propios: number;
  /** Días con agua anotada */
  agua: number;
  pesos: number;
  suplementos: number;
  /** Las que escribió la persona */
  recetas: number;
  /** Días con algo en el menú */
  menu: number;
}

export function totales(d: DatosAlimentacion): Totales {
  const fechas = d.registros.map((r) => r.fecha).sort();
  return {
    registros: d.registros.length,
    kcal: d.registros.reduce((t, r) => t + r.kcal, 0),
    primera: fechas[0] ?? '',
    ultima: fechas.at(-1) ?? '',
    propios: d.propios.length,
    agua: Object.keys(d.agua).length,
    pesos: Object.keys(d.pesos).length,
    suplementos: d.suplementos.length,
    recetas: d.cocina.recetas.length,
    menu: Object.keys(d.cocina.menu).length,
  };
}
