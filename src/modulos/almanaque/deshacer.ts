import { deLista, dePares } from '../../base/deshacer';
import type { DatosAlmanaque } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export const sinCambio = (ahora: DatosAlmanaque, antes: DatosAlmanaque, despues: DatosAlmanaque): DatosAlmanaque => ({
  version: 1,
  notas: deLista(ahora.notas, antes.notas, despues.notas),
  pegada: antes.pegada === despues.pegada ? ahora.pegada : antes.pegada,
  sellos: dePares(ahora.sellos as Record<string, boolean>, antes.sellos as Record<string, boolean>, despues.sellos as Record<string, boolean>),
});
