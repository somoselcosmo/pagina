import { deFechaAFecha } from '../../base/fechas';
import { cuantos, dinero } from '../../base/formato';
import type { Totales } from './cuentas';
import type { Junta } from './juntar';
import type { Descartados } from './leer';

/** Lo de Finanzas que se muestra al traer un archivo. */

/** Lo que el archivo agrega. */
export const loNuevo = (n: Junta['nuevos']): string[] => [
  ...(n.movimientos ? [cuantos(n.movimientos, 'movimiento', 'movimientos')] : []),
  ...(n.metas ? [cuantos(n.metas, 'meta', 'metas')] : []),
  ...(n.deudas ? [cuantos(n.deudas, 'deuda', 'deudas')] : []),
  ...(n.abonos ? [cuantos(n.abonos, 'pago o aporte', 'pagos o aportes')] : []),
  ...(n.presupuestos ? [cuantos(n.presupuestos, 'límite', 'límites')] : []),
  ...(n.categorias ? [cuantos(n.categorias, 'categoría', 'categorías')] : []),
  ...(n.cuentas ? [cuantos(n.cuentas, 'cuenta', 'cuentas')] : []),
  ...(n.traslados ? [cuantos(n.traslados, 'traslado', 'traslados')] : []),
  ...(n.fijos ? [cuantos(n.fijos, 'pago fijo', 'pagos fijos')] : []),
];

/** Lo que venía dañado y no se puede traer. */
export const loDanado = (d: Descartados): string[] => [
  ...(d.movimientos ? [cuantos(d.movimientos, 'movimiento', 'movimientos')] : []),
  ...(d.metas ? [cuantos(d.metas, 'meta', 'metas')] : []),
  ...(d.deudas ? [cuantos(d.deudas, 'deuda', 'deudas')] : []),
  ...(d.abonos ? [cuantos(d.abonos, 'pago o aporte', 'pagos o aportes')] : []),
  ...(d.traslados ? [cuantos(d.traslados, 'traslado', 'traslados')] : []),
  ...(d.fijos ? [cuantos(d.fijos, 'pago fijo', 'pagos fijos')] : []),
];

export const filasTotales = (t: Totales, hoy: string): [string, string][] => [
  ['Saldo disponible', dinero(t.saldo)],
  ['Movimientos', String(t.movimientos)],
  ['Ingresos en total', dinero(t.ingresos)],
  ['Gastos en total', dinero(t.gastos)],
  ...(t.primera ? [['Fechas', deFechaAFecha(t.primera, t.ultima, hoy)] as [string, string]] : []),
  ['Presupuestos', t.presupuestos ? `${t.presupuestos}, por ${dinero(t.presupuestado)} al mes` : 'Ninguno'],
  ['Metas', t.metas ? `${t.metas}, con ${dinero(t.ahorrado)} ahorrados` : 'Ninguna'],
  ['Deudas', t.deudas ? String(t.deudas) : 'Ninguna'],
  ...(t.debo > 0 ? [['Lo que debo', dinero(t.debo)] as [string, string]] : []),
  ...(t.meDeben > 0 ? [['Lo que me deben', dinero(t.meDeben)] as [string, string]] : []),
  ...(t.cuentas > 1 ? [['Cuentas', String(t.cuentas)] as [string, string]] : []),
  ...(t.fijos ? [['Pagos fijos', String(t.fijos)] as [string, string]] : []),
];
