import { describe, expect, it } from 'vitest';
import { conSignos, escrita, pulsar, valorDe } from '../src/modulos/finanzas/calculadora';

const teclear = (...teclas: string[]) => teclas.reduce(pulsar, '');

describe('las cuentas en el teclado de la plata', () => {
  it('escribe montos, sin ceros de sobra al comienzo', () => {
    expect(teclear('1', '2', '000')).toBe('12000');
    expect(teclear('0', '000', '5')).toBe('5');
    expect(teclear('000')).toBe('');
    expect(teclear('9', ...Array(20).fill('9'))).toHaveLength(13);
    expect(teclear('1', '2', 'borrar', 'borrar', 'borrar')).toBe('');
  });
  it('un signo necesita algo antes, y si se tocan dos vale el último', () => {
    expect(teclear('+', '*')).toBe('');
    expect(teclear('5', '+', '-', '*', '3')).toBe('5*3');
    expect(teclear('5', '+', 'borrar', '1')).toBe('51');
    expect(teclear('5', '+', '0', '7')).toBe('5+7');
  });
  it('multiplica y divide antes de sumar y restar', () => {
    expect(valorDe('12000+3*4500')).toBe(25500);
    expect(valorDe('90000/4')).toBe(22500);
    expect(valorDe('100/3')).toBe(33);
    expect(valorDe('10000-2*3000+500')).toBe(4500);
    expect(valorDe('10*2/4*3')).toBe(15);
    expect(valorDe('100-300')).toBe(-200);
  });
  it('a medio escribir no se daña', () => {
    expect([valorDe(''), valorDe('5+'), valorDe('5/0'), valorDe('8*')]).toEqual([0, 5, 0, 8]);
    expect([conSignos('500'), conSignos('5+')]).toEqual([false, true]);
    expect(escrita('12000+3*4500')).toBe('12.000 + 3 × 4.500');
    expect(escrita('90000/')).toBe('90.000 ÷');
  });
});
