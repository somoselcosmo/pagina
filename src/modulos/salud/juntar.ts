import type { Descartados } from './leer';
import { porFecha } from './orden';
import { IDS, type DatosSalud, type Mov, type Toma } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo se
 * agrega lo que falta. A un día en que aquí se midió una cosa le llegan las otras que se midieron allá.
 */

export interface Junta {
  datos: DatosSalud;
  /** Lo que el archivo agrega. `tomas` son los días en que se midió algo que aquí no estaba */
  nuevos: Descartados;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const deMov = (m: Mov) => JSON.stringify([m.fecha, m.que, m.min, m.como]);

export function juntar(aqui: DatosSalud, archivo: DatosSalud): Junta {
  let distintos = 0;
  const mios = new Map(aqui.movs.map((m) => [m.id, deMov(m)]));
  const movs = archivo.movs.filter((m) => !mios.has(m.id));
  distintos += archivo.movs.filter((m) => mios.has(m.id) && mios.get(m.id) !== deMov(m)).length;

  const tomas = new Map<string, Toma>(aqui.tomas.map((t) => [t.id, t]));
  let nuevas = 0;
  for (const suya of archivo.tomas) {
    const mia = tomas.get(suya.id);
    if (mia) distintos += IDS.filter((id) => mia[id] && suya[id] && mia[id] !== suya[id]).length;
    if (mia && IDS.every((id) => mia[id] || !suya[id])) continue;
    nuevas++;
    tomas.set(suya.id, { ...suya, ...mia });
  }
  return {
    datos: { ...aqui, movs: porFecha([...aqui.movs, ...movs]), tomas: porFecha([...tomas.values()]), vacias: { ...archivo.vacias, ...aqui.vacias } },
    nuevos: { movs: movs.length, tomas: nuevas },
    distintos,
  };
}
