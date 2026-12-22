/** Un texto que empieza así, Excel lo toma como fórmula: se le pone un apóstrofo adelante. */
const PARECE_FORMULA = /^[=+\-@\t\r]/;

function celda(v: string | number): string {
  if (typeof v === 'number') return String(v).replace('.', ','); // decimales con coma, como en Excel en español
  const t = PARECE_FORMULA.test(v) ? `'${v}` : v;
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}

/** Una tabla que Excel en español abre bien: con punto y coma, y con las tildes correctas. */
export const tablaExcel = (filas: (string | number)[][]): string => '\ufeff' + filas.map((f) => f.map(celda).join(';')).join('\r\n');
