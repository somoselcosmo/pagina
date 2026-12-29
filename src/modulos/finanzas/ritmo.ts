import { diasDelMes, mesDe, sumarMeses } from '../../base/fechas';
import { delMes, efecto, resumenMes, saldo, total } from './cuentas';
import { porPagarEsteMes } from './fijos';
import type { DatosFinanzas, TipoMovimiento } from './tipos';

/** Cómo va el mes: cuánto queda, cuánto se puede gastar al día y cómo se compara con los meses de antes. */

export interface Marcha {
  ingresos: number;
  gastos: number;
  balance: number;
  /** Lo que hay para gastar: el tope del mes si se puso uno; si no, lo que entró */
  base: number;
  conTope: boolean;
  /** La base menos los gastos; negativo si ya se pasó */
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
  const { ingresos, gastos, balance } = resumenMes(d, mes);
  const base = d.tope || ingresos;
  const queda = base - gastos;
  const esteMes = mes === mesDe(hoy);
  const dias = esteMes ? diasDelMes(mes) - Number(hoy.slice(8)) + 1 : 0;
  const porPagar = esteMes ? porPagarEsteMes(d, hoy) : 0;
  const libre = queda - porPagar;
  return {
    ingresos, gastos, balance, base, conTope: d.tope > 0, queda,
    parte: base ? Math.max(0, Math.min(1, queda / base)) : 0,
    // El tope solo dice algo del mes que va corriendo: en uno sin nada anotado no quedó ni quedará esa plata.
    estado: !ingresos && !gastos && !(d.tope && esteMes) ? 'vacio' : !base ? 'sinbase' : queda < 0 ? 'pasado' : 'bien',
    dias, porPagar,
    alDia: base && dias && libre > 0 ? paraDecir(libre / dias) : null,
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

/** El promedio de los meses de antes: cuenta hasta tres, desde que se empezó a anotar. null si no hay ninguno. */
export function promedio(d: DatosFinanzas, mes: string, categoria?: string, tipo: TipoMovimiento = 'gasto'): number | null {
  const primero = d.movimientos.reduce((p, m) => (m.fecha < p ? m.fecha : p), '9999').slice(0, 7);
  const meses = [1, 2, 3].map((n) => sumarMeses(mes, -n)).filter((m) => m >= primero);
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
