const cuando = (x: { fecha: string; hora?: string }) => x.fecha + (x.hora ?? '');
/** Del día más viejo al más nuevo y, si llevan hora, de la primera a la última. Lo demás se queda como estaba. */
export const porFecha = <T extends { fecha: string; hora?: string }>(l: readonly T[]): T[] => l.toSorted((a, b) => (cuando(a) < cuando(b) ? -1 : cuando(a) > cuando(b) ? 1 : 0));
