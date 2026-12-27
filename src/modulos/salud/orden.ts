/** Del día más viejo al más nuevo. Lo de un mismo día se queda como estaba. */
export const porFecha = <T extends { fecha: string }>(l: readonly T[]): T[] => l.toSorted((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
