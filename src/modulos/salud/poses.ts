/* Cómo se ve el cuerpo en cada medida. */
import { conMetro, conPulso, laSilla, plancha, silla, type Cosas } from './actividades';
import type { Cuerpo } from './cuerpo';
import type { Id } from './tipos';

export const POSE: Record<Id, { c: Cuerpo; cosas?: Cosas; conCinta?: boolean }> = {
  pulso: { c: conPulso(), cosas: laSilla() },
  silla: { c: silla(0.6), cosas: laSilla() },
  plancha: { c: plancha() },
  cintura: { c: conMetro(), conCinta: true },
};
