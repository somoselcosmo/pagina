/* Las cuentas del sueño. Una noche lleva la fecha del día en que se despertó, y sus horas van en minutos desde la medianoche de ese día: antes de las 12 son negativas. */
import { laHora } from '../../src/base/cuando';
import { nombreDe, sumarDias } from '../../src/base/fechas';
import { diaDe } from '../../src/modulos/salud/cuentas';
import type { Amanecio } from './noche';

export interface Noche {
  fecha: string;
  dormi: number;
  desperto: number;
  amanecio?: Amanecio;
}
export const dura = (n: Pick<Noche, 'dormi' | 'desperto'>) => n.desperto - n.dormi;
const p2 = (n: number) => String(n).padStart(2, '0');
/** 445 → '7 h 25', con espacios que no se parten */
export function hm(min: number): string {
  const [h, m] = [Math.floor(min / 60), Math.round(min % 60)];
  return m === 60 ? `${h + 1} h` : !h ? `${m} min` : m ? `${h} h ${p2(m)}` : `${h} h`;
}
/** 445 → '7 horas y 25 minutos' */
export function enPalabras(min: number): string {
  const [h, m] = [Math.floor(min / 60), Math.round(min % 60)];
  const [a, b] = [`${h} ${h === 1 ? 'hora' : 'horas'}`, `${m} ${m === 1 ? 'minuto' : 'minutos'}`];
  return !h ? b : m ? `${a} y ${b}` : a;
}
const enElDia = (min: number) => ((min % 1440) + 1440) % 1440;
/** -75 → '22:45', como lo escribe el reloj del celular */
export const deReloj = (min: number) => { const m = enElDia(min); return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`; };
/** -75 → '10:45 p. m.' */
export const hora = (min: number) => laHora(deReloj(min));
/** -75 → '10:45' */
export const horaCorta = (min: number) => hora(min).split('\u00a0')[0];
/** 'las 10:45', 'la 1:20' */
export const las = (min: number) => `${horaCorta(min).startsWith('1:') ? 'la' : 'las'} ${horaCorta(min)}`;
/** 'las 11', y si no es en punto, 'las 10:45' */
export const lasEnPunto = (min: number) => las(min).replace(':00', '');

export const promedio = (l: readonly number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const NUMERO = ['Ninguna', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete'];

/** Con menos noches que estas todavía no se dice nada. */
export const MINIMO = 3;
const cuantas = (l: readonly Noche[], meta: number) => l.filter((n) => dura(n) >= meta).length;
/** Contesta como lo diría una persona. El número va debajo. */
export function respuesta(ultimas: readonly Noche[], meta: number): [string, string] {
  if (ultimas.length < MINIMO) return ['Todavía', 'no sé'];
  const p = cuantas(ultimas, meta) / ultimas.length;
  return p === 1 ? ['Sí, todas', 'las noches'] : p >= 0.7 ? ['Casi', 'siempre'] : p >= 0.4 ? ['A veces', 'sí'] : p ? ['Muy pocas', 'noches'] : ['Esta semana', 'no'];
}
/** 'Cinco de siete noches' */
export const lasBuenas = (l: readonly Noche[], meta: number) => `${NUMERO[cuantas(l, meta)]} de ${NUMERO[l.length].toLowerCase()} noches`;
/** 'del miércoles al jueves' */
export const entreDias = (ayer: string, fecha: string) => `Del ${diaDe(ayer)} al ${diaDe(fecha)}`;
/** 'anoche', 'el martes': la noche se llama como el día en que empezó. */
export const cualNoche = (f: string, hoy: string) => (f === hoy ? 'anoche' : `el ${nombreDe(sumarDias(f, -1))}`);

/** Las noches de esos días para atrás. */
const entre = (l: readonly Noche[], hoy: string, de: number, a: number) => l.filter((n) => n.fecha <= sumarDias(hoy, -de) && n.fecha >= sumarDias(hoy, -a));
/** Con menos noches que estas, un promedio no dice nada. */
const POCAS = 5;
/** Menos de esto no se distingue: las horas se anotan a ojo. */
const CASI = 15;
/** Las últimas dos semanas contra las dos de hace un mes. */
export function compara(l: readonly Noche[], hoy: string): { antes: number; ahora: number; dice: string; queda: 'mejor' | 'casi' | 'peor' } | undefined {
  const [a, b] = [entre(l, hoy, 24, 37), entre(l, hoy, 0, 13)];
  if (a.length < POCAS || b.length < POCAS) return undefined;
  const [antes, ahora] = [a, b].map((x) => Math.round(promedio(x.map(dura))));
  const d = ahora - antes;
  // Más de nueve horas no es mejor que siete: se cuenta, y no se califica.
  return { antes, ahora, queda: Math.abs(d) <= CASI ? 'casi' : d > 0 ? 'mejor' : 'peor', dice: Math.abs(d) <= CASI ? 'Duermes casi lo mismo' : `Duermes ${enPalabras(Math.abs(d))} ${d > 0 ? 'más' : 'menos'}` };
}
