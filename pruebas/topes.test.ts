/* Los topes que se ponen deslizando: la escala, y el tope del mes que sale de ellos. */
import { describe, expect, it } from 'vitest';
import { alLado, enLaBarra, ESCALA, parteDe, ponerLimites, topeCon } from '../src/modulos/finanzas/escala';
import { leerFinanzas } from '../src/modulos/finanzas/leer';

const con = (x: object) => ({ ...leerFinanzas({ version: 2 }).datos, ...x });

describe('la escala de la barra', () => {
  it('va de 0 a cinco millones, siempre hacia arriba y en cifras redondas', () => {
    expect([ESCALA[0], ESCALA.at(-1)]).toEqual([0, 5_000_000]);
    expect(ESCALA.every((n, i) => !i || (n > ESCALA[i - 1] && n % 10_000 === 0))).toBe(true);
  });
  it('ida y vuelta da lo mismo, y por fuera se queda en la punta', () => {
    for (const n of ESCALA) expect(enLaBarra(parteDe(n))).toBe(n);
    expect([enLaBarra(-3), enLaBarra(9), parteDe(80_000_000)]).toEqual([0, 5_000_000, 1]);
  });
  it('una cifra escrita queda entre dos pasos, y con las flechas pasa al que sigue', () => {
    expect(parteDe(15_000)).toBeGreaterThan(parteDe(10_000));
    expect(parteDe(15_000)).toBeLessThan(parteDe(20_000));
    expect([alLado(15_000, 1), alLado(15_000, -1), alLado(0, -1), alLado(5_000_000, 1), alLado(9_000_000, 1), alLado(9_000_000, -1)]).toEqual([20_000, 10_000, 0, 5_000_000, 9_000_000, 5_000_000]);
  });
});

describe('el tope del mes', () => {
  it('es la suma, y baja o se quita con ella', () => {
    const d = ponerLimites(con({}), { Mercado: 400_000, Ropa: 100_000, Salud: 0 });
    expect([d.presupuestos, d.tope]).toEqual([{ Mercado: 400_000, Ropa: 100_000 }, 500_000]);
    const e = ponerLimites(d, { Mercado: 0, Ropa: 0 });
    expect([e.presupuestos, e.tope]).toEqual([{}, 0]);
  });
  it('si ya había uno aparte, no se baja; si los límites suman más, sube', () => {
    const d = con({ tope: 2_000_000 });
    expect(topeCon(d, { Mercado: 500_000 })).toBe(2_000_000);
    expect(topeCon(d, { Mercado: 2_500_000 })).toBe(2_500_000);
  });
  it('cuenta los límites que ya tenían otras categorías', () => {
    const d = ponerLimites(con({ presupuestos: { Perro: 80_000 }, tope: 80_000 }), { Mercado: 200_000 });
    expect([d.presupuestos, d.tope]).toEqual([{ Perro: 80_000, Mercado: 200_000 }, 280_000]);
  });
});
