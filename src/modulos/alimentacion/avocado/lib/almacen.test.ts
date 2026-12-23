import { describe, expect, it } from 'vitest';
import { contenidoCopia, leerRespaldo, type DatosRestaurados } from './almacen';

const vacia: DatosRestaurados = { perfil: null, registros: [], alimentosPropios: [], agua: {}, pesos: {}, suplementos: [], tomas: {} };

describe('copias de seguridad', () => {
  it('lee el agua de una copia y descarta días dañados', () => {
    const d = leerRespaldo(JSON.stringify({
      app: 'avocado', version: 3, perfil: null, registros: [], alimentosPropios: [],
      agua: { '2026-12-21': 2000, '2026-12-22': 750, 'mal': 500, '2026-12-23': -250, '2026-12-24': 'mucha' },
    }));
    expect(d.agua).toEqual({ '2026-12-21': 2000, '2026-12-22': 750 });
  });
  it('lee pesos, suplementos y tomas de una copia nueva y descarta lo dañado', () => {
    const d = leerRespaldo(JSON.stringify({
      app: 'avocado', version: 4, perfil: null, registros: [], alimentosPropios: [], agua: {},
      pesos: { '2026-12-01': 78.46, '2026-12-08': 79, 'ayer': 80, '2026-12-09': 5, '2026-12-10': '81' },
      suplementos: [
        { id: 'c', nombre: ' Creatina ', cantidad: '5 g' },
        { id: 'c', nombre: 'Repetido' },
        { id: 'v', nombre: 'Vitamina D', cantidad: '  ' },
        { id: 'x', nombre: '   ' },
        'nada',
      ],
      tomas: { '2026-12-20': ['c', 'c', 'v'], '2026-12-21': [], '2026-12-22': 'c', 'mal': ['c'] },
    }));
    expect(d.pesos).toEqual({ '2026-12-01': 78.5, '2026-12-08': 79 });
    expect(d.suplementos).toEqual([{ id: 'c', nombre: 'Creatina', cantidad: '5 g' }, { id: 'v', nombre: 'Vitamina D' }]);
    expect(d.tomas).toEqual({ '2026-12-20': ['c', 'v'] });
  });
  it('conserva la categoría de tus alimentos; si no existe, quedan en «Creados por ti»', () => {
    const d = leerRespaldo(JSON.stringify({
      app: 'avocado', version: 4, perfil: null, registros: [],
      alimentosPropios: [
        { id: 'a', nombre: 'Jugo de caja', categoria: 'Bebidas', propio: true },
        { id: 'b', nombre: 'De una versión vieja', categoria: 'Mis alimentos' },
        { id: 'c', nombre: 'Sin categoría', categoria: 'Creados por ti', propio: true },
        null,
      ],
    }));
    expect(d.alimentosPropios.map((a) => a.categoria)).toEqual(['Bebidas', 'Creados por ti', 'Creados por ti']);
    expect(d.alimentosPropios.every((a) => a.propio)).toBe(true);
  });
  it('una copia de antes se lee sin lo que no tenía', () => {
    const d = leerRespaldo(JSON.stringify({ app: 'avocado', version: 2, perfil: null, registros: [], alimentosPropios: [] }));
    expect(d).toEqual(vacia);
  });
  it('rechaza archivos que no son de Avocado', () => {
    expect(() => leerRespaldo('{"app":"otra"}')).toThrow('Ese archivo no es una copia de Avocado.');
    expect(() => leerRespaldo('no es json')).toThrow(/No se pudo leer el archivo/);
  });
  it('dice qué trae la copia', () => {
    const r = { id: 'r1' } as never;
    expect(contenidoCopia({ ...vacia, registros: [r, r] })).toBe('2 alimentos anotados y 0 creados por ti');
    expect(contenidoCopia({ ...vacia, registros: [r], alimentosPropios: [r], agua: { '2026-12-22': 500 } }))
      .toBe('1 alimento anotado, 1 creado por ti y el agua de 1 día');
    expect(contenidoCopia({
      ...vacia, pesos: { '2026-12-01': 78, '2026-12-08': 79 }, suplementos: [{ id: 'c', nombre: 'Creatina' }],
    })).toBe('0 alimentos anotados, 0 creados por ti, 2 registros de peso y 1 suplemento');
  });
});
