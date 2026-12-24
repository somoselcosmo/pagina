import { sumarDias } from '../../base/fechas';
import { sinTildes } from '../../base/formato';
import type { DatosFinanzas, Movimiento, TipoMovimiento } from './tipos';

/** Para anotar con menos toques: lo que la persona más usa, sacado de lo que ya anotó. */

const recientes = (d: DatosFinanzas, tipo: TipoMovimiento, hoy: string, dias: number) => {
  const desde = sumarDias(hoy, -dias);
  return d.movimientos.filter((m) => m.tipo === tipo && m.fecha >= desde && m.fecha <= hoy);
};

/** Las categorías, primero las más usadas en los últimos tres meses. Las que empatan se quedan en su orden. */
export function porUso(d: DatosFinanzas, tipo: TipoMovimiento, hoy: string): string[] {
  const veces = new Map<string, number>();
  for (const m of recientes(d, tipo, hoy, 90)) veces.set(m.categoria, (veces.get(m.categoria) ?? 0) + 1);
  return [...d.categorias[tipo]].sort((a, b) => (veces.get(b) ?? 0) - (veces.get(a) ?? 0));
}

/** Agrupa por lo que diga `clave` y deja los más repetidos; si empatan, el más nuevo. */
function repetidos(l: Movimiento[], clave: (m: Movimiento) => string, minimo: number): Movimiento[] {
  const grupos = new Map<string, { m: Movimiento; veces: number }>();
  for (const m of l) {
    const g = grupos.get(clave(m));
    grupos.set(clave(m), { m: g && g.m.fecha > m.fecha ? g.m : m, veces: (g?.veces ?? 0) + 1 });
  }
  return [...grupos.values()]
    .filter((g) => g.veces >= minimo)
    .sort((a, b) => b.veces - a.veces || (a.m.fecha < b.m.fecha ? 1 : -1))
    .map((g) => g.m);
}

/** Las notas que más se han usado con una categoría y sirven con lo que ya se escribió. */
export function notasPara(d: DatosFinanzas, tipo: TipoMovimiento, categoria: string, escrito: string, hoy: string, n = 4): string[] {
  const q = sinTildes(escrito);
  const l = recientes(d, tipo, hoy, 365).filter((m) => m.categoria === categoria && m.nota && !m.fijo);
  return repetidos(l, (m) => sinTildes(m.nota), 1)
    .map((m) => m.nota)
    .filter((x) => sinTildes(x).includes(q) && sinTildes(x) !== q)
    .slice(0, n);
}

/** Lo que se anota igualito una y otra vez, como el pasaje del bus: se repite con un toque. */
export const loDeSiempre = (d: DatosFinanzas, tipo: TipoMovimiento, hoy: string, n = 3): Movimiento[] =>
  repetidos(
    recientes(d, tipo, hoy, 60).filter((m) => !m.fijo),
    (m) => [m.categoria, sinTildes(m.nota), m.monto, m.cuenta ?? ''].join('\n'),
    3,
  ).slice(0, n);
