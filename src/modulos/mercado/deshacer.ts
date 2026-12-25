import { deLista } from '../../base/deshacer';
import type { DatosMercado } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export const sinCambio = (ahora: DatosMercado, antes: DatosMercado, despues: DatosMercado): DatosMercado => ({
  version: 1,
  cosas: deLista(ahora.cosas, antes.cosas, despues.cosas),
  compras: deLista(ahora.compras, antes.compras, despues.compras),
});
