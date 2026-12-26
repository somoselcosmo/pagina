import { limpiar } from '../../base/formato';
import type { Recibe } from '../asuntos';
import { categoriaIgual, ponerMovimiento, quitarMovimiento } from './cambios';
import { LARGO, PRINCIPAL, type DatosFinanzas } from './tipos';

/** Lo que otro módulo le puede pedir a Finanzas que anote. Queda igual que si se hubiera escrito aquí. */
export const recibe: Recibe<DatosFinanzas> = {
  gasto: {
    anotar: (d, { id, fecha, monto, categoria, nota, cuenta }) =>
      ponerMovimiento(d, {
        id,
        tipo: 'gasto',
        monto,
        categoria: categoriaIgual(d, 'gasto', categoria) ?? categoria,
        fecha,
        nota: limpiar(nota).slice(0, LARGO.nota),
        ...(cuenta !== PRINCIPAL && d.cuentas.some((c) => c.id === cuenta) && { cuenta }),
      }),
    quitar: (d, { id }) => quitarMovimiento(d, id),
  },
};
