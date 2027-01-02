import { diasDelMes, diasEntre, mesDe, mesesEntre, sumarDias, sumarMeses } from '../../base/fechas';
import { sinTildes } from '../../base/formato';
import { avanceDeuda, cuentaEnElTope, topePorCategorias } from './cuentas';
import type { Cada, DatosFinanzas, Deuda, Fijo, Movimiento, TipoMovimiento } from './tipos';

/*
 * Lo que se repite: el arriendo, el salario, las suscripciones y las cuotas de las deudas. Aquí se sabe qué fechas
 * les tocan y cuáles faltan. Nada se anota solo: la app no puede saber si un pago ya se hizo.
 */

const DIAS_DE: Partial<Record<Cada, number>> = { semana: 7, catorcena: 14 };
const MESES_DE: Partial<Record<Cada, number>> = { mes: 1, bimestre: 2, trimestre: 3, semestre: 6, anio: 12 };

/** Un día de un mes. Si el mes no llega hasta ahí, el último: el 31 de febrero es el 28. */
const diaDe = (mes: string, dia: number) => `${mes}-${String(Math.min(dia, diasDelMes(mes))).padStart(2, '0')}`;
const mayor = (a: string, b: string) => (a > b ? a : b);

/** Las fechas que le tocan a un pago fijo entre dos días, los dos incluidos. */
export function fechasDe(f: Pick<Fijo, 'cada' | 'desde' | 'hasta'>, desde: string, hasta: string): string[] {
  const inicio = mayor(f.desde, desde);
  const fin = f.hasta && f.hasta < hasta ? f.hasta : hasta;
  const l: string[] = [];
  const dias = DIAS_DE[f.cada];
  if (dias) {
    const saltados = Math.ceil(diasEntre(f.desde, inicio) / dias);
    for (let x = sumarDias(f.desde, saltados * dias); x <= fin; x = sumarDias(x, dias)) l.push(x);
    return l;
  }
  const meses = MESES_DE[f.cada] ?? 1;
  const suyos = f.cada === 'quincena' ? [15, 30] : [Number(f.desde.slice(8))];
  const primero = mesDe(f.desde);
  const saltados = Math.ceil(mesesEntre(primero, mesDe(inicio)) / meses);
  for (let mes = sumarMeses(primero, saltados * meses); mes <= mesDe(fin); mes = sumarMeses(mes, meses)) {
    for (const dia of suyos) {
      const x = diaDe(mes, dia);
      if (x >= inicio && x <= fin) l.push(x);
    }
  }
  return l;
}

/** Lo que cuesta en un mes normal, para sumar pagos que van cada tanto distinto. */
export function alMes(f: Fijo): number {
  const dias = DIAS_DE[f.cada];
  if (dias) return Math.round((f.monto * 365) / 12 / dias);
  return Math.round(f.cada === 'quincena' ? f.monto * 2 : f.monto / (MESES_DE[f.cada] ?? 1));
}

/** Los días que se sigue recordando algo que ya pasó y no se anotó. */
const SE_RECUERDA = 45;

const clave = (id: string, fecha: string) => `${id} ${fecha}`;
/** Las fechas que ya se anotaron o se dejaron pasar. */
const resueltas = (d: DatosFinanzas) =>
  new Set([
    ...d.movimientos.flatMap((m) => (m.fijo ? [clave(m.fijo.id, m.fijo.fecha)] : [])),
    ...d.fijos.flatMap((f) => f.saltos.map((x) => clave(f.id, x))),
  ]);

/**
 * Las cuotas de una deuda que faltan entre dos días. Cada pago cubre una: la más vieja que esté atrasada o, si no hay,
 * la que toque en los 15 días que siguen. Si tampoco hay, es un abono extra.
 */
function cuotasDe(x: Deuda, desde: string, hasta: string): string[] {
  if (!x.pago || avanceDeuda(x).pagada) return [];
  const suyas = { cada: 'mes', desde: x.pago, hasta: '' } as const;
  const cubiertas = new Set<string>();
  const pagos = x.abonos.filter((a) => a.monto > 0 && !a.previo).map((a) => a.fecha).sort();
  for (const f of pagos) {
    const cual = fechasDe(suyas, sumarDias(f, -SE_RECUERDA), sumarDias(f, 15)).find((c) => !cubiertas.has(c));
    if (cual) cubiertas.add(cual);
  }
  return fechasDe(suyas, desde, hasta).filter((c) => !cubiertas.has(c));
}
/** La deuda con otra fecha para el próximo pago. Si esa fecha no ha pasado, nada de lo que ya se pagó es de esa cuota. */
export function conPago({ pago: _, ...x }: Deuda, pago: string, hoy: string): Deuda {
  if (!pago) return x;
  return { ...x, pago, abonos: x.abonos.map(({ previo: _previo, ...a }) => (pago < hoy ? a : { ...a, previo: true })) };
}
const valorCuota = (x: Deuda) => Math.min(avanceDeuda(x).falta, x.cuota ?? Infinity);
/** Cuándo toca el próximo pago de una deuda, o '' si no tiene fecha. Puede estar atrasado. */
export const proximoPago = (x: Deuda, hoy: string) => cuotasDe(x, sumarDias(hoy, -SE_RECUERDA), mayor(x.pago ?? '', sumarDias(hoy, SE_RECUERDA)))[0] ?? '';

export interface Pendiente {
  /** Distinto para cada pago y fecha */
  clave: string;
  id: string;
  de: 'fijo' | 'deuda';
  nombre: string;
  tipo: TipoMovimiento;
  categoria: string;
  monto: number;
  fecha: string;
  /** Cuántas fechas más de este mismo pago están atrasadas */
  mas: number;
}

/** El pago fijo que nace de algo que se anotó, que ya cuenta como el primero. */
export function volverFijo(m: Movimiento, cada: Cada, id: string): { fijo: Fijo; movimiento: Movimiento } {
  const { tipo, monto, categoria, nota, cuenta } = m;
  // La quincena puede llegar un día antes o después: cuenta para el 15 o el 30 que esté más cerca.
  const cerca = (f: string) => Math.abs(diasEntre(m.fecha, f));
  const desde = cada === 'quincena' ? fechasDe({ cada, desde: sumarDias(m.fecha, -8), hasta: '' }, '', sumarDias(m.fecha, 8)).sort((a, b) => cerca(a) - cerca(b))[0] : m.fecha;
  return {
    fijo: { id, tipo, monto, categoria, nota, ...(cuenta && { cuenta }), cada, desde, hasta: '', saltos: [] },
    movimiento: { ...m, fijo: { id, fecha: desde } },
  };
}

export const nombreFijo = (f: Pick<Fijo, 'nota' | 'categoria'>) => f.nota || f.categoria;

/** Lo que falta por anotar hasta una fecha, del más viejo al más nuevo: de cada pago, solo el primero. */
export function pendientes(d: DatosFinanzas, hoy: string, hasta: string): Pendiente[] {
  const listas = resueltas(d);
  const l: Pendiente[] = [];
  for (const f of d.fijos) {
    const faltan = fechasDe(f, sumarDias(hoy, -SE_RECUERDA), hasta).filter((x) => !listas.has(clave(f.id, x)));
    if (!faltan.length) continue;
    l.push({
      clave: clave(f.id, faltan[0]), id: f.id, de: 'fijo', nombre: nombreFijo(f), tipo: f.tipo, categoria: f.categoria, monto: f.monto,
      fecha: faltan[0], mas: Math.max(0, faltan.filter((x) => x < hoy).length - 1),
    });
  }
  for (const x of d.deudas) {
    const faltan = cuotasDe(x, sumarDias(hoy, -SE_RECUERDA), hasta);
    if (!faltan.length) continue;
    l.push({
      clave: clave(x.id, faltan[0]), id: x.id, de: 'deuda', nombre: x.nombre, tipo: x.tipo === 'debo' ? 'gasto' : 'ingreso', categoria: '',
      monto: valorCuota(x), fecha: faltan[0], mas: Math.max(0, faltan.filter((f) => f < hoy).length - 1),
    });
  }
  return l.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : b.monto - a.monto));
}

/**
 * El pago fijo que falta y es el mismo que se está anotando a mano: de la misma categoría, con el mismo nombre o el
 * mismo monto. Así no se sigue recordando algo que ya se anotó.
 */
export const parecido = (d: DatosFinanzas, m: Pick<Movimiento, 'tipo' | 'categoria' | 'monto' | 'nota' | 'fecha'>, hoy: string): Pendiente | undefined =>
  pendientes(d, hoy, sumarDias(hoy, 10)).find(
    (x) =>
      x.de === 'fijo' && x.tipo === m.tipo && x.categoria === m.categoria && x.fecha <= sumarDias(m.fecha, 10) &&
      (x.monto === m.monto || (m.nota !== '' && sinTildes(m.nota) === sinTildes(x.nombre))),
  );

/** Las fechas atrasadas de un pago fijo, para dejarlas pasar todas de una vez. */
export function atrasadas(d: DatosFinanzas, f: Fijo, hoy: string): string[] {
  const listas = resueltas(d);
  return fechasDe(f, sumarDias(hoy, -SE_RECUERDA), hoy).filter((x) => x < hoy && !listas.has(clave(f.id, x)));
}

/** Cuánto falta por pagar de lo fijo en lo que queda del mes: esa plata ya tiene dueño. Si el tope salió de las categorías, solo lo de las que tienen. */
export function porPagarEsteMes(d: DatosFinanzas, hoy: string): number {
  const mes = mesDe(hoy);
  const fin = diaDe(mes, 31);
  const listas = resueltas(d);
  const deFijos = d.fijos
    .filter((f) => f.tipo === 'gasto' && cuentaEnElTope(d, f.categoria))
    .reduce((t, f) => t + f.monto * fechasDe(f, `${mes}-01`, fin).filter((x) => !listas.has(clave(f.id, x))).length, 0);
  const deDeudas = topePorCategorias(d) ? 0 : d.deudas
    .filter((x) => x.tipo === 'debo')
    .reduce((t, x) => t + Math.min(avanceDeuda(x).falta, valorCuota(x) * cuotasDe(x, `${mes}-01`, fin).length), 0);
  return deFijos + deDeudas;
}

/** La próxima fecha que le toca, contando hoy, o '' si ya terminó. */
export function proxima(d: DatosFinanzas, f: Fijo, hoy: string): string {
  const listas = resueltas(d);
  return fechasDe(f, sumarDias(hoy, -SE_RECUERDA), sumarDias(hoy, 400)).find((x) => !listas.has(clave(f.id, x))) ?? '';
}
