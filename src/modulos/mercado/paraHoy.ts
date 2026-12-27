import { diasEntre } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import type { Pendiente } from '../ficha';
import { cuandoSuele } from './comparte';
import { cuentas } from './cuentas';
import type { DatosMercado } from './tipos';

/** Si pasa más de una semana del día en que se suele mercar, ya no es lo de hoy: la celda sigue diciendo cuántas faltan. */
const SE_CALLA = 7;

/** El día en que se suele hacer mercado, si hay algo en la lista. */
export function paraHoy(d: DatosMercado, hoy: string): Pendiente<DatosMercado>[] {
  const { faltan } = cuentas(d);
  const toca = cuandoSuele(d);
  if (!faltan.length || !toca || toca > hoy || diasEntre(toca, hoy) > SE_CALLA) return [];
  return [{ id: 'mercado', que: 'Hacer mercado', dato: cuantos(faltan.length, 'cosa', 'cosas'), boton: 'Ver', ir: {} }];
}
