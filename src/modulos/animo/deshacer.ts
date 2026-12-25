import { deLista } from '../../base/deshacer';
import { enOrden } from './orden';
import type { DatosAnimo } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se marcó entretanto se queda. */
export const sinCambio = (ahora: DatosAnimo, antes: DatosAnimo, despues: DatosAnimo): DatosAnimo => ({
  version: 1,
  marcas: enOrden(deLista(ahora.marcas, antes.marcas, despues.marcas)),
  cosas: deLista(ahora.cosas, antes.cosas, despues.cosas),
  cortina: antes.cortina === despues.cortina ? ahora.cortina : antes.cortina,
});
