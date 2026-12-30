/* Cómo se ve el cuerpo en cada medida, y con el metro. El pulso va acostado (sueno/EnLaCama.tsx). */
import { conMetro, laSilla, plancha, silla, type Cosas } from './actividades';
import type { Cuerpo } from './cuerpo';
import type { Id } from './tipos';

export const POSE: Record<Exclude<Id, 'pulso'> | 'cintura', { c: Cuerpo; cosas?: Cosas; conCinta?: boolean }> = {
  silla: { c: silla(0.6), cosas: laSilla() },
  plancha: { c: plancha() },
  cintura: { c: conMetro(), conCinta: true },
};
