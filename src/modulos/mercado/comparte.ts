import { diasEntre, sumarDias } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import type { Comparte } from '../asuntos';
import { cuentas } from './cuentas';
import type { DatosMercado } from './tipos';

/** Con menos compras no se sabe cada cuánto se hace mercado. */
const PARA_SABER = 3;
/** Se mira lo que pasó entre las últimas. */
const SE_MIRAN = 7;

/** El día en que suele tocar la próxima compra. '' si no se sabe. */
export function cuandoSuele(d: Pick<DatosMercado, 'compras'>): string {
  const dias = [...new Set(d.compras.map((c) => c.fecha))].sort().slice(-SE_MIRAN);
  if (dias.length < PARA_SABER) return '';
  const pasan = dias.slice(1).map((f, i) => diasEntre(dias[i], f)).sort((a, b) => a - b);
  return sumarDias(dias.at(-1)!, pasan[Math.floor(pasan.length / 2)]);
}
/** Lo mismo, pero '' si ya se pasó. */
export function proximaCompra(d: Pick<DatosMercado, 'compras'>, hoy: string): string {
  const toca = cuandoSuele(d);
  return toca >= hoy ? toca : '';
}

/** Lo que Mercado les deja ver a los demás módulos: cuántas cosas faltan, sin decir cuáles, y qué se compró y cuándo. No lo que costó. */
export const comparte: Comparte<DatosMercado> = {
  tareas: (d, hoy) => {
    const { faltan } = cuentas(d);
    return faltan.length ? [{ id: 'mercado', fecha: proximaCompra(d, hoy), nombre: 'Hacer mercado', dato: cuantos(faltan.length, 'cosa', 'cosas') }] : [];
  },
  hechos: (d) => d.compras.map((c) => ({ id: c.id, fecha: c.fecha, nombre: `Hacer mercado${c.lugar && ` en ${c.lugar}`}` })),
  comprado: (d) => d.compras.flatMap((c) => c.cosas.map(({ nombre }, i) => ({ id: `${c.id} ${i}`, fecha: c.fecha, nombre, compra: c.id }))),
};
