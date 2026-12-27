import { porFecha } from './orden';
import type { Cuanto } from './paraTraer';
import { IDS, type Cita, type DatosSalud, type Emergencia, type Mov, type Remedio, type Sentido, type Toma } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo se
 * agrega lo que falta. A un día en que aquí se midió una cosa le llegan las otras que se midieron allá.
 */

export interface Junta {
  datos: DatosSalud;
  /** Lo que el archivo agrega. `tomas` son los días en que se midió algo que aquí no estaba */
  nuevos: Cuanto;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const deMov = (m: Mov) => [m.fecha, m.que, m.min, m.como];
const deCita = (c: Cita) => [c.que, c.fecha, c.hora, c.donde];
/** Cuántas quedan cambia todos los días: no cuenta. */
const deRemedio = (r: Remedio) => [r.nombre, r.dice, r.alDia];
const deSentido = (s: Sentido) => [s.fecha, s.que];

/** Lo que falta en lo del archivo y aquí sí está. A quién avisar y su teléfono van juntos: si no, uno quedaría con el teléfono de otro. */
function laEmergencia(aqui: Emergencia, archivo: Emergencia): Emergencia {
  const mio = aqui.avisar || aqui.telefono ? aqui : archivo;
  return { sangre: aqui.sangre || archivo.sangre, alergias: aqui.alergias || archivo.alergias, eps: aqui.eps || archivo.eps, avisar: mio.avisar, telefono: mio.telefono };
}

export function juntar(aqui: DatosSalud, archivo: DatosSalud): Junta {
  let distintos = 0;
  /** Lo del archivo que aquí no está. */
  const nuevas = <T extends { id: string }>(mias: readonly T[], suyas: readonly T[], de: (x: T) => unknown[]): T[] => {
    const tengo = new Map(mias.map((x) => [x.id, JSON.stringify(de(x))]));
    distintos += suyas.filter((x) => tengo.has(x.id) && tengo.get(x.id) !== JSON.stringify(de(x))).length;
    return suyas.filter((x) => !tengo.has(x.id));
  };
  const movs = nuevas(aqui.movs, archivo.movs, deMov);
  const citas = nuevas(aqui.citas, archivo.citas, deCita);
  const remedios = nuevas(aqui.remedios, archivo.remedios, deRemedio);
  const senti = nuevas(aqui.senti, archivo.senti, deSentido);

  const tomas = new Map<string, Toma>(aqui.tomas.map((t) => [t.id, t]));
  let conAlgo = 0;
  for (const suya of archivo.tomas) {
    const mia = tomas.get(suya.id);
    if (mia) distintos += IDS.filter((id) => mia[id] && suya[id] && mia[id] !== suya[id]).length;
    if (mia && IDS.every((id) => mia[id] || !suya[id])) continue;
    conAlgo++;
    tomas.set(suya.id, { ...suya, ...mia });
  }

  const emergencia = laEmergencia(aqui.emergencia, archivo.emergencia);
  return {
    datos: {
      ...aqui,
      movs: porFecha([...aqui.movs, ...movs]),
      tomas: porFecha([...tomas.values()]),
      vacias: { ...archivo.vacias, ...aqui.vacias },
      citas: porFecha([...aqui.citas, ...citas]),
      remedios: [...aqui.remedios, ...remedios],
      senti: porFecha([...aqui.senti, ...senti]),
      emergencia,
    },
    nuevos: { movs: movs.length, tomas: conAlgo, citas: citas.length, remedios: remedios.length, senti: senti.length, emergencia: Number(JSON.stringify(emergencia) !== JSON.stringify(aqui.emergencia)) },
    distintos,
  };
}
