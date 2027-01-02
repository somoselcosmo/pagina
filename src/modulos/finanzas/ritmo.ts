import { diasDelMes, mesDe, sumarMeses } from '../../base/fechas';
import { cuentaEnElTope, delMes, efecto, resumenMes, saldo, total } from './cuentas';
import { porPagarEsteMes } from './fijos';
import type { DatosFinanzas, TipoMovimiento } from './tipos';

/** Cómo va el mes: cuánto queda, cuánto se puede gastar al día y cómo se compara con los meses de antes. */

export interface Marcha {
  ingresos: number;
  gastos: number;
  balance: number;
  /** La plata con la que arrancó el mes, y la que queda al terminarlo (ver ResumenMes) */
  empezo: number;
  quedo: number;
  /** Lo que hay para gastar: el tope del mes si se puso uno; si no, con lo que empezó más lo que entró */
  base: number;
  conTope: boolean;
  /** Lo que se gastó en categorías sin tope, cuando el del mes salió de sumar los suyos: no cuenta contra él */
  fueraDelTope: number;
  /** La base menos los gastos que cuentan; negativo si ya se pasó */
  queda: number;
  /** Qué parte de la base queda, de 0 a 1 */
  parte: number;
  /** 'vacio': no hay nada anotado. 'sinbase': hay gastos, pero no se sabe cuánto había. */
  estado: 'vacio' | 'sinbase' | 'bien' | 'pasado';
  /** Los días que faltan contando hoy. 0 si el mes ya pasó o no ha llegado. */
  dias: number;
  /** Los pagos fijos que faltan este mes */
  porPagar: number;
  /** Cuánto se puede gastar cada día sin tocar lo de los pagos fijos, o null si no alcanza o no aplica */
  alDia: number | null;
}

/** Cifras fáciles de recordar: 45.372 al día se dice «45.300». */
export const paraDecir = (n: number) => (n >= 1000 ? Math.floor(n / 100) * 100 : Math.floor(n));

export function marcha(d: DatosFinanzas, mes: string, hoy: string): Marcha {
  const { ingresos, gastos, balance, empezo, quedo } = resumenMes(d, mes);
  const base = d.tope || empezo + ingresos;
  const fueraDelTope = d.tope ? total(delMes(d, mes).filter((m) => !cuentaEnElTope(d, m.categoria)), 'gasto') : 0;
  const queda = base - gastos + fueraDelTope;
  const esteMes = mes === mesDe(hoy);
  const dias = esteMes ? diasDelMes(mes) - Number(hoy.slice(8)) + 1 : 0;
  const porPagar = esteMes ? porPagarEsteMes(d, hoy) : 0;
  const libre = queda - porPagar;
  return {
    ingresos, gastos, balance, empezo, quedo, base, conTope: d.tope > 0, fueraDelTope, queda,
    parte: base > 0 ? Math.max(0, Math.min(1, queda / base)) : 0,
    // En un mes sin nada anotado, lo que hay solo dice algo si es el que va corriendo.
    estado: !ingresos && !gastos && !(base > 0 && esteMes) ? 'vacio' : base <= 0 && !ingresos ? 'sinbase' : queda < 0 ? 'pasado' : 'bien',
    dias, porPagar,
    alDia: dias && libre > 0 ? paraDecir(libre / dias) : null,
  };
}

export interface LoQueHay {
  hay: number;
  /** Lo que ya había cuando empezó el mes */
  antes: number;
  /** Los saldos que se pusieron o se corrigieron este mes: no son gasto ni ingreso */
  ajustes: number;
  /** Lo que ya está anotado este mes para después de hoy: todavía no cuenta en lo que hay */
  despues: number;
}

/** De dónde sale lo que hay hoy: antes + ajustes + lo que entró − lo que salió − después. */
export function loQueHay(d: DatosFinanzas, hoy: string): LoQueHay {
  const mes = mesDe(hoy);
  const hay = saldo(d, hoy);
  return {
    hay,
    antes: saldo(d, `${mes}-00`),
    ajustes: d.traslados.filter((t) => t.fecha.startsWith(mes)).reduce((t, x) => t + efecto(x), 0),
    despues: saldo(d, `${mes}-31`) - hay,
  };
}

/** Cuánto se llevaba gastado al final de cada día del mes. */
export function acumulado(d: DatosFinanzas, mes: string): number[] {
  const porDia = Array<number>(diasDelMes(mes)).fill(0);
  for (const m of delMes(d, mes)) if (m.tipo === 'gasto') porDia[Number(m.fecha.slice(8)) - 1] += m.monto;
  let van = 0;
  return porDia.map((x) => (van += x));
}

/** Un mes frente al anterior: el que va corriendo, hasta el mismo día; los demás, completos. null si el anterior no tiene gastos. */
export function contraElAnterior(d: DatosFinanzas, mes: string, hoy: string) {
  const antes = acumulado(d, sumarMeses(mes, -1));
  if (!antes.at(-1)) return null;
  const ahora = acumulado(d, mes);
  const corre = mes === mesDe(hoy);
  const dia = corre ? Number(hoy.slice(8)) : ahora.length;
  const [va, iba] = [ahora[dia - 1], antes[(corre ? Math.min(dia, antes.length) : antes.length) - 1]];
  return { va, iba, diferencia: va - iba, dia };
}

const deCategoria = (d: DatosFinanzas, mes: string, tipo: TipoMovimiento, categoria?: string) =>
  total(delMes(d, mes).filter((x) => !categoria || x.categoria === categoria), tipo);

/**
 * El promedio de los meses de antes: cuenta hasta tres, desde que se empezó a anotar. null si no hay ninguno.
 * El mes en que se empezó solo cuenta si fue en su primera semana: unos días sueltos no dicen cuánto se gasta en un mes.
 */
export function promedio(d: DatosFinanzas, mes: string, categoria?: string, tipo: TipoMovimiento = 'gasto'): number | null {
  const primero = d.movimientos.reduce((p, m) => (m.fecha < p ? m.fecha : p), '9999');
  const desde = Number(primero.slice(8)) <= 7 ? primero.slice(0, 7) : sumarMeses(primero.slice(0, 7), 1);
  const meses = [1, 2, 3].map((n) => sumarMeses(mes, -n)).filter((m) => m >= desde);
  if (!meses.length) return null;
  return Math.round(meses.reduce((t, m) => t + deCategoria(d, m, tipo, categoria), 0) / meses.length);
}

/** Un límite fácil de recordar que alcance para lo que se suele gastar. */
export function redondo(n: number): number {
  const paso = n < 50_000 ? 5_000 : n < 500_000 ? 10_000 : n < 2_000_000 ? 50_000 : 100_000;
  return Math.ceil(n / paso) * paso;
}

/** Lo de una categoría en cada uno de los últimos `n` meses, del más viejo al más nuevo. */
export const historia = (d: DatosFinanzas, tipo: TipoMovimiento, categoria: string, hasta: string, n = 6) =>
  Array.from({ length: n }, (_, i) => {
    const mes = sumarMeses(hasta, i - n + 1);
    return { mes, monto: deCategoria(d, mes, tipo, categoria) };
  });
