import { SUENO, type DatosSalud } from './tipos';

const cuando = (x: { fecha: string; hora?: string }) => x.fecha + (x.hora ?? '');
/** Del día más viejo al más nuevo y, si llevan hora, de la primera a la última. Lo demás se queda como estaba. */
export const porFecha = <T extends { fecha: string; hora?: string }>(l: readonly T[]): T[] => l.toSorted((a, b) => (cuando(a) < cuando(b) ? -1 : cuando(a) > cuando(b) ? 1 : 0));

/** Con algo del sueño o del cuerpo, los datos van en la versión 2: así una app anterior no los abre, en vez de borrarlos. */
export const conVersion = (d: Omit<DatosSalud, 'version'>): DatosSalud => ({
  ...{ version: 1 }, // va de primera
  ...d,
  version: d.noches.length || d.cuerpo.length || d.zonas.length || d.acostado || d.quiere || d.sueno.meta !== SUENO.meta || d.sueno.levanta !== SUENO.levanta ? 2 : 1,
});
