import { mesDe, mesesEntre, sumarMeses } from '../../base/fechas';
import { sinTildes } from '../../base/formato';
import type { Abono, DatosFinanzas, Deuda, Meta, Movimiento, TipoDeuda, TipoMovimiento } from './tipos';

/** Todas las cuentas de Finanzas. No guardan ni cambian nada: solo suman. */

const sumar = (l: { monto: number }[]) => l.reduce((t, x) => t + x.monto, 0);
export const total = (l: Movimiento[], tipo: TipoMovimiento) => sumar(l.filter((m) => m.tipo === tipo));

/** Todo lo que ha entrado menos todo lo que ha salido, en cualquier fecha. */
export const saldo = (d: DatosFinanzas) => total(d.movimientos, 'ingreso') - total(d.movimientos, 'gasto');

export const delMes = (d: DatosFinanzas, mes: string) => d.movimientos.filter((m) => m.fecha.startsWith(mes));

export interface ResumenMes {
  mes: string;
  ingresos: number;
  gastos: number;
  balance: number;
}

export function resumenMes(d: DatosFinanzas, mes: string): ResumenMes {
  const l = delMes(d, mes);
  const ingresos = total(l, 'ingreso');
  const gastos = total(l, 'gasto');
  return { mes, ingresos, gastos, balance: ingresos - gastos };
}

/** Los últimos `n` meses hasta `hasta`, del más viejo al más nuevo. */
export const ultimosMeses = (d: DatosFinanzas, hasta: string, n = 6): ResumenMes[] =>
  Array.from({ length: n }, (_, i) => resumenMes(d, sumarMeses(hasta, i - n + 1)));

/** Los más nuevos primero; el mismo día, primero lo último que se anotó. */
export const ordenar = (l: Movimiento[]): Movimiento[] =>
  l.map((m, i) => ({ m, i })).sort((a, b) => (a.m.fecha < b.m.fecha ? 1 : a.m.fecha > b.m.fecha ? -1 : b.i - a.i)).map((x) => x.m);

export interface GastoCategoria {
  categoria: string;
  monto: number;
  /** Qué parte es de los gastos del mes, de 0 a 1 */
  parte: number;
}

export function gastosPorCategoria(l: Movimiento[]): GastoCategoria[] {
  const mapa = new Map<string, number>();
  for (const m of l) if (m.tipo === 'gasto') mapa.set(m.categoria, (mapa.get(m.categoria) ?? 0) + m.monto);
  const todo = [...mapa.values()].reduce((t, v) => t + v, 0);
  return [...mapa].map(([categoria, monto]) => ({ categoria, monto, parte: monto / todo })).sort((a, b) => b.monto - a.monto);
}

export type Filtro = 'todos' | TipoMovimiento;

/** Busca por categoría o nota, sin fijarse en mayúsculas ni tildes. */
export function filtrar(l: Movimiento[], filtro: Filtro, busqueda: string): Movimiento[] {
  const q = sinTildes(busqueda);
  return l.filter(
    (m) => (filtro === 'todos' || m.tipo === filtro) && (!q || sinTildes(m.categoria).includes(q) || sinTildes(m.nota).includes(q)),
  );
}

export interface Dia {
  fecha: string;
  movimientos: Movimiento[];
  neto: number;
}

export function porDia(l: Movimiento[]): Dia[] {
  const mapa = new Map<string, Movimiento[]>();
  for (const m of ordenar(l)) mapa.set(m.fecha, [...(mapa.get(m.fecha) ?? []), m]);
  return [...mapa].map(([fecha, movimientos]) => ({
    fecha, movimientos, neto: total(movimientos, 'ingreso') - total(movimientos, 'gasto'),
  }));
}

// ---------- Presupuestos ----------

export type EstadoPresupuesto = 'bien' | 'cerca' | 'pasado';

export function estadoPresupuesto(gastado: number, limite: number): EstadoPresupuesto {
  if (gastado > limite) return 'pasado';
  return gastado / limite >= 0.8 ? 'cerca' : 'bien';
}

export interface Presupuesto {
  categoria: string;
  limite: number;
  gastado: number;
  /** Lo que queda; negativo si ya se pasó */
  queda: number;
  estado: EstadoPresupuesto;
}

export interface PresupuestosMes {
  total: Presupuesto | null;
  /** Con límite, del más apretado al más holgado */
  conLimite: Presupuesto[];
  /** Categorías de gasto sin límite, con lo gastado este mes */
  sinLimite: { categoria: string; gastado: number }[];
}

const armar = (categoria: string, limite: number, gastado: number): Presupuesto => ({
  categoria, limite, gastado, queda: limite - gastado, estado: estadoPresupuesto(gastado, limite),
});

export function presupuestosDelMes(d: DatosFinanzas, mes: string): PresupuestosMes {
  const gastado = new Map(gastosPorCategoria(delMes(d, mes)).map((g) => [g.categoria, g.monto]));
  const conLimite = Object.entries(d.presupuestos)
    .map(([c, limite]) => armar(c, limite, gastado.get(c) ?? 0))
    .sort((a, b) => b.gastado / b.limite - a.gastado / a.limite);
  const todas = new Set([...d.categorias.gasto, ...gastado.keys()]);
  return {
    total: conLimite.length
      ? armar('Total', conLimite.reduce((t, p) => t + p.limite, 0), conLimite.reduce((t, p) => t + p.gastado, 0))
      : null,
    conLimite,
    sinLimite: [...todas]
      .filter((c) => !Object.hasOwn(d.presupuestos, c))
      .map((categoria) => ({ categoria, gastado: gastado.get(categoria) ?? 0 })),
  };
}

// ---------- Metas y deudas ----------

export const totalAbonos = (l: Abono[]) => sumar(l);

export interface AvanceMeta {
  ahorrado: number;
  falta: number;
  /** De 0 a 1 */
  parte: number;
  cumplida: boolean;
  /** Cuánto apartar cada mes para llegar a tiempo, si tiene fecha y no ha pasado */
  porMes: number | null;
  vencida: boolean;
}

export function avanceMeta(m: Meta, hoy: string): AvanceMeta {
  const ahorrado = totalAbonos(m.aportes);
  const falta = Math.max(0, m.objetivo - ahorrado);
  // El mes en que vence también cuenta para ahorrar.
  const meses = m.fechaLimite ? mesesEntre(mesDe(hoy), mesDe(m.fechaLimite)) + 1 : 0;
  return {
    ahorrado,
    falta,
    parte: m.objetivo ? Math.min(1, Math.max(0, ahorrado / m.objetivo)) : 0,
    cumplida: falta === 0,
    porMes: falta > 0 && m.fechaLimite && meses > 0 ? Math.ceil(falta / meses) : null,
    vencida: falta > 0 && !!m.fechaLimite && meses <= 0,
  };
}

export interface AvanceDeuda {
  pagado: number;
  falta: number;
  parte: number;
  pagada: boolean;
}

export function avanceDeuda(d: Deuda): AvanceDeuda {
  const pagado = totalAbonos(d.abonos);
  const falta = Math.max(0, d.monto - pagado);
  return { pagado, falta, parte: d.monto ? Math.min(1, Math.max(0, pagado / d.monto)) : 0, pagada: falta === 0 };
}

/** Las deudas de un lado: primero las que faltan por pagar. */
export function deudasDe(d: DatosFinanzas, tipo: TipoDeuda) {
  const l = d.deudas.filter((x) => x.tipo === tipo).map((deuda) => ({ deuda, avance: avanceDeuda(deuda) }));
  return {
    lista: [...l.filter((x) => !x.avance.pagada), ...l.filter((x) => x.avance.pagada)],
    pendiente: l.reduce((t, x) => t + x.avance.falta, 0),
  };
}

// ---------- Gráfica ----------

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

/** Los totales que se comparan con Mis Finanzas al traer los datos. */
export interface Totales {
  movimientos: number;
  saldo: number;
  ingresos: number;
  gastos: number;
  primera: string;
  ultima: string;
  presupuestos: number;
  presupuestado: number;
  metas: number;
  ahorrado: number;
  deudas: number;
  debo: number;
  meDeben: number;
}

export function totales(d: DatosFinanzas): Totales {
  const fechas = d.movimientos.map((m) => m.fecha).sort();
  return {
    movimientos: d.movimientos.length,
    saldo: saldo(d),
    ingresos: total(d.movimientos, 'ingreso'),
    gastos: total(d.movimientos, 'gasto'),
    primera: fechas[0] ?? '',
    ultima: fechas[fechas.length - 1] ?? '',
    presupuestos: Object.keys(d.presupuestos).length,
    presupuestado: Object.values(d.presupuestos).reduce((t, v) => t + v, 0),
    metas: d.metas.length,
    ahorrado: d.metas.reduce((t, m) => t + totalAbonos(m.aportes), 0),
    deudas: d.deudas.length,
    debo: deudasDe(d, 'debo').pendiente,
    meDeben: deudasDe(d, 'medeben').pendiente,
  };
}
