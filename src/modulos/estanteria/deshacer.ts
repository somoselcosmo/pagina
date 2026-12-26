import { deLista } from '../../base/deshacer';
import type { DatosEstanteria } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export const sinCambio = (ahora: DatosEstanteria, antes: DatosEstanteria, despues: DatosEstanteria): DatosEstanteria => ({ version: 1, cosas: deLista(ahora.cosas, antes.cosas, despues.cosas) });
