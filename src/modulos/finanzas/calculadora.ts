import { conPuntos, MAX_CIFRAS } from '../../base/formato';

/** Las cuentas que se hacen en el teclado de la plata: «12.000 + 3 × 4.500». Se guardan como texto: '12000+3*4500'. */

export const SIGNOS = { '+': '+', '-': '−', '*': '×', '/': '÷' } as const;
export type Signo = keyof typeof SIGNOS;
const esSigno = (t: string): t is Signo => Object.hasOwn(SIGNOS, t);

export const conSignos = (cuenta: string) => /[+\-*/]/.test(cuenta);

/** Lo que queda después de tocar una tecla: una cifra, '000', un signo o 'borrar'. */
export function pulsar(cuenta: string, tecla: string): string {
  if (tecla === 'borrar') return cuenta.slice(0, -1);
  const ultimo = cuenta.at(-1) ?? '';
  if (esSigno(tecla)) {
    if (!cuenta) return '';
    return (esSigno(ultimo) ? cuenta.slice(0, -1) : cuenta) + tecla;
  }
  const numero = cuenta.match(/\d*$/)![0];
  const sinCeros = numero === '0' ? cuenta.slice(0, -1) : cuenta;
  if (!numero.replace(/^0/, '') && !Number(tecla)) return sinCeros;
  return numero.length + tecla.length <= MAX_CIFRAS ? sinCeros + tecla : cuenta;
}

/** Cuánto da. Primero se multiplica y se divide; un signo suelto al final no cuenta. */
export function valorDe(cuenta: string): number {
  const partes = cuenta.replace(/[+\-*/]$/, '').match(/\d+|[+\-*/]/g) ?? [];
  let suma = 0;
  let va = 0;
  let signo: string = '+';
  for (const p of [...partes, '+']) {
    if (!esSigno(p)) {
      const n = Number(p);
      va = signo === '*' ? va * n : signo === '/' ? (n ? va / n : 0) : signo === '-' ? -n : n;
    } else {
      if (p === '+' || p === '-') {
        suma += va;
        va = 0;
      }
      signo = p;
    }
  }
  return Math.round(suma) || 0;
}

/** Como se lee: '12.000 + 3 × 4.500' */
export const escrita = (cuenta: string) =>
  cuenta.replace(/\d+/g, (n) => conPuntos(Number(n)) || '0').replace(/[+\-*/]/g, (s) => ` ${SIGNOS[s as Signo]} `).trim();
