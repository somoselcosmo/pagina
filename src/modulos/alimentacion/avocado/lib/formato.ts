/** 2658 → "2.658" */
export const entero = (n: number) => Math.round(n).toLocaleString('es-CO');

/** 60.5 → "60,5" (máximo 1 decimal) */
export const decimal = (n: number, d = 1) => n.toLocaleString('es-CO', { maximumFractionDigits: d });

const FRACCIONES: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' };

/** 1.5 → "1½", 0.25 → "¼", 2 → "2", 1.3 → "1,3" */
export function fraccion(n: number): string {
  const ent = Math.floor(n);
  const resto = Math.round((n - ent) * 100) / 100;
  const simbolo = FRACCIONES[String(resto)];
  if (resto === 0) return String(ent);
  if (simbolo) return ent === 0 ? simbolo : `${ent}${simbolo}`;
  return decimal(n, 2);
}

/** Texto de la cantidad de un registro: "arepa mediana × 1½ (165 g)" o "500 g". */
export function textoPorcion(porcion: string, cantidad: number, gramos: number): string {
  if (porcion === 'g') return `${entero(gramos)} g`;
  const veces = cantidad === 1 ? '' : ` × ${fraccion(cantidad)}`;
  return `${porcion}${veces} (${entero(gramos)} g)`;
}
