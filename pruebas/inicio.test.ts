import 'fake-indexeddb/auto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ajustes, ordenarModulos, type Ajustes } from '../src/base/ajustes';
import { sumarDias } from '../src/base/fechas';
import { paraHoy as deAlimentacion, puertas, sinCambio as sinCambioDeAlimentacion } from '../src/modulos/alimentacion/paraHoy';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import type { DatosAlimentacion } from '../src/modulos/alimentacion/tipos';
import { paraHoy as deAlmanaque } from '../src/modulos/almanaque/paraHoy';
import type { DatosAlmanaque } from '../src/modulos/almanaque/tipos';
import { MODULOS } from '../src/modulos/catalogo';
import { sinCambio as sinCambioDeCasa } from '../src/modulos/casa/deshacer';
import { paraHoy as deCasa } from '../src/modulos/casa/paraHoy';
import type { DatosCasa } from '../src/modulos/casa/tipos';
import { paraHoy as deEstanteria } from '../src/modulos/estanteria/paraHoy';
import type { DatosEstanteria } from '../src/modulos/estanteria/tipos';
import { paraHoy as deFinanzas, recienPasados } from '../src/modulos/finanzas/paraHoy';
import type { DatosFinanzas } from '../src/modulos/finanzas/tipos';
import { delDia, losQueSalen, porMarcar } from '../src/modulos/habitos/cuentas';
import type { DatosHabitos } from '../src/modulos/habitos/tipos';
import { paraHoy as deMercado } from '../src/modulos/mercado/paraHoy';
import type { DatosMercado } from '../src/modulos/mercado/tipos';
import { paraHoy as deSalud } from '../src/modulos/salud/paraHoy';
import type { DatosSalud } from '../src/modulos/salud/tipos';
import { BAJA, columnasDe, filasDe, masCerca, mover, sitioDe, vanCorridas } from '../src/pantallas/inicio/celdas';
import { cuantasSeVen, enOrden, type DeHoy } from '../src/pantallas/inicio/hoy';
import { ejemplo, ejemploAlmanaque, ejemploCasa, ejemploComida, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud, nota } from './ejemplo.mjs';

const HOY = '2026-12-26';
const [AYER, MANANA] = [sumarDias(HOY, -1), sumarDias(HOY, 1)];
/** Las horas llevan espacios que no se parten al final del renglón: aquí da lo mismo. */
const enTexto = (x: unknown) => String(x).replace(/\s/g, ' ');

describe('el orden de lo de hoy', () => {
  const x = (de: DeHoy['de'], id: string, mas: Partial<DeHoy> = {}): DeHoy => ({ de, id, que: id, boton: 'Listo', ...mas });
  const van = (...l: DeHoy[][]) => enOrden(l).map((y) => y.id);

  it('primero lo que está pasando, luego lo que tiene hora, lo demás y lo de mañana', () => {
    expect(van([x('casa', 'tanque')], [x('salud', 'cita de mañana', { deManana: true }), x('salud', 'cita', { hora: '15:00' })], [x('almanaque', 'almuerzo', { hora: '12:30' })], [x('alimentacion', 'al fuego', { ya: true })]))
      .toEqual(['al fuego', 'almuerzo', 'cita', 'tanque', 'cita de mañana']);
  });
  it('uno de cada módulo antes que el segundo de ninguno: diez tareas de la casa no tapan el pago', () => {
    expect(van([x('casa', 'c1'), x('casa', 'c2'), x('casa', 'c3')], [x('finanzas', 'arriendo')], [], [x('salud', 's1'), x('salud', 's2')])).toEqual(['c1', 'arriendo', 's1', 'c2', 's2', 'c3']);
  });
  it('sin nada, no hay nada', () => {
    expect([van(), van([], [])]).toEqual([[], []]);
  });
  it('si solo sobra una, se ve de una vez en lugar del botón', () => {
    expect([0, 2, 3, 4, 5, 12].map((n) => cuantasSeVen(n, 3))).toEqual([0, 2, 3, 4, 3, 3]);
  });
});

describe('el panal', () => {
  it('en un celular de siempre van de a tres, y la segunda fila corrida media celda', () => {
    expect(vanCorridas(9, 22)).toBe(true);
    expect([0, 2, 3, 5, 6].map((i) => sitioDe(i, true))).toEqual([[0, 0], [0, 2], [1, 0.5], [1, 2.5], [2, 0]]);
    expect([filasDe(9, true), filasDe(10, true), filasDe(0, true)]).toEqual([3, 4, 0]);
  });
  it('si son pocas o el celular es angosto, de a tres y de a dos: más grandes', () => {
    expect([vanCorridas(5, 22), vanCorridas(9, 18)]).toEqual([false, false]);
    expect([0, 2, 3, 4, 5, 8].map((i) => sitioDe(i, false))).toEqual([[0, 0], [0, 2], [1, 0.5], [1, 1.5], [2, 0], [3, 0.5]]);
    expect(filasDe(9, false)).toBe(4);
  });
  it.each([true, false])('ninguna celda se monta en otra ni se sale (corridas: %s)', (corridas) => {
    const sitios = Array.from({ length: 12 }, (_, i) => sitioDe(i, corridas));
    for (const [i, [f, c]] of sitios.entries()) {
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c + 1).toBeLessThanOrEqual(columnasDe(corridas));
      for (const [f2, c2] of sitios.slice(i + 1)) expect(Math.hypot(c - c2, (f - f2) * BAJA)).toBeGreaterThan(0.99);
    }
  });
  it.each([true, false])('una celda suelta cerca de un puesto queda en él (corridas: %s)', (corridas) => {
    for (let i = 0; i < 9; i++) {
      const [f, c] = sitioDe(i, corridas);
      expect(masCerca(c + 0.2, f * BAJA - 0.2, 9, corridas)).toBe(i);
    }
    expect([masCerca(-3, -3, 9, corridas), masCerca(9, 9, 9, corridas)]).toEqual([0, corridas ? 8 : 7]);
  });
  it('al mover una, las demás se corren', () => {
    expect([mover(['a', 'b', 'c', 'd'], 'a', 2), mover(['a', 'b', 'c', 'd'], 'd', 0), mover(['a', 'b'], 'b', 1)]).toEqual([['b', 'c', 'a', 'd'], ['d', 'a', 'b', 'c'], ['a', 'b']]);
  });
  it('ordenar no pierde el que se agregó en otra ventana, ni devuelve el que se quitó', () => {
    const a = { modulos: ['finanzas', 'mercado', 'salud'] } as unknown as Ajustes;
    expect(ordenarModulos(a, ['mercado', 'casa', 'finanzas']).modulos).toEqual(['mercado', 'finanzas', 'salud']);
  });
});

describe('lo de Finanzas', () => {
  const con = (x: Partial<DatosFinanzas> = {}) => ({ ...(ejemplo(HOY) as unknown as DatosFinanzas), movimientos: [], presupuestos: {}, metas: [], deudas: [], fijos: [], ...x });
  const mov = (id: string, monto: number, fecha: string) => ({ id, tipo: 'gasto' as const, monto, categoria: 'Mercado', fecha, nota: '' });
  const limite = { presupuestos: { Mercado: 100_000 } };

  it('un pago fijo se anota ahí mismo, con la fecha que le tocaba', () => {
    const d = con({ fijos: [{ id: 'f1', tipo: 'gasto', monto: 900_000, categoria: 'Vivienda', nota: 'Arriendo', cada: 'mes', desde: '2026-12-24', hasta: '', saltos: [] }] } as unknown as Partial<DatosFinanzas>);
    const [x, ...mas] = deFinanzas(d, HOY);
    expect([mas, x.que, x.boton, x.aviso]).toEqual([[], 'Arriendo', 'Anotar', 'Pagaste Arriendo']);
    const luego = x.hacer!(d);
    expect(luego.movimientos).toMatchObject([{ monto: 900_000, fijo: { id: 'f1', fecha: '2026-12-24' }, categoria: 'Vivienda' }]);
    expect(deFinanzas(luego, HOY)).toEqual([]);
    // El mismo toque otra vez no lo repite.
    expect(x.hacer!(luego).movimientos).toHaveLength(1);
  });
  it('un límite se dice el día que se pasa y el siguiente; después ya se sabe', () => {
    const pasado = (fecha: string) => recienPasados(con({ ...limite, movimientos: [mov('a', 90_000, '2026-12-10'), mov('b', 20_000, fecha)] } as Partial<DatosFinanzas>), HOY).map((p) => p.categoria);
    expect([pasado(HOY), pasado(AYER), pasado('2026-12-24')]).toEqual([['Mercado'], ['Mercado'], []]);
  });
  it('sin pasarse no dice nada, y al decirlo va en rojo y lleva al presupuesto', () => {
    expect(deFinanzas(con({ ...limite, movimientos: [mov('a', 100_000, HOY)] } as Partial<DatosFinanzas>), HOY)).toEqual([]);
    expect(deFinanzas(con({ ...limite, movimientos: [mov('a', 130_000, HOY)] } as Partial<DatosFinanzas>), HOY)).toMatchObject([{ que: 'Mercado se pasó de su límite', dato: 'Va en 130 %', mal: true, ir: { vista: 'presupuestos' } }]);
  });
});

describe('lo de Alimentación', () => {
  const plato = (receta: string, x = {}) => ({ receta, personas: 3, hecho: '', pedido: {}, ...x });
  const con = (menu: Record<string, unknown[]>, x = {}) => ({ ...ejemploComida(HOY, ALIMENTOS as never), version: 2, cocina: { menu, recetas: [], casa: {}, acabado: {}, personas: 2 }, ...x }) as unknown as DatosAlimentacion;

  // Lo que está al fuego se guarda en el celular: aquí, nada.
  beforeAll(() => void vi.stubGlobal('window', { localStorage: { getItem: () => null } }));
  afterAll(() => void vi.unstubAllGlobals());

  it('lo que toca cocinar lleva a cocinarlo; lo cocinado ya no sale', () => {
    expect(deAlimentacion(con({ [HOY]: [plato('ajiaco')] }), HOY)).toMatchObject([{ id: 'cocinar', boton: 'Cocinar', ir: { vista: 'cocinar' }, dato: expect.stringMatching(/, para 3$/) }]);
    expect(deAlimentacion(con({ [HOY]: [plato('ajiaco', { hecho: 'cocinado' })] }), HOY)).toEqual([]);
    expect(deAlimentacion(con({}), HOY)).toEqual([]);
  });
  it('lo que se deja listo la víspera se marca ahí mismo, y se puede devolver', () => {
    const d = con({ [MANANA]: [plato('frijoles'), plato('frijoles')] });
    const [x, ...mas] = deAlimentacion(d, HOY);
    expect([mas, x.que, x.dato]).toEqual([[], 'Dejar los fríjoles en agua', 'Esta noche, para mañana']);
    const luego = x.hacer!(d);
    expect(luego.cocina.menu[MANANA][0].listo).toBe(true);
    expect(sinCambioDeAlimentacion(luego, d, luego).cocina.menu[MANANA][0].listo).toBeFalsy();
  });
  it('sin los datos del cuerpo pregunta por dónde se entra; con ellos, no', async () => {
    expect(puertas(con({}, { cuerpo: null })).map((x) => x.vista)).toEqual(['cocina', undefined]);
    await ajustes.cargar();
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Lucía' }));
    expect(puertas(con({}))).toEqual([]);
    await ajustes.cambiar((a) => ({ ...a, nombre: '' }));
  });
});

describe('lo de Mercado', () => {
  const compras = (...dias: string[]) => dias.map((fecha, i) => ({ id: `c${i}`, fecha, lugar: '', total: 0, cosas: [] }));
  const con = (dias: string[], falta = true) => ({ ...(ejemploMercado(HOY, { lista: falta ? 'casa' : 'vacia' }) as DatosMercado), compras: compras(...dias) }) as unknown as DatosMercado;
  const cada = (n: number, ultima: string) => [3, 2, 1, 0].map((i) => sumarDias(ultima, -n * i));

  it('sale el día en que se suele mercar, y se calla a la semana', () => {
    const sale = (hace: number) => deMercado(con(cada(7, sumarDias(HOY, -hace))), HOY).length;
    expect([6, 7, 9, 14, 15].map(sale)).toEqual([0, 1, 1, 1, 0]);
  });
  it('sin nada en la lista, o sin saber cada cuánto, no dice nada', () => {
    expect([deMercado(con(cada(7, sumarDias(HOY, -7)), false), HOY), deMercado(con([AYER]), HOY)]).toEqual([[], []]);
  });
});

describe('lo de Casa', () => {
  it('«Listo» la deja hecha hoy, una sola vez, y se puede devolver', () => {
    const d = ejemploCasa('2026-12-25') as DatosCasa;
    const [x] = deCasa(d, HOY);
    expect([x.que, x.boton]).toEqual(['Lavar el tanque', 'Listo']);
    const luego = x.hacer!(d);
    const veces = (y: DatosCasa) => y.tareas.find((t) => t.id === x.id)!.veces;
    expect(veces(luego).at(-1)).toMatchObject({ fecha: HOY, quien: '', costo: 0 });
    expect(veces(x.hacer!(luego))).toHaveLength(veces(luego).length);
    expect(deCasa(luego, HOY).some((y) => y.id === x.id)).toBe(false);
    expect(sinCambioDeCasa(luego, d, luego)).toEqual(d);
  });
});

describe('lo de Almanaque', () => {
  const con = (...notas: unknown[]) => ({ version: 1, notas, pegada: HOY, sellos: {} }) as unknown as DatosAlmanaque;

  it('solo lo escrito a lápiz, que lo demás lo dice cada módulo; y lo que ya pasó no sale', () => {
    const d = con(nota('a', 'Llamar a Nubia', HOY), nota('b', 'Odontólogo', HOY, { hora: '15:00' }), nota('c', 'Desayuno', HOY, { hora: '08:00' }), nota('d', 'Otro día', MANANA));
    expect(deAlmanaque(d, HOY, '10:00').map((x) => [x.que, x.hora, enTexto(x.dato), x.aLapiz])).toEqual([['Odontólogo', '15:00', 'A las 3:00 p. m.', true], ['Llamar a Nubia', '', '', true]]);
  });
  it('«Listo» la tacha; y si la hoja de hoy ya se arrancó, no sale nada', () => {
    const d = con(nota('a', 'Llamar a Nubia', HOY));
    expect(deAlmanaque(deAlmanaque(d, HOY, '10:00')[0].hacer!(d), HOY, '10:00')).toEqual([]);
    expect(deAlmanaque({ ...(ejemploAlmanaque(HOY) as DatosAlmanaque), pegada: MANANA }, HOY, '10:00')).toEqual([]);
  });
});

describe('lo de Estantería', () => {
  it('lo que hay que devolver mañana va de último, y al devolverlo ya no sale', () => {
    const { cosas } = ejemploEstanteria(HOY) as DatosEstanteria;
    const con = (para: string) => ({ ...(ejemploEstanteria(HOY) as DatosEstanteria), cosas: [{ ...cosas[0], ajeno: { de: 'Biblioteca', para, vuelto: '' } }] }) as unknown as DatosEstanteria;
    expect([deEstanteria(con(MANANA), HOY)[0]?.deManana, deEstanteria(con(HOY), HOY)[0]?.deManana, deEstanteria(con(sumarDias(HOY, 2)), HOY)]).toEqual([true, undefined, []]);
    const d = con(AYER);
    const [x] = deEstanteria(d, HOY);
    expect(x.dato).toMatch(/^Se devolvía ayer/);
    expect(deEstanteria(x.hacer!(d), HOY)).toEqual([]);
  });
});

describe('lo de Salud', () => {
  const con = (x: Partial<DatosSalud>) => ({ ...(ejemploSalud(HOY) as unknown as DatosSalud), marcha: null, noches: [], citas: [], tomas: [], remedios: [], ...x }) as DatosSalud;
  const cita = (id: string, fecha: string, hora = '') => ({ id, fecha, hora, con: 'Medicina general', donde: '', nota: '' }) as unknown as DatosSalud['citas'][number];
  const ver = (d: DatosSalud, ahora = '10:00') => deSalud(d, HOY, ahora).map((x) => [x.que, enTexto(x.dato), x.hora ?? '', !!x.deManana]);

  it('las citas de hoy que faltan y las de mañana, sin decir con quién', () => {
    expect(ver(con({ citas: [cita('a', HOY, '15:00'), cita('b', HOY, '08:00'), cita('c', HOY), cita('d', MANANA, '09:00'), cita('e', sumarDias(HOY, 2))] }))).toEqual([
      ['Tienes una cita', 'A las 3:00 p. m.', '15:00', false], ['Tienes una cita', 'Hoy', '', false], ['Tienes una cita', 'Mañana a las 9:00 a. m.', '', true],
    ]);
  });
  it('lo que falta tomarse hoy, sin decir qué es. Lo que no es de todos los días no cuenta', () => {
    const uno = (id: string, x: object) => ({ id, nombre: 'Omeprazol', dice: '', alDia: 1, quedan: null, trae: 30, fecha: '', veces: 0, pedido: '', ...x }) as DatosSalud['remedios'][number];
    const dice = (...remedios: DatosSalud['remedios']) => ver(con({ remedios })).map(([que, dato]) => [que, dato]);
    const [falta, ya] = [uno('a', { alDia: 2 }), uno('b', { fecha: HOY, veces: 1 })];
    expect(dice(falta)).toEqual([['Lo que tomas hoy', 'Todavía no lo has marcado']]);
    expect(dice(falta, ya)).toEqual([['Lo que tomas hoy', 'Va 1 de 3']]);
    expect(dice({ ...falta, fecha: HOY, veces: 1 }, ya)).toEqual([['Lo que tomas hoy', 'Van 2 de 3']]);
    // Lo de ayer no cuenta para hoy.
    expect(dice(uno('c', { fecha: sumarDias(HOY, -1), veces: 1 }))).toHaveLength(1);
    expect([dice(ya), dice(uno('d', { dice: 'Si me duele' }), uno('e', { dice: 'Solo cuando haya alergia' }))]).toEqual([[], []]);
    expect(dice(uno('f', { dice: 'Una en ayunas' }), uno('g', { dice: 'Siempre con comida' }))).toHaveLength(1);
  });
  it('sin nada para hoy no dice nada', () => {
    expect(ver(con({}))).toEqual([]);
  });
});

describe('lo de Hábitos', () => {
  const con = (como: string) => ejemploHabitos(HOY, { como }) as DatosHabitos;
  it('dice si falta uno, si faltan varios o si ya está', () => {
    expect([porMarcar(con('todo'), HOY), porMarcar(con('hoy'), HOY), porMarcar(con('nada'), HOY)]).toEqual(['', 'Solo te faltan los hábitos.', '']);
    const d = con('todo');
    const [uno, ...mas] = d.habitos;
    expect(porMarcar({ ...d, habitos: [{ ...uno, hechos: {} }, ...mas] }, HOY)).toBe('Solo te falta un hábito.');
  });
  it('si no caben todos, los que faltan toman el puesto de los cumplidos, y los demás no se mueven', () => {
    const [uno] = con('todo').habitos;
    /** Una letra por hábito: en mayúscula, ya se cumplió. */
    const filas = (l: string) => delDia({ version: 1, habitos: [...l].map((x) => ({ ...uno, id: x.toLowerCase(), solo: '', hechos: x === x.toLowerCase() ? {} : { [HOY]: 99 }, vistos: {} })) } as DatosHabitos, HOY, HOY).filas;
    const salen = (l: string, antes = '') => losQueSalen(filas(l), 5, [...antes]).join('');
    // Al llegar: todos si caben; si no, los que faltan y, si sobra puesto, los cumplidos. Van en su orden.
    expect([salen(''), salen('aBc'), salen('aBcDe'), salen('ABcdefg'), salen('ABCdefg'), salen('abcdef'), salen('ABCDEFG')]).toEqual(['', 'abc', 'abcde', 'cdefg', 'adefg', 'abcd', 'abcde']);
    // Se cumple «b»: su puesto es del primero que no se ve. Si los que faltan ya caben, sale también el último.
    expect([salen('aBcdefg', 'abcd'), salen('aBcdef', 'abcd'), salen('aBcDefg', 'abcd'), salen('aBcde', 'abcde')]).toEqual(['aecd', 'aecdf', 'aecfg', 'abcde']);
    // Quieto el que ya está, aunque se desmarque uno que no se ve; si ya no caben, el último sale.
    expect([salen('aBCdef', 'aecdf'), salen('abcdef', 'aecdf'), salen('acde', 'abcde')]).toEqual(['aecdf', 'aecd', 'acde']);
  });
});

describe('las fichas', () => {
  it('cada módulo dice qué se anota en él y con qué sello, sin repetirse', () => {
    const anotan = MODULOS.map((m) => m.anota);
    expect(anotan.every((x) => /^[A-ZÁÉÍÓÚ]/.test(x) && x.length <= 20)).toBe(true);
    expect(new Set(anotan).size).toBe(anotan.length);
    expect(MODULOS.every((m) => m.sello)).toBe(true);
  });
});
