import { describe, expect, it } from 'vitest';
import { aguaCalculadaMl, litros, metaAgua, textoVasos, VASO_ML } from './agua';
import type { Perfil } from './tipos';

const perfil: Perfil = {
  nombre: 'Pipo', sexo: 'hombre', nacimiento: '1994-05-12', alturaCm: 174, pesoKg: 78.5, actividad: 'moderado', objetivo: 'subir',
};

describe('agua', () => {
  it('meta de unos 35 ml por kilo, en vasos enteros', () => {
    expect(aguaCalculadaMl(78.5)).toBe(11 * VASO_ML); // 2.747 ml → 11 vasos
    expect(aguaCalculadaMl(55)).toBe(8 * VASO_ML); // 1.925 ml → 8 vasos
  });
  it('la meta calculada queda entre 1,5 y 4 litros', () => {
    expect(aguaCalculadaMl(30)).toBe(1500);
    expect(aguaCalculadaMl(200)).toBe(4000);
  });
  it('usa la meta puesta a mano si la hay', () => {
    expect(metaAgua(perfil)).toEqual({ ml: 2750, calculadaMl: 2750, manual: false });
    expect(metaAgua({ ...perfil, metaAguaMl: 3000 })).toEqual({ ml: 3000, calculadaMl: 2750, manual: true });
  });
  it('textos en vasos y litros', () => {
    expect(litros(2750)).toBe('2,75');
    expect(litros(1000)).toBe('1');
    expect(textoVasos(2750)).toBe('11 vasos (2,75 L)');
    expect(textoVasos(250)).toBe('1 vaso (0,25 L)');
  });
});
