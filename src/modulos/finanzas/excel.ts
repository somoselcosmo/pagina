import { tablaExcel } from '../../base/tablas';
import { ordenar } from './cuentas';
import type { Movimiento } from './tipos';

export const csvMovimientos = (l: Movimiento[]): string =>
  tablaExcel([
    ['Fecha', 'Tipo', 'Categoría', 'Monto', 'Nota'],
    ...ordenar(l).map((m) => [m.fecha, m.tipo === 'gasto' ? 'Gasto' : 'Ingreso', m.categoria, m.monto, m.nota]),
  ]);
