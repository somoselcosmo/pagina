import { fechaCorta, laHora, mayuscula } from '../../base/fechas';
import { enLista } from '../../base/formato';
import type { Clima } from '../dibujos/Cometa';
import { CLIMAS } from './climas';
import { climasDe, type Dia, type Guardada } from './cuentas';
import { QUE, type Que } from './tipos';

/** Cómo se dicen las cosas de Ánimo. */

export const UN_DIA: Record<Clima, string> = {
  despejado: 'un día despejado',
  sol: 'un día de sol con viento',
  neblina: 'un día de neblina',
  nublado: 'un día nublado',
  ventarron: 'un día de ventarrón',
  lluvia: 'un día de lluvia',
  tormenta: 'un día de tormenta',
};
export const LOS_DIAS: Record<Clima, string> = {
  despejado: 'días despejados',
  sol: 'días de sol con viento',
  neblina: 'días de neblina',
  nublado: 'días nublados',
  ventarron: 'días de ventarrón',
  lluvia: 'días de lluvia',
  tormenta: 'días de tormenta',
};

/** '14:05' → '2:05 p. m.' */
export function horaDe(hora: string): string {
  const [h, m] = hora.split(':').map(Number);
  return laHora(h, m);
}
/** 'las 2:05 p. m.', 'la 1:05 p. m.' */
export const aLas = (hora: string) => `${Number(hora.slice(0, 2)) % 12 === 1 ? 'la' : 'las'} ${horaDe(hora)}`;

/** La hora del celular, como se guarda: '14:05' */
export const horaDeAhora = () => {
  const d = new Date();
  return [d.getHours(), d.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
};

/** 'Neblina y después despejado', 'Neblina, nublado y despejado', 'Sin marcar' */
export function comoEstuvo(dia: Pick<Dia, 'marcas'>): string {
  const [primero, ...demas] = climasDe(dia).map((c) => CLIMAS[c].nombre);
  if (!primero) return 'Sin marcar';
  const siguen = demas.map((x) => x.toLowerCase());
  return siguen.length === 1 ? `${primero} y después ${siguen[0]}` : enLista([primero, ...siguen]);
}

/** 'Trabajo y familia' */
export const loTrajo = (que: readonly Que[]) => mayuscula(enLista(que.map((q) => QUE[q].toLowerCase())));

/** '18 de octubre, un día despejado' */
export const cuandoFue = ({ fecha, clima }: Guardada, hoy: string) => {
  const dia = fecha === hoy ? 'Hoy' : fechaCorta(fecha, hoy);
  return clima ? `${dia}, ${UN_DIA[clima]}` : fecha === hoy ? 'Lo guardaste hoy' : `Lo guardaste el ${dia}`;
};
