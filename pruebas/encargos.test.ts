import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo } from '../src/base/ajustes';
import { leerCajon } from '../src/base/almacen';
import { cambiarVarios, crearCajon } from '../src/base/cajon';
import type { Encargos, Recibe } from '../src/modulos/asuntos';
import { verCartelera } from '../src/modulos/cartelera';
import { encargar } from '../src/modulos/encargos';
import { ponerCuenta, ponerMovimiento, quitarCategoria } from '../src/modulos/finanzas/cambios';
import { saldo } from '../src/modulos/finanzas/cuentas';
import { finanzas } from '../src/modulos/finanzas/datos';
import { LARGO, PRINCIPAL, type DatosFinanzas } from '../src/modulos/finanzas/tipos';
import { cambiarCosa, marcar, terminar } from '../src/modulos/mercado/cambios';
import { mercado } from '../src/modulos/mercado/datos';
import { agregarRemedio, ponerCita, tomar } from '../src/modulos/salud/cambios';
import { guardarCompra, pagarCita, pedirEnMercado } from '../src/modulos/salud/conOtros';
import { pedida, porPagar } from '../src/modulos/salud/consulta';
import { salud } from '../src/modulos/salud/datos';
import { NADA } from '../src/modulos/salud/tipos';

/** Un módulo le pide a otro que anote algo. Se guarda en los dos o en ninguno, y se deshace sin tocar lo demás. */

const HOY = '2026-12-22';
/** Un módulo que no existe, para pedir. Guarda una lista de compras. */
type Compras = string[];
const compras = crearCajon<Compras>('compras-de-prueba', (x) => (Array.isArray(x) ? x : []));
const poner = (id: string) => (d: Compras) => [...d, id];
const quitar = (id: string) => (d: Compras) => d.filter((x) => x !== id);

const gasto = (cual: Partial<Encargos['gasto']> = {}): Encargos['gasto'] => ({ id: 'g', fecha: HOY, monto: 84_500, categoria: 'Mercado', nota: 'Plaza', cuenta: '', ...cual });
const enFinanzas = () => finanzas.valor().movimientos;

beforeEach(async () => {
  vi.stubGlobal('document', new EventTarget());
  await cambiarVarios(['ajustes', 'finanzas', 'mercado', 'salud', compras.clave], () => ({ ajustes: undefined, finanzas: undefined, mercado: undefined, salud: undefined, [compras.clave]: undefined }));
  await ajustes.cambiar((a) => ponerModulo(a, 'finanzas'));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('encargarle un gasto a Finanzas', () => {
  it('queda en los dos, y en Finanzas igual que si se hubiera escrito ahí', async () => {
    await encargar(compras, poner('c'), 'gasto', gasto());
    expect(compras.valor()).toEqual(['c']);
    expect(enFinanzas()).toEqual([{ id: 'g', tipo: 'gasto', monto: 84_500, categoria: 'Mercado', fecha: HOY, nota: 'Plaza' }]);
    expect(saldo(finanzas.valor(), HOY)).toBe(-84_500);
    // También en el celular, no solo en la pantalla.
    expect((await leerCajon('finanzas'))!.valor).toEqual(finanzas.valor());
    expect((await leerCajon(compras.clave))!.valor).toEqual(['c']);
    // Y quien lo pidió lo encuentra en la cartelera.
    expect(verCartelera('movimientos')!.map((m) => m.id)).toEqual(['g']);
  });

  it('usa la categoría como está escrita allá, y si no está la deja como vino', async () => {
    await encargar(compras, poner('a'), 'gasto', gasto({ id: 'a', categoria: 'mercado' }));
    await finanzas.cambiar((d) => quitarCategoria(d, 'gasto', 'Mercado'));
    await encargar(compras, poner('b'), 'gasto', gasto({ id: 'b' }));
    expect(enFinanzas().map((m) => m.categoria)).toEqual(['Mercado', 'Mercado']);
  });

  it('sale de la cuenta escogida; la principal, y una que ya no está, son la de siempre', async () => {
    await finanzas.cambiar((d) => ponerCuenta(d, { id: 'nequi', nombre: 'Nequi', clase: 'ahorro' }));
    for (const cuenta of ['nequi', PRINCIPAL, 'ya-no-está', '']) await encargar(compras, poner(cuenta), 'gasto', gasto({ id: `de-${cuenta}`, cuenta, monto: 1000 }));
    expect(enFinanzas().map((m) => m.cuenta)).toEqual(['nequi', undefined, undefined, undefined]);
    expect([saldo(finanzas.valor(), HOY, 'nequi'), saldo(finanzas.valor(), HOY, PRINCIPAL)]).toEqual([-1000, -3000]);
    expect(verCartelera('movimientos')!.map((m) => m.cuenta)).toEqual(['nequi', PRINCIPAL, PRINCIPAL, PRINCIPAL]);
    expect(verCartelera('cuentas')!.map((c) => [c.id, c.nombre, c.clase])).toEqual(finanzas.valor().cuentas.map((c) => [c.id, c.nombre, c.clase]));
  });

  it('la nota no pasa de lo que cabe allá', async () => {
    await encargar(compras, poner('c'), 'gasto', gasto({ nota: `  Plaza   de ${'mercado '.repeat(40)}` }));
    expect(enFinanzas()[0].nota).toMatch(/^Plaza de mercado/);
    expect(enFinanzas()[0].nota).toHaveLength(LARGO.nota);
  });
});

describe('pedirle a Mercado lo que falta', () => {
  const pedir = (lista: string) => encargar(compras, poner('c'), 'porComprar', { id: 'p', lista });
  const enLista = () => mercado.valor().cosas.filter((c) => c.lista).map((c) => [c.nombre, c.cantidad, c.unidad, c.nota]);
  beforeEach(() => ajustes.cambiar((a) => ponerModulo(a, 'mercado')));

  it('queda como si se hubiera escrito allá, cada cosa en su pasillo', async () => {
    await pedir('Frutas y verduras:\n2 libras de papa\n3 tomate\nOtras cosas:\ngarbanzos');
    expect(mercado.valor().cosas.map((c) => [c.nombre, c.pasillo, c.cantidad, c.unidad, c.lista])).toEqual([
      ['Papa', 'verduras', 2, 'lb', 'falta'], ['Tomate', 'verduras', 3, '', 'falta'], ['Garbanzos', 'despensa', 0, 'lb', 'falta'],
    ]);
    expect((await leerCajon('mercado'))!.valor).toEqual(mercado.valor());
  });

  it('se suma a lo que ya estaba, en la unidad que tenía; lo que no se puede sumar queda en la nota', async () => {
    await pedir('1 kilo de papa\n1 bolsa de arroz\n2 tomate\ncilantro (fresco)');
    await pedir('1 libra de papa\n1 libra de arroz\n3 tomate\ncilantro');
    expect(enLista()).toEqual([['Papa', 1.5, 'kg', ''], ['Arroz', 1, 'bolsa', '1\u00a0libra'], ['Tomate', 5, '', ''], ['Cilantro', 0, 'atado', 'fresco']]);
  });

  it('lo que ya iba en la bolsa vuelve a faltar, y lo que se había comprado empieza de cero', async () => {
    await pedir('2 libras de papa\n2 tomate');
    const [papa, tomate] = mercado.valor().cosas;
    await mercado.cambiar((d) => cambiarCosa(marcar(d, papa.id, true), tomate.id, { lista: '', precio: 500 }));
    await pedir('1 libra de papa\n1 tomate');
    expect(mercado.valor().cosas.map((c) => [c.nombre, c.cantidad, c.precio, c.lista])).toEqual([['Papa', 3, 0, 'falta'], ['Tomate', 1, 500, 'falta']]);
  });

  it('deshacerlo deja la lista como estaba, sin tocar lo que se hizo después', async () => {
    await pedir('1 libra de papa');
    const antes = mercado.valor().cosas;
    const deshacer = await encargar(compras, poner('d'), 'porComprar', { id: 'q', lista: '2 libras de papa\nleche' });
    expect(enLista().map(([n, c]) => [n, c])).toEqual([['Papa', 3], ['Leche', 0]]);
    await mercado.cambiar((d) => ({ ...d, cosas: [...d.cosas, { ...antes[0], id: 'pan', nombre: 'Pan' }] }));
    await deshacer(quitar('d'));
    expect(mercado.valor().cosas).toEqual([...antes, { ...antes[0], id: 'pan', nombre: 'Pan' }]);
    expect(compras.valor()).toEqual(['c']);
  });
});

describe('lo del médico, en Mercado y en Finanzas', () => {
  const remedios = () => salud.valor().remedios;
  const comprarTodo = (fecha = HOY) => mercado.cambiar((d) => terminar(d, { id: `compra ${fecha}`, fecha, lugar: '', total: 1, cosas: d.cosas.filter((c) => c.lista) }));
  beforeEach(async () => {
    await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'mercado'), 'salud'));
    await salud.cambiar(() => NADA);
  });

  it.each([
    ['Loratadina 10 mg', 'Loratadina 10 mg'],
    ['Losartán 50 mg / hidroclorotiazida 12,5 mg', 'Losartán 50 mg / hidroclorotiazida 12 5 mg'],
    ['Vitamina C y zinc', 'Vitamina C y zinc'],
    ['Amoxicilina + ácido clavulánico (875)', 'Amoxicilina ácido clavulánico 875'],
    ['Vitamina D 2.000 UI', 'Vitamina D 2.000 UI'],
  ])('«%s» queda en la lista como una sola cosa, y al comprarla Salud se entera', async (nombre, queda) => {
    await salud.cambiar((d) => agregarRemedio(d, { nombre, dice: '', alDia: 1, quedan: 3 }));
    await pedirEnMercado(remedios()[0], HOY);
    expect(mercado.valor().cosas.map((c) => [c.nombre, c.cantidad, c.unidad, c.nota, c.lista])).toEqual([[queda, 1, 'caja', '', 'falta']]);
    const esta = () => pedida(remedios()[0], verCartelera('comprado'), HOY);
    expect([remedios()[0].pedido, esta()]).toEqual([HOY, 'falta']);
    await comprarTodo();
    expect(esta()).toBe('comprada');
  });

  it('deshacer lo quita de la lista, y no devuelve lo que se tomó entretanto', async () => {
    await salud.cambiar((d) => agregarRemedio(d, { nombre: 'Loratadina', dice: '', alDia: 1, quedan: 3 }));
    const deshacer = await pedirEnMercado(remedios()[0], HOY);
    await salud.cambiar((d) => tomar(d, remedios()[0].id, HOY));
    await deshacer();
    expect(mercado.valor().cosas).toEqual([]);
    expect(remedios()[0]).toMatchObject({ pedido: '', quedan: 2, veces: 1 });
  });

  it('lo que costó queda en Finanzas sin decir qué se compró ni con quién fue la cita', async () => {
    await salud.cambiar((d) => ponerCita(agregarRemedio(d, { nombre: 'Loratadina', dice: '', alDia: 1, quedan: 3 }), 'c', { que: 'Psicología', fecha: '2026-12-21', hora: '', donde: 'Sede norte' }));
    const [{ id }] = remedios();
    const deshacer = await guardarCompra(id, 20, HOY, { costo: 18_000, cuenta: PRINCIPAL });
    expect(remedios()[0]).toMatchObject({ quedan: 23, trae: 20 });
    await pagarCita(salud.valor().citas[0], { costo: 4_700, cuenta: null });
    expect(porPagar(salud.valor(), HOY, '12:00')).toBeUndefined();
    expect(enFinanzas().map((m) => [m.fecha, m.monto, m.categoria, m.nota])).toEqual([[HOY, 18_000, 'Salud', 'Droguería'], ['2026-12-21', 4_700, 'Salud', 'Cita médica']]);
    expect(JSON.stringify(enFinanzas())).not.toMatch(/Loratadina|Psicología|norte/);
    await deshacer();
    expect([remedios()[0].quedan, enFinanzas().map((m) => m.nota)]).toEqual([3, ['Cita médica']]);
    // Sin decir cuánto costó, no hay gasto.
    await guardarCompra(id, 30, HOY, null);
    expect([remedios()[0].quedan, enFinanzas().length]).toEqual([33, 1]);
  });
});

describe('o en los dos, o en ninguno', () => {
  const nadaCambio = async () => {
    expect(compras.valor()).toEqual(['era']);
    expect(enFinanzas().map((m) => m.id)).toEqual(['era']);
    expect((await leerCajon(compras.clave))!.valor).toEqual(['era']);
    expect(((await leerCajon('finanzas'))!.valor as DatosFinanzas).movimientos).toHaveLength(1);
  };
  beforeEach(async () => {
    await compras.cambiar(() => ['era']);
    await finanzas.cambiar((d) => ponerMovimiento(d, { id: 'era', tipo: 'gasto', monto: 1, categoria: 'Otros', fecha: HOY, nota: '' }));
  });

  it('si falla lo propio', async () => {
    await expect(encargar(compras, () => { throw new Error('falla a propósito'); }, 'gasto', gasto())).rejects.toThrow('a propósito');
    await nadaCambio();
  });

  it('si falla el que recibe', async () => {
    const { MODULOS } = await import('../src/modulos/catalogo');
    const recibe = MODULOS.find((m) => m.id === 'finanzas')!.recibe as Recibe<DatosFinanzas>;
    const falla = vi.spyOn(recibe.gasto!, 'anotar').mockImplementation(() => { throw new Error('falla a propósito'); });
    await expect(encargar(compras, poner('c'), 'gasto', gasto())).rejects.toThrow('a propósito');
    falla.mockRestore();
    await nadaCambio();
  });

  it('si no hay quien lo reciba', async () => {
    await ajustes.cambiar((a) => ({ ...a, modulos: [] }));
    await expect(encargar(compras, poner('c'), 'gasto', gasto())).rejects.toThrow('gasto');
    await nadaCambio();
  });
});

describe('deshacerlo', () => {
  it('quita solo eso: lo que se anotó después se queda, en los dos', async () => {
    const deshacer = await encargar(compras, poner('c'), 'gasto', gasto());
    await compras.cambiar(poner('después'));
    await finanzas.cambiar((d) => ponerMovimiento(d, { id: 'después', tipo: 'gasto', monto: 2000, categoria: 'Transporte', fecha: HOY, nota: '' }));
    await deshacer(quitar('c'));
    expect(compras.valor()).toEqual(['después']);
    expect(enFinanzas().map((m) => m.id)).toEqual(['después']);
  });

  it('si allá ya lo habían borrado, no pasa nada', async () => {
    const deshacer = await encargar(compras, poner('c'), 'gasto', gasto());
    await finanzas.cambiar((d) => ({ ...d, movimientos: [] }));
    await deshacer(quitar('c'));
    expect([compras.valor(), enFinanzas()]).toEqual([[], []]);
  });
});
