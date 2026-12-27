import type { Asuntos } from '../asuntos';
import { calcularMeta } from './avocado/lib/calculos';
import { perfilDe } from './cuentas';
import type { Cuerpo, DatosAlimentacion } from './tipos';

/**
 * Los días de ejercicio por semana de cada nivel, como los pregunta Avocado. «Todos los días y trabajo físico» no está:
 * ahí también cuenta el trabajo, y eso no se sabe por el ejercicio.
 */
const DIAS = { sedentario: [0, 0], ligero: [1, 2], moderado: [3, 5], activo: [6, 7] } as const satisfies Partial<Record<Cuerpo['actividad'], readonly [desde: number, hasta: number]>>;
type Nivel = keyof typeof DIAS;
export const esNivel = (x: string): x is Nivel => Object.hasOwn(DIAS, x);

/** Lo que da la meta con cada nivel, con la misma cuenta de Avocado. Vacío si no depende del ejercicio: no hay datos, o se puso a mano. */
export function losNiveles(d: DatosAlimentacion): Asuntos['metasDeComida'][] {
  const perfil = perfilDe(d);
  if (!perfil || d.metaKcal !== null || !esNivel(perfil.actividad)) return [];
  return Object.entries(DIAS).map(([id, [desde, hasta]]) => ({
    id, desde, hasta, kcal: calcularMeta({ ...perfil, actividad: id as Nivel }).kcal, es: id === perfil.actividad, vista: d.nivelVisto,
  }));
}
