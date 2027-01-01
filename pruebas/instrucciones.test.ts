import { describe, expect, it } from 'vitest';
import { conInstrucciones, leerAjustes } from '../src/base/ajustes';
import { MODULOS } from '../src/modulos/catalogo';

/** Lo que exporta cada paquete, sin abrirlo: el de Alimentación necesita un navegador. */
const paquetes = import.meta.glob<string>('../src/modulos/*/paquete-*.ts', { query: '?raw', import: 'default', eager: true });

describe('las instrucciones de cada módulo', () => {
  it('el que dice que tiene, las trae; y el que las trae, lo dice', () => {
    for (const m of MODULOS) {
      const suyo = paquetes[`../src/modulos/${m.id}/paquete-${m.id}.ts`];
      expect([m.id, / as Instrucciones\b/.test(suyo)]).toEqual([m.id, !!m.instrucciones]);
    }
  });
  it('se anotan una sola vez', () => {
    const una = conInstrucciones(leerAjustes(null), 'salud');
    expect(una.instrucciones).toEqual(['salud']);
    expect(conInstrucciones(una, 'salud')).toBe(una);
  });
});
