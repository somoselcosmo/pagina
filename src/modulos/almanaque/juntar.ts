import type { Descartados } from './leer';
import type { DatosAlmanaque, Nota } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo se
 * agrega lo que falta. A lo que se repite y está en los dos lados le llegan las veces que se tachó allá.
 */

export interface Junta {
  datos: DatosAlmanaque;
  /** Lo que el archivo agrega */
  nuevos: Descartados;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const loQueDice = (n: Nota) => JSON.stringify([n.que, n.fecha, n.hora, n.repite, n.dias, n.hasta]);
const unir = (a: readonly string[], b: readonly string[]) => [...new Set([...a, ...b])].sort();

export function juntar(aqui: DatosAlmanaque, archivo: DatosAlmanaque): Junta {
  const alla = new Map(archivo.notas.map((n) => [n.id, n]));
  const notas = aqui.notas.map((n) => {
    const otra = alla.get(n.id);
    if (!otra || !n.repite || !otra.repite) return n;
    const [hechas, menos] = [unir(n.hechas, otra.hechas), unir(n.menos, otra.menos)];
    return hechas.length === n.hechas.length && menos.length === n.menos.length ? n : { ...n, hechas, menos };
  });
  const mias = new Set(aqui.notas.map((n) => n.id));
  const faltan = archivo.notas.filter((n) => !mias.has(n.id));
  return {
    datos: { version: 1, notas: [...notas, ...faltan], pegada: aqui.pegada || archivo.pegada, sellos: { ...archivo.sellos, ...aqui.sellos } },
    nuevos: { notas: faltan.length },
    distintos: aqui.notas.filter((n) => alla.has(n.id) && loQueDice(alla.get(n.id)!) !== loQueDice(n)).length,
  };
}
