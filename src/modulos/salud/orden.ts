import { SUENO, type DatosSalud } from './tipos';

const cuando = (x: { fecha: string; hora?: string }) => x.fecha + (x.hora ?? '');
/** Del día más viejo al más nuevo y, si llevan hora, de la primera a la última. Lo demás se queda como estaba. */
export const porFecha = <T extends { fecha: string; hora?: string }>(l: readonly T[]): T[] => l.toSorted((a, b) => (cuando(a) < cuando(b) ? -1 : cuando(a) > cuando(b) ? 1 : 0));

type SinVersion = Omit<DatosSalud, 'version'>;
const conSueno = (d: SinVersion) => d.noches.length || d.cuerpo.length || d.zonas.length || d.acostado || d.quiere || d.sueno.meta !== SUENO.meta || d.sueno.levanta !== SUENO.levanta;
/** Cada cosa nueva que se guarda sube la versión: así una app anterior no abre los datos, en vez de borrar lo que no entiende. */
export const conVersion = (d: SinVersion): DatosSalud => ({
  ...{ version: 1 }, // va de primera
  ...d,
  version: d.movs.some((m) => m.nombre || m.detalle) ? 3 : conSueno(d) ? 2 : 1,
});
