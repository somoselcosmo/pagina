import { ordenar } from './cuentas';
import type { Movimiento } from './tipos';

/** Un texto que empieza así, Excel lo toma como fórmula: se le pone un apóstrofo adelante. */
const PARECE_FORMULA = /^[=+\-@\t\r]/;

function celda(v: string | number): string {
  if (typeof v === 'number') return String(v).replace('.', ','); // centavos con coma, como en Excel en español
  const t = PARECE_FORMULA.test(v) ? `'${v}` : v;
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

/** Tabla de movimientos que Excel en español abre bien: con punto y coma, y con las tildes correctas. */
export function csvMovimientos(l: Movimiento[]): string {
  const filas: (string | number)[][] = [
    ['Fecha', 'Tipo', 'Categoría', 'Monto', 'Nota'],
    ...ordenar(l).map((m) => [m.fecha, m.tipo === 'gasto' ? 'Gasto' : 'Ingreso', m.categoria, m.monto, m.nota]),
  ];
  return '\ufeff' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
}
