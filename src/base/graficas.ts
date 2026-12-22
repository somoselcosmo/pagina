/** Cuentas que comparten las gráficas de los módulos. */

/** Marcas redondas para el eje de una gráfica: 0, 500 mil, 1 M… */
export function escala(maximo: number, partes = 4): number[] {
  if (!(maximo > 0)) return [0];
  const crudo = maximo / partes;
  const potencia = 10 ** Math.floor(Math.log10(crudo));
  const n = crudo / potencia;
  const paso = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * potencia;
  const marcas = Array.from({ length: partes + 1 }, (_, i) => i * paso);
  // Se quitan las marcas que sobran arriba, sin dejar ninguna barra por fuera.
  while (marcas.length > 2 && marcas[marcas.length - 2] >= maximo) marcas.pop();
  return marcas;
}

/** El trazo de una barra con la punta redondeada y la base recta. */
export function barra(x: number, base: number, ancho: number, alto: number): string {
  const r = Math.min(4, alto, ancho / 2);
  return `M${x},${base}V${base - alto + r}a${r},${r} 0 0 1 ${r},${-r}h${ancho - 2 * r}a${r},${r} 0 0 1 ${r},${r}V${base}Z`;
}
