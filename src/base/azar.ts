import { diaSemana, mesDe } from './fechas';

/*
 * Si dos cosas que pasan los mismos días pueden ser pura casualidad: la prueba exacta de Fisher, por partes. Entre semana se compara
 * con entre semana, el fin de semana con el fin de semana, y cada mes con el mismo mes. La usan la corazonada de la cosecha y
 * «Dormir y mi cielo», en Ánimo.
 */

/** Un día: si pasó lo uno y si pasó lo otro. */
export interface Caso {
  fecha: string;
  hizo: boolean;
  paso: boolean;
}
/** Así de raro tiene que ser que salga por azar: una de cada 20 veces. */
export const RARO = 0.05;

/** De cuántas formas se escogen k entre n, en logaritmos */
const enLog: number[] = [0];
const logFactorial = (n: number): number => {
  while (enLog.length <= n) enLog.push(enLog[enLog.length - 1] + Math.log(enLog.length));
  return enLog[n];
};
const logDe = (n: number, k: number) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);

/** Qué tan fácil sería que saliera así, o más, si no tuvieran nada que ver. */
export function azar(dias: readonly Caso[]): number {
  const partes = new Map<string, Caso[]>();
  for (const d of dias) {
    const cual = `${mesDe(d.fecha)} ${diaSemana(d.fecha) > 4}`;
    partes.set(cual, [...(partes.get(cual) ?? []), d]);
  }
  // Lo que puede dar cada parte, sumado a lo de las demás.
  let suma = [1];
  let salio = 0;
  for (const l of partes.values()) {
    const [n, hizo, paso] = [l.length, l.filter((d) => d.hizo).length, l.filter((d) => d.paso).length];
    salio += l.filter((d) => d.hizo && d.paso).length;
    const da = Array.from({ length: Math.min(hizo, paso) + 1 }, (_, k) => (paso - k > n - hizo ? 0 : Math.exp(logDe(hizo, k) + logDe(n - hizo, paso - k) - logDe(n, paso))));
    const nueva = Array<number>(suma.length + da.length - 1).fill(0);
    suma.forEach((x, i) => da.forEach((y, k) => (nueva[i + k] += x * y)));
    suma = nueva;
  }
  return Math.min(1, suma.slice(salio).reduce((s, x) => s + x, 0));
}
