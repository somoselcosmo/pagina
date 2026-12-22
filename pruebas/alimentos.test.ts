import { describe, expect, it } from 'vitest';
import { armar, leerTodo } from '../alimentos/armar.mjs';
import { calcular } from '../alimentos/calcular.mjs';
import { leerIngredientes, leerRecetas, leerSencillos, leerUsda } from '../alimentos/leer.mjs';
import tablaGuardada from '../alimentos/tabla-para-revisar.csv?raw';
import base from '../src/modulos/alimentacion/alimentos.json';
import appGuardada from '../src/modulos/alimentacion/alimentos.json?raw';

const usda = leerUsda(
  [
    'fdc;archivo;nombre;kcal;proteinas;carbohidratos;grasas;fibra;azucares;sodio;agua;alcohol;porciones',
    '1;Prueba;Water;0;0;0;0;0;0;0;100;0;',
    '2;Prueba;Flour;400;10;80;4;5;1;2;6;0;1 cup=120|2 tbsp=16',
  ].join('\n'),
);
const armarCon = (sencillos: string, recetas = '') =>
  calcular({
    sencillos: leerSencillos(sencillos),
    ingredientes: leerIngredientes('agua = 1\nharina = 2'),
    recetas: leerRecetas(recetas),
    usda,
  });

describe('la base de alimentos', () => {
  const { alimentos, problemas, app, tabla } = armar();

  it('cuadra entera', () => {
    expect(problemas).toEqual([]);
    expect(alimentos.length).toBeGreaterThan(500);
  });

  it('lo que usa la app y la tabla para revisar están al día', () => {
    expect(appGuardada).toBe(app);
    expect(tablaGuardada).toBe(tabla);
  });

  it('de cada alimento se sabe de dónde salió', () => {
    for (const a of base.alimentos) {
      const receta = 'lleva' in a && a.lleva!.length > 0;
      const delUsda = 'usda' in a && Number.isInteger(a.usda);
      expect(receta !== delUsda, a.nombre).toBe(true);
    }
    // Ningún ingrediente queda sin su número del USDA.
    const { ingredientes, usda: datos } = leerTodo();
    for (const i of ingredientes.values()) expect(datos.has(i.usda), i.nombre).toBe(true);
  });

  it('un plato es la suma de sus ingredientes repartida en lo que queda', () => {
    const { alimentos: a, problemas: p } = armarCon('', '[Platos]\nmasa | Masa | trozo 50 |\n  100 harina\n  100 agua\n  queda 160');
    expect(p).toEqual([]);
    expect(a[0].valores).toMatchObject({ kcal: 250, proteinas: 6.25, carbohidratos: 50, grasas: 2.5 });
    // Entraron 106 g de agua y 40 se fueron en vapor.
    expect(a[0].valores.agua).toBeCloseTo((66 / 160) * 100);
  });

  it('avisa si algo no cuadra', () => {
    const quejas = (s: string, r?: string) => armarCon(s, r).problemas.join('\n');
    expect(quejas('[Pan]\nharina | Harina | 2 | taza 130u |')).toContain('no trae una porción de 130 g');
    expect(quejas('[Pan]\nharina | Harina | 2 | taza 120u; cucharada 8u |')).toBe('');
    expect(quejas('[Pan]\nharina | Harina | 9 | taza 120 |')).toContain('no está en usda.csv');
    expect(quejas('', '[Pan]\nmasa | Masa | trozo 50 |\n  100 harina\n  queda 130')).toContain('solo entran 100 g');
    expect(quejas('', '[Pan]\nmasa | Masa | trozo 50 |\n  100 harina\n  queda 60')).toContain('no hay tanta agua');
    expect(quejas('', '[Pan]\nmasa | Masa | trozo 50 |\n  100 arena\n  queda 100')).toContain('no sé qué es «arena»');
    expect(() => armarCon('', '[Pan]\na | A | trozo 50 |\n  100 b\n  queda 100\nb | B | trozo 50 |\n  100 a\n  queda 100')).toThrow('se necesita a sí misma');
    expect(() => leerSencillos('[Pan]\nharina | Harina | 2')).toThrow('línea 2');
    expect(() => leerSencillos('[Pan]\nharina | Harina | ~2 | taza 120 |')).toThrow('a qué se parece');
  });
});
