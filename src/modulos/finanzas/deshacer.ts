import { deLista, deNombres, dePares } from '../../base/deshacer';
import type { DatosFinanzas } from './tipos';

/** Devuelve solo lo que cambió de `antes` a `despues`. Lo que se anotó entretanto se queda. */
export function sinCambio(ahora: DatosFinanzas, antes: DatosFinanzas, despues: DatosFinanzas): DatosFinanzas {
  return {
    version: 2,
    movimientos: deLista(ahora.movimientos, antes.movimientos, despues.movimientos),
    categorias: {
      gasto: deNombres(ahora.categorias.gasto, antes.categorias.gasto, despues.categorias.gasto),
      ingreso: deNombres(ahora.categorias.ingreso, antes.categorias.ingreso, despues.categorias.ingreso),
    },
    presupuestos: dePares(ahora.presupuestos, antes.presupuestos, despues.presupuestos),
    metas: deLista(ahora.metas, antes.metas, despues.metas),
    deudas: deLista(ahora.deudas, antes.deudas, despues.deudas),
    cuentas: deLista(ahora.cuentas, antes.cuentas, despues.cuentas),
    traslados: deLista(ahora.traslados, antes.traslados, despues.traslados),
    fijos: deLista(ahora.fijos, antes.fijos, despues.fijos),
    tope: antes.tope === despues.tope ? ahora.tope : antes.tope,
    apariencia: {
      gasto: dePares(ahora.apariencia.gasto, antes.apariencia.gasto, despues.apariencia.gasto),
      ingreso: dePares(ahora.apariencia.ingreso, antes.apariencia.ingreso, despues.apariencia.ingreso),
    },
  };
}
