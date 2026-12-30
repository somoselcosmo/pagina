import { deLista, deNombres, dePares, dePartes } from '../../base/deshacer';
import { conVersion, porFecha } from './orden';
import type { Cita, DatosSalud, Remedio } from './tipos';

const deCita = (ahora: Cita, antes: Cita, despues: Cita): Cita => ({ ...dePartes(ahora, antes, despues), preguntas: deNombres(ahora.preguntas, antes.preguntas, despues.preguntas) });
/** Si entretanto se marcó que se tomó, sigue marcado y descontado. */
function deRemedio(ahora: Remedio, antes: Remedio, despues: Remedio): Remedio {
  const r = dePartes(ahora, antes, despues);
  return ahora.quedan === null || antes.quedan === null || despues.quedan === null ? r : { ...r, quedan: Math.max(0, ahora.quedan + antes.quedan - despues.quedan) };
}

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export function sinCambio(ahora: DatosSalud, antes: DatosSalud, despues: DatosSalud): DatosSalud {
  const suelto = <K extends 'meta' | 'marcha' | 'emergencia' | 'sueno' | 'acostado' | 'zonas' | 'quiere'>(k: K): DatosSalud[K] => (antes[k] === despues[k] ? ahora[k] : antes[k]);
  return conVersion({
    movs: porFecha(deLista(ahora.movs, antes.movs, despues.movs)),
    tomas: porFecha(deLista(ahora.tomas, antes.tomas, despues.tomas)),
    meta: suelto('meta'),
    marcha: suelto('marcha'),
    vacias: dePares(ahora.vacias, antes.vacias, despues.vacias),
    citas: porFecha(deLista(ahora.citas, antes.citas, despues.citas, deCita)),
    remedios: deLista(ahora.remedios, antes.remedios, despues.remedios, deRemedio),
    senti: porFecha(deLista(ahora.senti, antes.senti, despues.senti)),
    emergencia: suelto('emergencia'),
    noches: porFecha(deLista(ahora.noches, antes.noches, despues.noches)),
    sueno: suelto('sueno'),
    acostado: suelto('acostado'),
    // En un día se miden varias zonas: solo vuelve la que cambió.
    cuerpo: porFecha(deLista(ahora.cuerpo, antes.cuerpo, despues.cuerpo, dePartes)),
    zonas: suelto('zonas'),
    quiere: suelto('quiere'),
  });
}
