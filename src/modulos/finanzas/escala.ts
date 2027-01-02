/* La escala para poner un tope deslizando: fina en lo pequeño y a pasos más grandes hacia arriba, siempre en cifras redondas. */
import { ponerLimite, ponerTope } from './cambios';
import type { DatosFinanzas } from './tipos';

/** Hasta dónde va cada tramo, y de a cuánto. */
const TRAMOS = [[200_000, 10_000], [500_000, 20_000], [1_000_000, 50_000], [2_000_000, 100_000], [5_000_000, 500_000]] as const;
export const ESCALA: readonly number[] = TRAMOS.reduce<number[]>((l, [hasta, paso]) => {
  while (l.at(-1)! < hasta) l.push(l.at(-1)! + paso);
  return l;
}, [0]);
const ULTIMO = ESCALA.length - 1;

/** El monto que queda en esa parte de la barra, de 0 a 1. */
export const enLaBarra = (parte: number): number => ESCALA[Math.round(Math.max(0, Math.min(1, parte)) * ULTIMO)];

/** Qué tanto se llena la barra con ese monto, de 0 a 1. Uno escrito puede quedar entre dos pasos, o pasarse: ahí va llena. */
export function parteDe(monto: number): number {
  const i = ESCALA.findIndex((x) => x >= monto);
  if (i < 0) return 1;
  if (!i) return 0;
  return (i - 1 + (monto - ESCALA[i - 1]) / (ESCALA[i] - ESCALA[i - 1])) / ULTIMO;
}

/** El paso de la escala que sigue, hacia arriba (1) o hacia abajo (-1). */
export const alLado = (monto: number, hacia: number): number =>
  (hacia > 0 ? ESCALA.find((x) => x > monto) : ESCALA.findLast((x) => x < monto)) ?? (hacia > 0 ? Math.max(monto, ESCALA[ULTIMO]) : 0);

const sumar = (l: Record<string, number>) => Object.values(l).reduce((s, n) => s + n, 0);

/** El tope de cada categoría de gasto, o 0: las suyas, y cualquiera que ya tenga uno. */
export const limitesDe = (d: DatosFinanzas): Record<string, number> =>
  Object.fromEntries([...new Set([...d.categorias.gasto, ...Object.keys(d.presupuestos)])].map((c) => [c, d.presupuestos[c] ?? 0]));

/**
 * El tope del mes que queda con esos límites: lo que suman. Si la persona ya había puesto uno aparte, no se le baja; y si tenía límites
 * y le quitó el del mes, no se le vuelve a poner.
 */
export function topeCon(d: DatosFinanzas, limites: Record<string, number>): number {
  const [suman, sumaban] = [sumar(limites), sumar(d.presupuestos)];
  if (!d.tope && sumaban) return 0;
  return d.tope === sumaban ? suman : Math.max(d.tope, suman);
}

/** Guarda los límites que cambiaron, y el tope del mes que sale de ellos. */
export function ponerLimites(d: DatosFinanzas, limites: Record<string, number>): DatosFinanzas {
  const con = Object.entries(limites).reduce((x, [c, n]) => (n === (x.presupuestos[c] ?? 0) ? x : ponerLimite(x, c, n)), d);
  return ponerTope(con, topeCon(d, con.presupuestos));
}
