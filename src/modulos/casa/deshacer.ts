import { deLista } from '../../base/deshacer';
import type { DatosCasa } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export const sinCambio = (ahora: DatosCasa, antes: DatosCasa, despues: DatosCasa): DatosCasa => ({
  version: 1,
  tareas: deLista(ahora.tareas, antes.tareas, despues.tareas),
  contactos: deLista(ahora.contactos, antes.contactos, despues.contactos),
  garantias: deLista(ahora.garantias, antes.garantias, despues.garantias),
});
