import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { alDespertar, enPalabras, leerAviso, loQueSeAvisa, paraMostrar, type AvisoDelDia, type PorHacer } from '../src/base/avisoDelDia';
import { sumarDias } from '../src/base/fechas';
import { porHacer } from '../src/modulos/almanaque/aviso';
import { arrancar } from '../src/modulos/almanaque/cambios';
import { NADIE, type DeOtros } from '../src/modulos/almanaque/cuentas';
import type { DatosAlmanaque, Nota } from '../src/modulos/almanaque/tipos';
import { nota as deEjemplo } from './ejemplo.mjs';

/** El aviso de una vez al día: qué se deja escrito, y qué se dice cuando el celular despierta a la app. */

const HOY = '2026-12-25';
const dia = (n: number) => sumarDias(HOY, n);
const cosa = (dice: string, hora = ''): PorHacer => ({ dice, hora });
const aviso = (dias: AvisoDelDia['dias'], x: Partial<AvisoDelDia> = {}): AvisoDelDia => ({ prendido: true, dias, ultimo: { salio: '', dia: '' }, desperto: [], ...x });
const a = (hora: string, n = 0) => new Date(`${dia(n)}T${hora}:00`);

describe('qué se dice cuando el celular despierta a la app', () => {
  const lleno = aviso({ [HOY]: [cosa('Almuerzo a las 12:00 m.', '12:00'), cosa('Llamar a la tía')], [dia(1)]: [cosa('Devolver la escalera')] });
  const titulo = (x: AvisoDelDia, hora: string, n = 0) => loQueSeAvisa(x, a(hora, n))?.titulo;

  it('de día, lo de hoy que no ha pasado; por la noche, lo de mañana', () => {
    expect(['07:00', '11:59', '12:00', '17:59', '18:00', '20:59'].map((h) => titulo(lleno, h))).toEqual([
      'Hoy: Almuerzo a las 12:00 m.', 'Hoy: Almuerzo a las 12:00 m.', 'Hoy: Llamar a la tía', 'Hoy: Llamar a la tía', 'Mañana: Devolver la escalera', 'Mañana: Devolver la escalera',
    ]);
    // Lo que es por la noche se alcanza a avisar.
    expect(titulo(aviso({ [HOY]: [cosa('Cena a las 8:00 p. m.', '20:00')], [dia(1)]: [cosa('Otra')] }), '18:30')).toBe('Hoy: Cena a las 8:00 p. m.');
  });

  it('de noche se queda callado, y si no hay nada o está apagado, también', () => {
    expect(['00:00', '06:59', '21:00', '23:59'].map((h) => titulo(lleno, h))).toEqual([undefined, undefined, undefined, undefined]);
    expect([titulo(aviso({}), '10:00'), titulo({ ...lleno, prendido: false }, '10:00'), titulo(aviso({ [dia(1)]: [cosa('Otra')] }), '10:00')]).toEqual([undefined, undefined, undefined]);
  });

  it('uno solo al día, y del mismo día no habla dos veces', () => {
    let x = lleno;
    const despierta = (hora: string, n = 0) => {
      const dicho = loQueSeAvisa(x, a(hora, n));
      x = alDespertar(x, a(hora, n), dicho);
      return dicho?.titulo;
    };
    expect([despierta('08:00'), despierta('14:00'), despierta('19:00'), despierta('09:00', 1)]).toEqual(['Hoy: Almuerzo a las 12:00 m.', undefined, undefined, 'Hoy: Devolver la escalera']);
    x = lleno;
    expect([despierta('19:00'), despierta('09:00', 1), x.desperto.length]).toEqual(['Mañana: Devolver la escalera', undefined, 2]);
    for (let i = 0; i < 30; i++) despierta('03:00', 2);
    expect(x.desperto.length).toBe(10);
  });

  it('nombra las tres primeras y cuenta las demás', () => {
    const de = (n: number) => enPalabras(['A', 'B', 'C', 'D', 'E'].slice(0, n).map((x) => cosa(x)), HOY, 'Hoy').texto;
    expect([1, 2, 3, 4, 5].map(de)).toEqual(['', 'También B', 'También B y C', 'También B, C y una cosa más', 'También B, C y 2 cosas más']);
    expect(paraMostrar(enPalabras([cosa('A')], HOY, 'Hoy'), 'almanaque')).toMatchObject({ tag: 'aviso-del-dia', data: { ver: 'almanaque' } });
  });

  it('lo que se guardó mal no daña nada', () => {
    const vacio = { prendido: false, dias: {}, ultimo: { salio: '', dia: '' }, desperto: [] };
    for (const x of [undefined, null, 3, 'x', [], {}, { dias: 4, ultimo: [], desperto: {} }]) expect(leerAviso(x)).toEqual(vacio);
    const bueno = aviso({ [HOY]: [cosa('A', '10:00')] }, { ultimo: { salio: HOY, dia: HOY }, desperto: ['2026-12-25T15:00:00.000Z'] });
    expect(leerAviso(JSON.parse(JSON.stringify(bueno)))).toEqual(bueno);
  });
});

describe('lo que se deja escrito', () => {
  const nota = (id: string, fecha = HOY, x: Partial<Nota> = {}): Nota => deEjemplo(id, `Cosa ${id}`, fecha, x) as Nota;
  const datos = (notas: Nota[], x: Partial<DatosAlmanaque> = {}): DatosAlmanaque => ({ version: 1, notas, pegada: HOY, sellos: {}, ...x });
  const dice = (d: DatosAlmanaque, o: DeOtros = NADIE) => Object.fromEntries(Object.entries(porHacer(d, o, HOY)).map(([f, l]) => [f.slice(5), l.map((x) => x.dice.replace(/\s/g, ' ').replace('Cosa ', ''))]));

  it('lo que no se tachó avisa su día y el siguiente; después solo acompaña', () => {
    expect(dice(datos([nota('a'), nota('b', dia(3), { hora: '15:00' }), nota('hecha', HOY, { hechas: [HOY] })]))).toEqual({ '12-25': ['a'], '12-26': ['a'], '12-28': ['b a las 3:00 p. m.', 'a'] });
    expect(dice(datos([nota('vieja', dia(-5))]))).toEqual({});
    // La hoja de hoy ya se arrancó: hoy no queda nada que decir.
    expect(dice(arrancar(datos([nota('a')]), dia(1)))).toEqual({ '12-26': ['a'] });
  });

  it('de los otros, lo que toca, sin plata; y hacer mercado no avisa solo', () => {
    const o: DeOtros = {
      ...NADIE,
      pagos: [{ id: 'p', fecha: dia(1), nombre: 'Internet', tipo: 'gasto', monto: 78000, de: 'finanzas' }],
      tareas: [{ id: 'mercado', fecha: '', nombre: 'Hacer mercado', dato: '12 cosas', de: 'mercado' }],
    };
    expect(dice(datos([]), o)).toEqual({ '12-26': ['Internet', 'Hacer mercado'], '12-27': ['Internet', 'Hacer mercado'] });
    expect(dice(datos([]), { ...o, pagos: [] })).toEqual({});
    expect(dice(datos([], { sellos: { finanzas: false } }), o)).toEqual({});
    expect(JSON.stringify(porHacer(datos([]), o, HOY))).not.toMatch(/78|\$/);
  });

  it('lo de cada día avisa todos los días, para mes y medio', () => {
    const dias = porHacer(datos([nota('pastilla', HOY, { repite: 'dia', hora: '08:00' })]), NADIE, HOY);
    expect([Object.keys(dias).length, Object.keys(dias).at(-1)]).toEqual([45, dia(44)]);
  });
});
