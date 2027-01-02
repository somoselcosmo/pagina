import { mesDe, mesesEntre, sumarMeses } from '../../base/fechas';
import { sinTildes } from '../../base/formato';
import { FUERA, PRINCIPAL, type Abono, type DatosFinanzas, type Deuda, type Meta, type Movimiento, type TipoDeuda, type TipoMovimiento, type Traslado } from './tipos';

/** Todas las cuentas de Finanzas. No guardan ni cambian nada: solo suman. */

const sumar = (l: { monto: number }[]) => l.reduce((t, x) => t + x.monto, 0);
export const total = (l: Movimiento[], tipo: TipoMovimiento) => sumar(l.filter((m) => m.tipo === tipo));

/** Un renglón de la lista: algo que se gastó o entró, o plata que pasó de un lado a otro. */
export type Renglon = Movimiento | Traslado;
export const esTraslado = (r: Renglon): r is Traslado => 'de' in r;
export const cuentaDe = (m: { cuenta?: string }) => m.cuenta ?? PRINCIPAL;

/** Cuánto cambia el saldo con esto: el de una cuenta o, sin decir cuál, el de todas. */
export function efecto(r: Renglon, cuenta?: string): number {
  if (!esTraslado(r)) return cuenta && cuentaDe(r) !== cuenta ? 0 : r.tipo === 'ingreso' ? r.monto : -r.monto;
  const toca = (lado: string) => (cuenta ? lado === cuenta : lado !== FUERA);
  return (toca(r.a) ? r.monto : 0) - (toca(r.de) ? r.monto : 0);
}

/** Lo que hay: todo lo que ha entrado menos todo lo que ha salido, con los ajustes, hasta una fecha o en cualquiera. */
export const saldo = (d: DatosFinanzas, hasta = '9999', cuenta?: string) =>
  [...d.movimientos, ...d.traslados].reduce((t, r) => (r.fecha <= hasta ? t + efecto(r, cuenta) : t), 0);

const sumaLimites = (d: DatosFinanzas) => Object.values(d.presupuestos).reduce((t, v) => t + v, 0);
/** El tope del mes salió de sumar los de las categorías. Entonces lo que se gaste en una sin tope no cuenta contra él. */
export const topePorCategorias = (d: DatosFinanzas) => d.tope > 0 && d.tope === sumaLimites(d);
/** Si lo de esa categoría cuenta contra el tope del mes. Uno puesto aparte es para todo. */
export const cuentaEnElTope = (d: DatosFinanzas, categoria: string) => !topePorCategorias(d) || Object.hasOwn(d.presupuestos, categoria);
/** Cambia los límites, y con ellos el tope del mes si salía de sumarlos. */
export const conLimites = (d: DatosFinanzas, presupuestos: Record<string, number>): DatosFinanzas => {
  const con = { ...d, presupuestos };
  return topePorCategorias(d) ? { ...con, tope: sumaLimites(con) } : con;
};

export const delMes = (d: DatosFinanzas, mes: string) => d.movimientos.filter((m) => m.fecha.startsWith(mes));

export interface ResumenMes {
  mes: string;
  ingresos: number;
  gastos: number;
  /** Lo que entró menos lo que salió, sin contar lo que ya había */
  balance: number;
  /** La plata con la que arrancó: lo que quedó del mes anterior, y los saldos que se pusieron o corrigieron ese mes */
  empezo: number;
  /** La que queda al terminarlo, con la que empieza el que sigue */
  quedo: number;
}

export function resumenMes(d: DatosFinanzas, mes: string): ResumenMes {
  const l = delMes(d, mes);
  const ingresos = total(l, 'ingreso');
  const gastos = total(l, 'gasto');
  const puestos = d.traslados.reduce((t, x) => (x.fecha.startsWith(mes) ? t + efecto(x) : t), 0);
  const empezo = saldo(d, `${mes}-00`) + puestos;
  return { mes, ingresos, gastos, balance: ingresos - gastos, empezo, quedo: empezo + ingresos - gastos };
}

/** Los últimos `n` meses hasta `hasta`, del más viejo al más nuevo. */
export const ultimosMeses = (d: DatosFinanzas, hasta: string, n = 6): ResumenMes[] =>
  Array.from({ length: n }, (_, i) => resumenMes(d, sumarMeses(hasta, i - n + 1)));

/** Los más nuevos primero; el mismo día, primero lo último que se anotó. */
export const ordenar = <R extends Renglon>(l: R[]): R[] =>
  l.map((m, i) => ({ m, i })).sort((a, b) => (a.m.fecha < b.m.fecha ? 1 : a.m.fecha > b.m.fecha ? -1 : b.i - a.i)).map((x) => x.m);

export interface DeCategoria {
  categoria: string;
  monto: number;
  /** Qué parte es de todos los gastos, o de todos los ingresos, de 0 a 1 */
  parte: number;
}

/** Cuánto suma cada categoría, de la que más a la que menos. */
export function porCategoria(l: Movimiento[], tipo: TipoMovimiento = 'gasto'): DeCategoria[] {
  const mapa = new Map<string, number>();
  for (const m of l) if (m.tipo === tipo) mapa.set(m.categoria, (mapa.get(m.categoria) ?? 0) + m.monto);
  const todo = [...mapa.values()].reduce((t, v) => t + v, 0);
  return [...mapa].map(([categoria, monto]) => ({ categoria, monto, parte: monto / todo })).sort((a, b) => b.monto - a.monto);
}

export type Filtro = 'todos' | TipoMovimiento;

/** Lo que se quiere ver en la lista de movimientos. */
export interface Buscado {
  filtro: Filtro;
  /** Una sola categoría, o '' */
  categoria: string;
  /** Una sola cuenta, o '' */
  cuenta: string;
  /** En la categoría, en la nota o en el monto, sin fijarse en mayúsculas, tildes ni puntos */
  busqueda: string;
}

/** ¿Todas las palabras que se escribieron están en alguno de estos textos? */
function estan(palabras: string[], ...textos: string[]) {
  const todo = sinTildes(textos.join(' '));
  return palabras.every((p) => todo.includes(p) || (/^[\d.]+$/.test(p) && todo.includes(p.replaceAll('.', ''))));
}

export function filtrar(d: DatosFinanzas, { filtro, categoria, cuenta, busqueda }: Buscado, mes = ''): Renglon[] {
  const palabras = sinTildes(busqueda).split(/[\s$]+/).filter(Boolean);
  const movimientos = d.movimientos.filter(
    (m) =>
      m.fecha.startsWith(mes) &&
      (filtro === 'todos' || m.tipo === filtro) &&
      (!categoria || m.categoria === categoria) &&
      (!cuenta || cuentaDe(m) === cuenta) &&
      estan(palabras, m.categoria, m.nota, String(m.monto)),
  );
  // Un traslado no es gasto ni ingreso, ni tiene categoría: solo sale al ver todo.
  if (filtro !== 'todos' || categoria) return movimientos;
  const nombre = (id: string) => d.cuentas.find((c) => c.id === id)?.nombre ?? '';
  const traslados = d.traslados.filter(
    (t) =>
      t.fecha.startsWith(mes) &&
      (!cuenta || t.de === cuenta || t.a === cuenta) &&
      estan(palabras, t.de === FUERA || t.a === FUERA ? 'ajuste saldo' : 'traslado', nombre(t.de), nombre(t.a), t.nota, String(t.monto)),
  );
  return [...traslados, ...movimientos];
}

export interface Dia {
  fecha: string;
  renglones: Renglon[];
  /** Lo que entró menos lo que se gastó: los traslados no cuentan */
  neto: number;
}

export function porDia(l: Renglon[]): Dia[] {
  const mapa = new Map<string, Renglon[]>();
  for (const r of ordenar(l)) mapa.get(r.fecha)?.push(r) ?? mapa.set(r.fecha, [r]);
  return [...mapa].map(([fecha, renglones]) => ({ fecha, renglones, neto: netoDe(renglones) }));
}

export const netoDe = (l: Renglon[]) => l.reduce((t, r) => (esTraslado(r) ? t : t + efecto(r)), 0);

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
  const gastado = new Map(porCategoria(delMes(d, mes)).map((g) => [g.categoria, g.monto]));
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
  /** De eso, lo que falta por apartar este mes */
  esteMes: number;
  /** Es el mes en que se cumple el plazo */
  ultimoMes: boolean;
  vencida: boolean;
}

/** Redondeado hacia arriba, para que alcance: 492.858 se dice «492.900». */
const haciaArriba = (n: number) => (n >= 1000 ? Math.ceil(n / 100) * 100 : Math.ceil(n));

export function avanceMeta(m: Meta, hoy: string): AvanceMeta {
  const ahorrado = totalAbonos(m.aportes);
  const falta = Math.max(0, m.objetivo - ahorrado);
  const mes = mesDe(hoy);
  // El mes en que vence también cuenta para ahorrar.
  const meses = m.fechaLimite ? mesesEntre(mes, mesDe(m.fechaLimite)) + 1 : 0;
  // Lo que ya se apartó este mes es parte de lo de este mes: no se pide otra vez.
  const ya = Math.max(0, totalAbonos(m.aportes.filter((x) => !x.inicial && x.fecha.startsWith(mes))));
  const porMes = falta > 0 && meses > 0 ? Math.min(falta + ya, haciaArriba((falta + ya) / meses)) : null;
  return {
    ahorrado,
    falta,
    parte: m.objetivo ? Math.min(1, Math.max(0, ahorrado / m.objetivo)) : 0,
    cumplida: falta === 0,
    porMes,
    esteMes: porMes === null ? 0 : Math.min(falta, Math.max(0, porMes - ya)),
    ultimoMes: meses === 1,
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
  cuentas: number;
  fijos: number;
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
    cuentas: d.cuentas.length,
    fijos: d.fijos.length,
  };
}
