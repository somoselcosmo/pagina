import { cuantos, dinero, enLista } from '../../base/formato';
import Marranito from '../dibujos/Marranito';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { saldo, totalAbonos, totales } from './cuentas';
import { finanzas } from './datos';
import { juntar, type Junta } from './juntar';
import { leerFinanzas, sinTocar, type Descartados } from './leer';
import { filasTotales, loDanado, loNuevo } from './paraTraer';
import { recibe } from './recibe';
import type { DatosFinanzas } from './tipos';

export const ficha: Ficha<DatosFinanzas, Descartados> = {
  nombre: 'Finanzas',
  frase: 'Anota lo que entra y lo que sale, y mira en qué se va la plata.',
  estado: 'listo',
  hace: [
    'Gastos e ingresos, mes por mes, y cuánto te queda para cada día',
    'Un tope para el mes y un límite para cada categoría, con aviso cuando te acercas',
    'Pagos fijos: te recuerda cuándo tocan y los anotas con un toque',
    'Cuentas separadas: efectivo, banco, ahorros o tarjeta',
    'Metas de ahorro y deudas, con lo que falta',
    'Tabla de movimientos para abrir en Excel',
  ],
  guarda: 'Lo que tú escribes: montos, categorías, fechas, notas y los nombres de tus cuentas, metas y deudas. No se conecta con tu banco ni pide claves.',

  anota: 'Un gasto',
  sello: 'ahorro',

  // Cada vez que se pinta, al marranito le cae una moneda.
  Dibujo: ({ aLapiz, parte, veces }) =>
    aLapiz ? <Marranito cara="dormido" parte={parte} /> : <Marranito cara="bien" parte={1} desde={1} moneda={veces ? { id: `${veces}`, va: 'entra' } : undefined} />,
  forma: '320 / 236',
  dibujoAfuera: '.marranito',
  dibujoAdentro: '.contenido .marranito',

  codigo: () => import('./paquete-finanzas'),
  entrada: 'resumen',
  instrucciones: true,

  cajon: finanzas,
  leer: leerFinanzas,
  vacio: sinTocar,

  comparte,
  panal: {
    dias: (d) => d.movimientos.map((m) => m.fecha),
    // La que ya estaba completa al crearla no se ganó aquí.
    lleva: (d) => ({ meta: d.metas.filter((m) => m.objetivo > 0 && totalAbonos(m.aportes) >= m.objetivo && m.aportes.some((a) => !a.inicial && a.monto > 0)).length }),
  },
  recibe,

  vieneDe: 'mis-finanzas',
  juntar,
  loNuevo: (j) => loNuevo((j as Junta).nuevos),
  loDanado,
  filas: (d, hoy) => filasTotales(totales(d), hoy),
  cuanto: (d) => cuantos(d.movimientos.length, 'movimiento', 'movimientos'),
  comoQueda: (d) => ` El saldo queda en ${dinero(saldo(d))}.`,
  enUnaLinea: (d) => `${cuantos(d.movimientos.length, 'movimiento', 'movimientos')}, saldo ${dinero(saldo(d))}`,
  ver: 'Ver mis finanzas',

  alBorrar: (d) => {
    const partes = [
      [d.movimientos.length, 'movimiento', 'movimientos'],
      [Object.keys(d.presupuestos).length, 'límite', 'límites'],
      [d.fijos.length, 'pago fijo', 'pagos fijos'],
      [d.metas.length, 'meta', 'metas'],
      [d.deudas.length, 'deuda', 'deudas'],
      [d.cuentas.length, 'cuenta', 'cuentas'],
    ] as const;
    const hay = partes.filter(([n]) => n > 0).map(([n, uno, varios]) => cuantos(n, uno, varios));
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay movimientos, metas ni deudas. Solo se borran tus categorías.' };
  },
};
