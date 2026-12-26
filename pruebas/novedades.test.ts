import { describe, expect, it } from 'vitest';
import paquete from '../package.json' with { type: 'json' };
import { esFecha } from '../src/base/fechas';
import { limpiar } from '../src/base/formato';
import { MODULOS } from '../src/modulos/catalogo';
import { comparar, NOVEDADES, sinVer } from '../src/novedades';

describe('las novedades de la campana', () => {
  it('la primera es la versión de ahora: cada una se cuenta antes de publicarla', () => {
    expect(NOVEDADES[0].version).toBe(paquete.version);
  });
  it('van de la más nueva a la más vieja, sin repetir, y con su fecha', () => {
    NOVEDADES.forEach((n, i) => {
      expect([n.version, esFecha(n.fecha)]).toEqual([n.version, true]);
      const vieja = NOVEDADES[i + 1];
      if (vieja) expect([n.version, comparar(n.version, vieja.version) > 0, n.fecha >= vieja.fecha]).toEqual([n.version, true, true]);
    });
  });
  it('se leen de una pasada: pocas cosas y cortas', () => {
    for (const { version, titulo, cosas } of NOVEDADES) {
      expect([version, cosas.length > 0 && cosas.length <= 4, titulo.length <= 30]).toEqual([version, true, true]);
      for (const c of cosas) expect([c, limpiar(c) === c, c.length <= 80, c.endsWith('.')]).toEqual([c, true, true, true]);
    }
  });
  it('cada módulo sale en alguna', () => {
    const contados = new Set(NOVEDADES.map((n) => n.modulo));
    expect(MODULOS.map((m) => m.id).filter((id) => !contados.has(id))).toEqual([]);
  });
});

describe('cuáles no se han visto', () => {
  it('las que salieron después de la última que se vio', () => {
    expect(sinVer('0.15.0')).toEqual(NOVEDADES.slice(0, NOVEDADES.findIndex((n) => n.version === '0.15.0')).map((n) => n.version));
    expect(sinVer(paquete.version)).toEqual([]);
  });
  it('si nunca se ha abierto la campana, solo la de ahora', () => {
    expect(sinVer(null)).toEqual([paquete.version]);
  });
  it('sirve aunque la última que se vio no esté en la lista, o sea más nueva', () => {
    expect(sinVer('0.8.2').at(-1)).toBe('0.10.0');
    expect(sinVer('99.0.0')).toEqual([]);
  });
  it('compara por números: la 0.10.0 es más nueva que la 0.9.0', () => {
    expect([comparar('0.10.0', '0.9.0') > 0, comparar('1.0.0', '0.99.9') > 0, comparar('0.8.1', '0.8.2') < 0, comparar('0.8.1', '0.8.1')]).toEqual([true, true, true, 0]);
  });
});
