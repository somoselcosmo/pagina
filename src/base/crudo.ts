/*
 * Para leer con cuidado lo que viene de un archivo, o de una versión vieja de la app. Nada
 * de esto falla: lo que no sirve queda vacío o en cero, y cada módulo decide si lo descarta.
 */

export type Suelto = Record<string, unknown>;

export const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
export const objeto = (x: unknown): Suelto => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Suelto) : {});
export const numero = (x: unknown): number => (Number.isFinite(Number(x)) ? Number(x) : 0);
export const texto = (x: unknown): string => (x === undefined || x === null ? '' : String(x));

/**
 * Da a cada cosa un id propio. Si falta o se repite se arma con lo que ya trae, sin azar:
 * así, el mismo archivo da siempre los mismos ids y traerlo dos veces no duplica nada.
 */
export function repartidorDeIds() {
  const usados = new Set<string>();
  return (id: unknown, deRepuesto: string): string => {
    const base = texto(id) || deRepuesto;
    let final = base;
    for (let n = 2; usados.has(final); n++) final = `${base}~${n}`;
    usados.add(final);
    return final;
  };
}
