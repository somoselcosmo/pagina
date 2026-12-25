import { diasEntre, fechaCorta, mayuscula, mesDe, mesEnFrase, mesesEntre } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { cuandoSePueda, faltan, mesesCompletos, tocaEl, ultimaVez } from './cuentas';
import type { Garantia, Tarea } from './tipos';

/** 'cada 6 meses', 'cada año', 'cada 5 años' */
export const cadaCuanto = (meses: number): string =>
  meses === 1 ? 'cada mes' : meses === 12 ? 'cada año' : meses === 18 ? 'cada año y medio' : meses % 12 ? `cada ${meses} meses` : `cada ${meses / 12} años`;

/** Lo que se puede escoger. Si tenía otro tiempo, también sale. */
export const opcionesDeCada = (tiene: number) =>
  [...new Set([1, 2, 3, 4, 6, 9, 12, 18, 24, 36, 48, 60, 120, tiene])].toSorted((a, b) => a - b).map((m) => ({ valor: String(m), texto: mayuscula(cadaCuanto(m)) }));

/** 'Lavar el tanque' → 'lavar el tanque', para seguir una frase. Una sigla se queda como está: 'SOAT del carro'. */
export const minuscula = (t: string): string => (/^\p{Lu}\p{Lu}/u.test(t) ? t : t.charAt(0).toLocaleLowerCase('es') + t.slice(1));

/** Es algo que se hace, como «lavar el tanque»; no una cosa, como «revisión del gas». */
export const esVerbo = (t: string): boolean => /^\p{L}+[aei]r(l[aeo]s?)?( |$)/iu.test(t);

/** 'marzo', y el año solo si queda a un año o más: en diciembre, el marzo que viene es «marzo». */
const elMes = (fecha: string, hoy: string): string => mesEnFrase(mesDe(fecha), Math.abs(mesesEntre(hoy, fecha)) < 12 ? fecha : hoy);

/** 'Tocaba hace 8 días', 'Es hoy', 'Mañana', 'En 16 días' o 'En marzo' */
export function cuando(t: Tarea, hoy: string): string {
  const [f, mes] = [faltan(t, hoy), elMes(tocaEl(t), hoy)];
  if (cuandoSePueda(t, hoy)) return 'Cuando puedas';
  if (f < -45) return `Tocaba en ${mes}`;
  if (f < 0) return `Tocaba hace ${cuantos(-f, 'día', 'días')}`;
  if (f < 2) return f ? 'Mañana' : 'Es hoy';
  return f < 32 ? `En ${f} días` : `En ${mes}`;
}

/** 'más o menos en junio' o, si es de este mes, 'este mes' */
export const masOMenos = (fecha: string, hoy: string): string => (mesDe(fecha) === mesDe(hoy) ? 'este mes' : `más o menos en ${elMes(fecha, hoy)}`);

/** Cuándo fue la última vez. '' si no se sabe. */
export function laUltima(t: Tarea, hoy: string): string {
  const v = ultimaVez(t);
  return !v ? '' : v.aprox ? masOMenos(v.fecha, hoy) : enFrase(v.fecha, hoy);
}

/** 'hoy', 'ayer' o 'el 17 de junio' */
export function enFrase(fecha: string, hoy: string): string {
  const hace = diasEntre(fecha, hoy);
  return hace === 0 ? 'hoy' : hace === 1 ? 'ayer' : `el ${fechaCorta(fecha, hoy)}`;
}

/** 'Quedan 79 días', 'Queda 1 año y medio' o 'Ya se venció' */
export function cuantoQueda({ hasta }: Garantia, hoy: string): string {
  const dias = diasEntre(hoy, hasta);
  if (dias < 0) return 'Ya se venció';
  if (dias === 0) return 'Se vence hoy';
  if (dias <= 90) return `${dias === 1 ? 'Queda' : 'Quedan'} ${cuantos(dias, 'día', 'días')}`;
  const meses = mesesCompletos(hoy, hasta);
  if (meses < 12) return `Quedan ${meses} meses`;
  const anios = Math.floor(meses / 12);
  return `${anios === 1 ? 'Queda' : 'Quedan'} ${cuantos(anios, 'año', 'años')}${meses % 12 >= 6 ? ' y medio' : ''}`;
}
