/* Las cuentas del panal: la forma de una celda, y dónde va cada una. */

/** Una celda parada en su punta: por 1 de ancho, tiene esto de alto, y la fila de abajo empieza a tres cuartos. */
export const ALTO = 2 / Math.sqrt(3);
export const BAJA = ALTO * 0.75;

/** El hexágono, con las puntas redondas, en un cuadro de 100 de ancho. */
export const FORMA = (() => {
  const [a, h, redondo] = [100, 100 * ALTO, 11];
  const puntas = [[a / 2, 0], [a, h / 4], [a, (h * 3) / 4], [a / 2, h], [0, (h * 3) / 4], [0, h / 4]];
  const hacia = ([x, y]: number[], [x2, y2]: number[]) => {
    const l = Math.hypot(x2 - x, y2 - y);
    return `${(x + ((x2 - x) / l) * redondo).toFixed(2)} ${(y + ((y2 - y) / l) * redondo).toFixed(2)}`;
  };
  return `${puntas.map((p, i) => `${i ? 'L' : 'M'}${hacia(p, puntas.at(i - 1)!)}Q${p[0]} ${p[1].toFixed(2)} ${hacia(p, puntas[(i + 1) % 6])}`).join('')}Z`;
})();

/** Lo más angosta que puede ser una celda para que quepa «Alimentación», en tamaños de letra. */
const CABE = 5.45;
/** Hasta tantas se ven bien más grandes. */
const POCAS = 5;

/** Tres en cada fila, y la de abajo corrida media celda. Si así los nombres quedan apretados, o son pocas, van de a tres y de a dos. */
export const vanCorridas = (cuantas: number, anchoEnLetras: number) => cuantas > POCAS && anchoEnLetras / 3.6 >= CABE;
/** Cuántas celdas de ancho tiene el panal. */
export const columnasDe = (corridas: boolean) => (corridas ? 3.5 : 3);

/** En qué fila y en qué columna va cada una, contando medias celdas. */
export function sitioDe(i: number, corridas: boolean): [fila: number, columna: number] {
  if (corridas) return [Math.floor(i / 3), (i % 3) + (Math.floor(i / 3) % 2) / 2];
  const [dos, r] = [Math.floor(i / 5) * 2, i % 5];
  return r < 3 ? [dos, r] : [dos + 1, r - 2.5];
}
export const filasDe = (cuantas: number, corridas: boolean) => (cuantas ? sitioDe(cuantas - 1, corridas)[0] + 1 : 0);

/** El puesto que queda más cerca de donde está la celda que se lleva en el dedo, en celdas desde la esquina. */
export function masCerca(x: number, y: number, cuantas: number, corridas: boolean): number {
  const lejos = Array.from({ length: cuantas }, (_, i) => {
    const [f, c] = sitioDe(i, corridas);
    return Math.hypot(x - c, y - f * BAJA);
  });
  return lejos.indexOf(Math.min(...lejos));
}

/** Saca una y la pone en otro puesto. Las demás se corren. */
export function mover<T>(l: readonly T[], x: T, a: number): T[] {
  const sin = l.filter((y) => y !== x);
  return [...sin.slice(0, a), x, ...sin.slice(a)];
}
