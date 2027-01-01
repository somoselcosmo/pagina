import { conVersion, porFecha } from './orden';
import type { Cuanto } from './paraTraer';
import { IDS, NADA, ZONAS, type Cita, type DatosSalud, type Emergencia, type Medido, type Mov, type Noche, type Remedio, type Sentido, type Toma } from './tipos';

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

const deMov = (m: Mov) => [m.fecha, m.que, m.min, m.como, m.nombre, m.detalle];
const deCita = (c: Cita) => [c.que, c.fecha, c.hora, c.donde];
const deNoche = (n: Noche) => [n.dormi, n.desperto, n.amanecio];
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

  /** Lo que se midió, día por día: a cada uno le llega lo que le falta. */
  const porDias = <T extends { id: string; fecha: string }>(mias: readonly T[], suyas: readonly T[], partes: readonly (keyof T)[]): { todas: T[]; conAlgo: number } => {
    const dias = new Map(mias.map((t) => [t.id, t]));
    let conAlgo = 0;
    for (const suya of suyas) {
      const mia = dias.get(suya.id);
      if (mia) distintos += partes.filter((k) => mia[k] && suya[k] && mia[k] !== suya[k]).length;
      if (mia && partes.every((k) => mia[k] || !suya[k])) continue;
      conAlgo++;
      dias.set(suya.id, { ...suya, ...mia });
    }
    return { todas: porFecha([...dias.values()]), conAlgo };
  };
  const tomas = porDias<Toma>(aqui.tomas, archivo.tomas, IDS);
  const cuerpo = porDias<Medido>(aqui.cuerpo, archivo.cuerpo, ZONAS);
  const noches = nuevas(aqui.noches, archivo.noches, deNoche);

  const emergencia = laEmergencia(aqui.emergencia, archivo.emergencia);
  return {
    datos: conVersion({
      ...aqui,
      movs: porFecha([...aqui.movs, ...movs]),
      tomas: tomas.todas,
      vacias: { ...archivo.vacias, ...aqui.vacias },
      citas: porFecha([...aqui.citas, ...citas]),
      remedios: [...aqui.remedios, ...remedios],
      senti: porFecha([...aqui.senti, ...senti]),
      emergencia,
      noches: porFecha([...aqui.noches, ...noches]),
      cuerpo: cuerpo.todas,
      // Si aquí no se ha escogido nada, lo que diga el archivo.
      sueno: JSON.stringify(aqui.sueno) === JSON.stringify(NADA.sueno) ? archivo.sueno : aqui.sueno,
      zonas: aqui.zonas.length ? aqui.zonas : archivo.zonas,
      quiere: aqui.quiere || archivo.quiere,
    }),
    nuevos: { movs: movs.length, tomas: tomas.conAlgo, noches: noches.length, cuerpo: cuerpo.conAlgo, citas: citas.length, remedios: remedios.length, senti: senti.length, emergencia: Number(JSON.stringify(emergencia) !== JSON.stringify(aqui.emergencia)) },
    distintos,
  };
}
