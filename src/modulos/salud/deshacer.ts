import { deLista, dePares } from '../../base/deshacer';
import type { DatosSalud } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export function sinCambio(ahora: DatosSalud, antes: DatosSalud, despues: DatosSalud): DatosSalud {
  const suelto = <K extends 'meta' | 'marcha'>(k: K): DatosSalud[K] => (antes[k] === despues[k] ? ahora[k] : antes[k]);
  return {
    version: 1,
    movs: deLista(ahora.movs, antes.movs, despues.movs),
    tomas: deLista(ahora.tomas, antes.tomas, despues.tomas),
    meta: suelto('meta'),
    marcha: suelto('marcha'),
    vacias: dePares(ahora.vacias, antes.vacias, despues.vacias),
  };
}
