/* Qué cielo hubo según cuánto se durmió. Al programarlo, las noches y los cielos llegan por la cartelera. */
import { diaSemana, mesDe, sumarDias } from '../../src/base/fechas';
import { climaDe, CLIMAS_IDS } from '../../src/modulos/animo/climas';
import type { Clima } from '../../src/modulos/dibujos/Cometa';
import type { Marca, Punto } from '../../src/modulos/animo/tipos';

export interface Noche { fecha: string; min: number }
/** Un día en que se sabe lo uno y lo otro. */
export interface DiaDormido extends Noche { punto: Punto; claro: boolean }

/** Se miran las últimas ocho semanas. */
export const DIAS = 56;
/** De cada lado, por lo menos una semana: igual que la corazonada de la cosecha. */
export const CADA_LADO = 7;
/** Una columna por hora: 4 o menos, 5, 6, 7, 8, y 9 o más. */
export const HORAS = [4, 5, 6, 7, 8, 9] as const;
export const columnaDe = (min: number) => Math.min(5, Math.max(0, Math.floor(min / 60) - 4));

const promedio = (l: readonly number[]) => l.reduce((s, x) => s + x, 0) / l.length;
export const puntoDe = (l: readonly Punto[]): Punto => ({ viento: promedio(l.map((p) => p.viento)), altura: promedio(l.map((p) => p.altura)) });

/** El cielo que más se repite en esos días, y cuántos fueron. Un promedio no sirve: entre un día de sol y uno de tormenta da «nublado», que no fue ninguno. */
export function elComun(l: readonly DiaDormido[]): { clima: Clima; punto: Punto; veces: number } | undefined {
  if (!l.length) return undefined;
  const medio = puntoDe(l.map((d) => d.punto));
  const lejos = (p: Punto) => Math.hypot(p.viento - medio.viento, p.altura - medio.altura);
  return [...new Set(l.map((d) => climaDe(d.punto)))]
    .map((clima) => {
      const suyos = l.filter((d) => climaDe(d.punto) === clima);
      return { clima, veces: suyos.length, punto: puntoDe(suyos.map((d) => d.punto)) };
    })
    // Si empatan, el que más se parece a los demás.
    .sort((a, b) => b.veces - a.veces || lejos(a.punto) - lejos(b.punto))[0];
}

/** La noche va con el día en que uno se despertó. Si ese día se marcó varias veces, vale el promedio. */
export function juntar(marcas: readonly Marca[], noches: readonly Noche[], hoy: string): DiaDormido[] {
  const desde = sumarDias(hoy, 1 - DIAS);
  return noches.flatMap((n) => {
    const suyas = marcas.filter((m) => m.fecha === n.fecha);
    if (n.fecha < desde || !suyas.length) return [];
    const punto = puntoDe(suyas);
    return [{ ...n, punto, claro: ['despejado', 'sol'].includes(climaDe(punto)) }];
  });
}

export interface Lado { dias: DiaDormido[]; claros: number }
export type Respuesta = { es: 'si' | 'no' | 'falta'; largas: Lado; cortas: Lado };
export function respuesta(dias: readonly DiaDormido[], meta: number): Respuesta {
  const lado = (larga: boolean): Lado => {
    // De lo más claro a lo más duro, cada clima junto: así se ve de una vez cuánto hay de cada cosa.
    const va = (d: DiaDormido) => CLIMAS_IDS.indexOf(climaDe(d.punto));
    const suyos = dias.filter((d) => d.min >= meta === larga).sort((a, b) => va(a) - va(b) || b.punto.altura - a.punto.altura);
    return { dias: suyos, claros: suyos.filter((d) => d.claro).length };
  };
  const [largas, cortas] = [lado(true), lado(false)];
  if (Math.min(largas.dias.length, cortas.dias.length) < CADA_LADO) return { es: 'falta', largas, cortas };
  const raro = azar(dias.map((d) => ({ fecha: d.fecha, hizo: d.min >= meta, paso: d.claro })));
  return { es: raro < 0.05 ? 'si' : 'no', largas, cortas };
}

// Copiado de src/cosecha/corazonada.ts, que arrastra toda la app. Al programarlo pasa a src/base/ y lo usan los dos.
/** De cuántas formas se escogen k entre n, en logaritmos */
const enLog: number[] = [0];
const logFactorial = (n: number): number => {
  while (enLog.length <= n) enLog.push(enLog[enLog.length - 1] + Math.log(enLog.length));
  return enLog[n];
};
const logDe = (n: number, k: number) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);

/** Qué tan fácil sería que saliera así, o más, si no tuvieran nada que ver. */
function azar(dias: readonly { fecha: string; hizo: boolean; paso: boolean }[]): number {
  const partes = new Map<string, { hizo: boolean; paso: boolean }[]>();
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
