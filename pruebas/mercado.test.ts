import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo } from '../src/base/ajustes';
import { leerCajon } from '../src/base/almacen';
import { cambiarVarios, DatosMasNuevos } from '../src/base/cajon';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import type { Asuntos } from '../src/modulos/asuntos';
import { ponerCuenta } from '../src/modulos/finanzas/cambios';
import { finanzas } from '../src/modulos/finanzas/datos';
import { agregar, cambiarCosa, marcar, quitarCompra, repetir, sacar, terminar } from '../src/modulos/mercado/cambios';
import { enTexto } from '../src/modulos/mercado/compartir';
import { guardarCompra } from '../src/modulos/mercado/conFinanzas';
import { cuentas, enLaLista, porPasillo, precioDe } from '../src/modulos/mercado/cuentas';
import { mercado } from '../src/modulos/mercado/datos';
import { sinCambio } from '../src/modulos/mercado/deshacer';
import { aMedias, entender } from '../src/modulos/mercado/entender';
import { ficha } from '../src/modulos/mercado/ficha';
import { juntar } from '../src/modulos/mercado/juntar';
import { estaVacio, leerMercado } from '../src/modulos/mercado/leer';
import { cuanto, enOtraUnidad, pasilloDe, seguida, UNIDADES } from '../src/modulos/mercado/pasillos';
import { raiz } from '../src/modulos/mercado/raiz';
import { deTodasLasCasas, IGUALES, loDeSiempre, loQueMasComes, SE_COMPRA } from '../src/modulos/mercado/sugerencias';
import { buscarEnSurtido, ES_LO_MISMO, esDelSurtido, TODO } from '../src/modulos/mercado/surtido';
import type { Compra, Cosa, DatosMercado, Unidad } from '../src/modulos/mercado/tipos';
import { ejemploMercado } from './ejemplo.mjs';

const HOY = '2026-12-24';
const cosa = (nombre: string, x: Partial<Cosa> = {}): Cosa => ({ id: `id-${nombre}`, nombre, pasillo: 'verduras', cantidad: 0, unidad: '', precio: 0, nota: '', lista: '', ...x });
const compra = (id: string, fecha: string, cosas: Partial<Cosa>[] = [], x: Partial<Compra> = {}): Compra => ({
  id, fecha, lugar: 'Plaza', total: 10_000, cosas: cosas.map((c) => ({ nombre: 'Tomate', pasillo: 'verduras', cantidad: 1, unidad: 'lb', precio: 2000, ...c })), ...x,
});
const datos = (cosas: Cosa[] = [], compras: Compra[] = []): DatosMercado => ({ version: 1, cosas, compras });
const NADA = datos();
const buscar = (d: DatosMercado, nombre: string) => d.cosas.find((c) => c.nombre === nombre);
const sinEspacioFijo = (t: string) => t.replaceAll('\u00a0', ' ');

/** «Arroz, 2 libras, $4600 (nota)»: lo que se entendió, en un renglón. */
const enCorto = (texto: string, mias: readonly Cosa[] = []) =>
  entender(texto, mias).map((e) => [e.nombre, sinEspacioFijo(cuanto(e.cantidad, e.unidad)), precioDe(e) && `$${precioDe(e)}`].filter(Boolean).join(', ') + (e.nota ? ` (${e.nota})` : ''));

describe('entender lo que se escribe', () => {
  it.each([
    // Lo que dice la Tienda que se puede escribir.
    ['2 libras de arroz, leche y huevos', ['Arroz, 2 libras', 'Leche', 'Huevos']],
    ['2 libras de arroz, leche x4 y media docena de huevos', ['Arroz, 2 libras', 'Leche, 4 bolsas', 'Huevos, ½ docena']],
    // Cuánto: antes, después, pegado y con palabras.
    ['tomate 2lb', ['Tomate, 2 libras']],
    ['2lb tomate', ['Tomate, 2 libras']],
    ['leche: 2', ['Leche, 2 bolsas']],
    ['leche - 2', ['Leche, 2 bolsas']],
    ['2 x leche', ['Leche, 2 bolsas']],
    ['arroz x libra', ['Arroz, 1 libra']],
    ['un par de aguacates', ['Aguacate, 2']],
    ['2 o 3 aguacates', ['Aguacate, 3']],
    ['libra y media de queso', ['Queso, 1½ libras']],
    ['queso libra y media', ['Queso, 1½ libras']],
    ['libra y media queso', ['Queso, 1½ libras']],
    ['una y media libras de queso', ['Queso, 1½ libras']],
    ['1 1/2 libras de carne molida', ['Carne molida, 1½ libras']],
    ['1½ kilos de papa', ['Papa, 1½ kilos']],
    ['1,5 kg de papa', ['Papa, 1½ kilos']],
    ['dos y media libras de carne', ['Carne, 2½ libras']],
    ['un cuarto de libra de jamón', ['Jamón, ¼ libra']],
    ['3/4 de kilo de carne', ['Carne, ¾ kilo']],
    ['½ pollo', ['Pollo, ½']],
    ['1.500 gramos de carne', ['Carne, 1.500 gramos']],
    ['crema de leche 250ml', ['Crema de leche, 250 mililitros']],
    ['huevos (una cubeta)', ['Huevos, 1 cubeta']],
    ['papel higiénico x 12 rollos', ['Papel higiénico, 12 rollos']],
    // Sueltas, o en lo que casi siempre vienen.
    ['12 huevos', ['Huevos, 12']],
    ['3 tomates', ['Tomate, 3']],
    ['5 arepas', ['Arepas, 5']],
    ['3 atunes', ['Atún, 3 latas']],
    // Un número que es del nombre.
    ['pañales etapa 3', ['Pañales etapa 3']],
    ['pañales etapa 3 x50', ['Pañales etapa 3, 50']],
    ['agua de 5 litros', ['Agua de 5 litros']],
    ['gaseosa 1.5', ['Gaseosa 1.5']],
    ['7 up', ['7 up']],
    ['vitamina K', ['Vitamina K']],
    // Las bolsas también se compran.
    ['2 bolsas de basura', ['Bolsas de basura, 2']],
    ['3 paquetes de bolsas de basura', ['Bolsas de basura, 3 paquetes']],
    ['bolsas de basura, 2 paquetes', ['Bolsas de basura, 2 paquetes']],
    ['caja de leche x2', ['Leche, 2 cajas']],
    ['7 up x2', ['7 up, 2']],
    // A cómo.
    ['tomate a 2.900 la libra', ['Tomate, $2900']],
    ['2 libras de tomate a 2.900', ['Tomate, 2 libras, $5800']],
    ['2 kilos de tomate a 2.900 la libra', ['Tomate, 2 kilos, $11600']],
    ['arroz 5 libras 11.500', ['Arroz, 5 libras, $11500']],
    ['4 leches a 4.200', ['Leche, 4 bolsas, $16800']],
    ['4 leches 16.800', ['Leche, 4 bolsas, $16800']],
    ['500 gramos de queso a 10.900 la libra', ['Queso, 500 gramos, $10900']],
    ['pan $ 3.500', ['Pan, $3500']],
    ['pan a 3 mil', ['Pan, $3000']],
    ['2 mil de pan', ['Pan, $2000']],
    ['$5.000 de cilantro', ['Cilantro, $5000']],
    // La nota.
    ['banano, 3 libras (que no estén maduros)', ['Banano, 3 libras (que no estén maduros)']],
    ['tomate (maduros) a 2.300', ['Tomate, $2300 (maduros)']],
    ['cebolla (roja, grande), ajo', ['Cebolla (roja, grande)', 'Ajo']],
    // Lo de después de la coma, si solo dice cuánto, es de lo anterior.
    ['banano, 3 libras, 5.400', ['Banano, 3 libras, $5400']],
    // Una o dos cosas.
    ['leche y pan', ['Leche', 'Pan']],
    ['sal y pimienta', ['Sal', 'Pimienta']],
    ['leche y medio kilo de carne', ['Leche', 'Carne, ½ kilo']],
    ['arroz 2 libras y media docena de huevos', ['Arroz, 2 libras', 'Huevos, ½ docena']],
    ['yogur de fresa y banano', ['Yogur de fresa y banano']],
    ['yogur de fresa y 2 panes', ['Yogur de fresa', 'Pan, 2']],
    ['yogur de fresa y banano, 3', ['Yogur de fresa y banano, 3']],
    ['leche, huevos, y pan', ['Leche', 'Huevos', 'Pan']],
    ['banano, 3 libras y leche', ['Banano, 3 libras', 'Leche']],
    ['pollo (para la sopa y el arroz), pan', ['Pollo (para la sopa y el arroz)', 'Pan']],
    ['leche, 2 leches', ['Leche, 2 bolsas']],
    // Como se habla.
    ['hay que comprar unos limones', ['Limón']],
    ['nos falta café', ['Café']],
    // Otra palabra para lo mismo, y lo que nadie conoce: queda como se escribió.
    ['frijol', ['Fríjoles']],
    ['maicena', ['Maicena']],
    ['tornillos para la mesa', ['Tornillos para la mesa']],
    // A medio escribir no se inventa nada.
    ['2', []],
    ['2 libras de', []],
    ['leche y', ['Leche']],
    ['leche y 2', ['Leche']],
    ['arroz con', ['Arroz']],
    ['tomate (ma', ['Tomate (ma)']],
    ['tomate a 2.', ['Tomate, $2']],
    [' , ;\n', []],
  ])('%s', (texto, sale) => expect(enCorto(texto)).toEqual(sale));

  it('sabe en qué pasillo va cada cosa', () => {
    const pasillo = (t: string) => pasilloDe(entender(t)[0].pasillo).corto;
    expect(['tomates', 'pechuga', 'leche sin lactosa', 'lentejas', 'pan de queso', 'jugo de mora', 'shampoo', 'comida del gato'].map(pasillo)).toEqual([
      'Verduras', 'Carnes', 'Lácteos', 'Despensa', 'Panadería', 'Bebidas', 'Aseo', 'Otros',
    ]);
    // Por de qué es, si no se conoce lo primero.
    expect(['racimo de uvas', 'six de cerveza', 'tornillos'].map(pasillo)).toEqual(['Verduras', 'Bebidas', 'Otros']);
  });

  it('una lista pegada de WhatsApp queda igual, con una cosa por renglón', () => {
    expect(enCorto('Lista de mercado 24 dic\n\n*Frutas:*\n- 3 libras de banano\n- borojó\n\nCarnes:\n• pollo\n[ ] chorizo\n1. leche\n2) pan')).toEqual(['Banano, 3 libras', 'Borojó', 'Pollo', 'Chorizo', 'Leche', 'Pan']);
    // Lo que no se conoce va en el pasillo del título que tiene encima.
    expect(entender('Frutas:\n- borojó\n- tornillos\nVarios:\n- cuerda').map((e) => e.pasillo)).toEqual(['verduras', 'verduras', 'otros']);
    expect(enCorto('[24/12, 9:15 a. m.] Mamá: leche\n[24/12, 9:16 a. m.] Mamá: 2 panes')).toEqual(['Leche', 'Pan, 2']);
    expect(enCorto('24/12/26, 9:15 a. m. - Mamá: leche y pan')).toEqual(['Leche', 'Pan']);
    expect(enCorto('Para el asado: carne, chorizo y arepas')).toEqual(['Carne', 'Chorizo', 'Arepas']);
    expect(enCorto('Lista para el asado: carne y chorizo')).toEqual(['Carne', 'Chorizo']);
  });

  it('lo que ya se ha comprado manda: su nombre, cómo se pide y a cómo es', () => {
    const mias = [cosa('Leche', { pasillo: 'lacteos', unidad: 'bolsa', precio: 4200 }), cosa('Tomate chonto', { unidad: 'lb', precio: 2900 }), cosa('Arepas', { pasillo: 'panaderia', unidad: 'paquete', precio: 3800 })];
    expect(enCorto('4 leches', mias)).toEqual(['Leche, 4 bolsas, $16800']);
    expect(enCorto('TOMATES CHONTOS 1 kilo', mias)).toEqual(['Tomate chonto, 1 kilo, $5800']);
    expect(enCorto('2 arepas', mias)).toEqual(['Arepas, 2 paquetes, $7600']);
    expect(enCorto('leche a 4.500', mias)).toEqual(['Leche, $4500']);
    // De libras a unidades no se sabe a cómo sale.
    expect(enCorto('3 tomates chontos', mias)).toEqual(['Tomate chonto, 3']);
    expect(entender('leche', mias)[0].id).toBe('id-Leche');
  });

  it('lo que va por gramos, si no se dice cuánto, es lo mismo de la última vez', () => {
    const mias = [cosa('Jamón', { pasillo: 'carnes', unidad: 'g', cantidad: 250, precio: 32 })];
    expect(enCorto('jamón', mias)).toEqual(['Jamón, 250 gramos, $8000']);
    expect(enCorto('jamón 500 g', mias)).toEqual(['Jamón, 500 gramos, $16000']);
    expect(precioDe(buscar(agregar(datos(mias), [{ ...mias[0], cantidad: 0 }]), 'Jamón')!)).toBe(8000);
  });

  it('un nombre larguísimo o raro no lo daña', () => {
    expect(entender('ñ'.repeat(300))[0].nombre).toHaveLength(60);
    expect(entender('leche, '.repeat(700))).toHaveLength(1);
    expect(enCorto('🍅 tomate, leche ✅')).toEqual(['Tomate', 'Leche']);
    expect(() => entender('((( , ))) a b / $$ x x x 1/0 y y e e : : -')).not.toThrow();
  });

  it.each([
    ['leche, 2 libras de to', 'leche, 2 libras de ', 'to'],
    ['leche\nto', 'leche\n', 'to'],
    // La «y» se vuelve coma: lo que se toca es otra cosa.
    ['yogur de fresa y ban', 'yogur de fresa, ', 'ban'],
    ['leche y 2 libras de to', 'leche y 2 libras de ', 'to'],
    // Ya se dijo el nombre, o todavía no se empieza.
    ['leche, ', 'leche, ', ''],
    ['tomate 2', 'tomate 2', ''],
    ['tomate a 2.300', 'tomate a 2.300', ''],
    ['tomate (mad', 'tomate (mad', ''],
    ['', '', ''],
  ])('lo que se está escribiendo de última en «%s»', (texto, antes, nombre) => expect(aMedias(texto)).toEqual({ antes, nombre }));
});

describe('el surtido', () => {
  it('no repite nada, y todo se encuentra por su nombre', () => {
    expect(TODO.length).toBeGreaterThan(250);
    expect(new Set(TODO.map((x) => raiz(x.nombre))).size).toBe(TODO.length);
    for (const x of TODO) {
      expect(esDelSurtido(x.nombre), x.nombre).toBe(x);
      expect(UNIDADES, x.nombre).toHaveProperty([x.unidad]);
      expect(entender(x.nombre)[0], x.nombre).toMatchObject({ nombre: x.nombre, pasillo: x.pasillo, unidad: x.unidad });
    }
  });

  it('las otras palabras llevan a algo que sí está', () => {
    const nombres = new Set(TODO.map((x) => x.nombre));
    for (const [palabra, es] of Object.entries(ES_LO_MISMO)) {
      expect(nombres, palabra).toContain(es);
      expect(esDelSurtido(palabra), palabra).toBeDefined();
    }
  });

  it('lo que se come lleva a algo que se compra, y sus nombres son los de Alimentación', () => {
    const comidas = new Set(ALIMENTOS.map((a) => a.nombre));
    const nombres = new Set(TODO.map((x) => x.nombre));
    for (const [come, compra] of SE_COMPRA) {
      expect(comidas, come).toContain(come);
      expect(nombres, compra).toContain(compra);
    }
    for (const n of IGUALES) {
      expect(comidas, n).toContain(n);
      expect(buscarEnSurtido(n), n).toBeDefined();
    }
  });
});

describe('cuánto y a cómo', () => {
  it('pasa el precio de una medida a otra, si se puede saber', () => {
    expect(enOtraUnidad(2900, 'lb', 'kg')).toBe(5800);
    expect(enOtraUnidad(5800, 'kg', 'lb')).toBe(2900);
    expect(enOtraUnidad(10_900, 'lb', 'g') * 250).toBe(5450);
    expect(enOtraUnidad(4000, 'L', 'ml') * 500).toBe(2000);
    expect(enOtraUnidad(4200, 'bolsa', 'bolsa')).toBe(4200);
    expect([enOtraUnidad(4200, 'bolsa', 'L'), enOtraUnidad(2900, 'lb', ''), enOtraUnidad(2900, 'lb', 'ml')]).toEqual([0, 0, 0]);
  });

  it('«más» y «menos» van a lo que sigue, y se devuelven por donde vinieron', () => {
    const suben = (u: Unidad, desde: number, veces: number) => Array.from({ length: veces }).reduce<number[]>((l) => [...l, seguida(l.at(-1)!, u, 1)], [desde]);
    expect(suben('lb', 0.25, 6)).toEqual([0.25, 0.5, 1, 1.5, 2, 2.5, 3]);
    expect(suben('', 1, 3)).toEqual([1, 2, 3, 4]);
    expect(suben('g', 250, 2)).toEqual([250, 300, 350]);
    for (const [u, l] of [['lb', suben('lb', 0.25, 7)], ['', suben('', 1, 4)], ['g', suben('g', 50, 4)]] as const) expect(l.slice(1).map((n) => seguida(n, u, -1))).toEqual(l.slice(0, -1));
    // Abajo se queda quieto.
    expect([seguida(0.25, 'lb', -1), seguida(1, '', -1), seguida(50, 'g', -1)]).toEqual([0.25, 1, 50]);
  });

  it('lo dice como se dice', () => {
    expect(([[2, 'lb'], [1, 'lb'], [0.5, 'lb'], [1.5, 'kg'], [3, ''], [0, 'lb'], [1500, 'g'], [2.3, 'lb']] as [number, Unidad][]).map(([n, u]) => sinEspacioFijo(cuanto(n, u)))).toEqual([
      '2 libras', '1 libra', '½ libra', '1½ kilos', '3', '', '1.500 gramos', '2,3 libras',
    ]);
  });

  it('suma la lista, lo que ya se lleva y lo que no tiene precio', () => {
    const d = datos([cosa('Arroz', { cantidad: 5, unidad: 'lb', precio: 2300, lista: 'falta' }), cosa('Leche', { cantidad: 0, precio: 4200, lista: 'lleva' }), cosa('Ajo', { lista: 'falta' }), cosa('Sal', { precio: 1500 })]);
    expect(cuentas(d)).toMatchObject({ total: 15_700, llevasPlata: 4200, sinPrecio: 1 });
    expect(cuentas(d).faltan.map((c) => c.nombre)).toEqual(['Arroz', 'Ajo']);
  });
});

describe('cambiar la lista', () => {
  const con = (texto: string, d = NADA) => agregar(d, entender(texto, d.cosas));

  it('agrega, y si ya estaba no la repite: cambia lo que se dijo', () => {
    let d = con('2 libras de tomate, leche');
    d = con('tomate 3 libras (maduros)', d);
    expect(d.cosas.map((c) => [c.nombre, c.cantidad, c.nota, c.lista])).toEqual([['Tomate', 3, 'maduros', 'falta'], ['Leche', 0, '', 'falta']]);
    // Decir solo el nombre no le quita lo que ya se había dicho.
    expect(buscar(con('tomates', d), 'Tomate')).toEqual(buscar(d, 'Tomate'));
    expect(NADA.cosas).toEqual([]);
  });

  it('lo que se sugiere no guarda por qué se sugirió', () => {
    const [s] = [{ ...entender('leche')[0], porque: 'hace 9 días' }];
    expect(Object.keys(agregar(NADA, [s]).cosas[0]).toSorted()).toEqual(['cantidad', 'id', 'lista', 'nombre', 'nota', 'pasillo', 'precio', 'unidad']);
  });

  it('lo que vuelve a la lista trae su precio, sin la nota de la otra vez', () => {
    const d = datos([cosa('Tomate', { unidad: 'lb', precio: 2900, nota: 'maduros' }), cosa('Ajo', { lista: 'falta' })]);
    expect(con('1 kilo de tomate', d).cosas).toEqual([cosa('Ajo', { lista: 'falta' }), cosa('Tomate', { cantidad: 1, unidad: 'kg', precio: 5800, lista: 'falta' })]);
  });

  it('marcar y devolver', () => {
    const d = con('leche, pan');
    const id = buscar(d, 'Leche')!.id;
    expect(buscar(marcar(d, id, true), 'Leche')!.lista).toBe('lleva');
    expect(marcar(marcar(d, id, true), id, false)).toEqual(d);
  });

  it('lo que se escribió mal se olvida al quitarlo; lo que ya se ha comprado, no', () => {
    const d = { ...con('lehce, leche a 4.200, pan'), compras: [compra('c', '2026-12-01', [{ nombre: 'Pan' }])] };
    const quitar = (n: string) => sacar(d, buscar(d, n)!.id);
    expect(buscar(quitar('Lehce'), 'Lehce')).toBeUndefined();
    expect(buscar(quitar('Leche'), 'Leche')).toMatchObject({ lista: '', precio: 4200 });
    expect(buscar(quitar('Pan'), 'Pan')).toMatchObject({ lista: '' });
    expect(sacar(d, 'no-está')).toBe(d);
  });

  it('si el nombre nuevo es el de otra que ya se conocía, queda una sola', () => {
    const d = datos([cosa('Lehce', { lista: 'falta' }), cosa('Leche', { precio: 4200 }), cosa('Pan', { lista: 'falta' })]);
    expect(cambiarCosa(d, 'id-Lehce', { nombre: 'Leches', precio: 4500 }).cosas.map((c) => [c.id, c.nombre, c.precio])).toEqual([['id-Lehce', 'Leches', 4500], ['id-Pan', 'Pan', 0]]);
    expect(cambiarCosa(d, 'id-Lehce', { precio: 100 }).cosas).toHaveLength(3);
  });

  it('terminar vacía la bolsa y deja lo que no se consiguió', () => {
    const d = datos([cosa('Leche', { lista: 'lleva', cantidad: 2, precio: 4200, nota: 'fría' }), cosa('Pan', { lista: 'falta' })]);
    const quedo = terminar(d, compra('c', HOY));
    expect(quedo.cosas).toEqual([cosa('Leche', { cantidad: 2, precio: 4200 }), cosa('Pan', { lista: 'falta' })]);
    expect(quedo.compras.map((c) => c.id)).toEqual(['c']);
    expect(quitarCompra(quedo, 'c').compras).toEqual([]);
  });

  it('repetir una compra trae lo mismo, con los precios de ahora y sin tocar lo que ya está en la lista', () => {
    const c = compra('c', '2026-11-01', [{ nombre: 'Tomate', cantidad: 2, precio: 2000 }, { nombre: 'Leche', cantidad: 4, unidad: 'bolsa', precio: 3900 }, { nombre: 'Sal', cantidad: 0, unidad: '', precio: 1500 }]);
    const d = datos([cosa('Tomate', { unidad: 'kg', precio: 5800 }), cosa('Leche', { cantidad: 1, unidad: 'bolsa', precio: 4200, lista: 'lleva' })], [c]);
    const quedo = repetir(d, c);
    expect(enLaLista(quedo).map((x) => [x.nombre, x.cantidad, x.unidad, x.precio, x.lista])).toEqual([['Leche', 1, 'bolsa', 4200, 'lleva'], ['Tomate', 2, 'lb', 2900, 'falta'], ['Sal', 0, '', 1500, 'falta']]);
  });

  it('deshacer devuelve solo eso: lo que se anotó entretanto se queda', () => {
    const antes = con('leche, pan');
    const despues = marcar(antes, buscar(antes, 'Pan')!.id, true);
    const entretanto = con('ajo', despues);
    const vuelto = sinCambio(entretanto, antes, despues);
    expect(vuelto.cosas.map((c) => [c.nombre, c.lista])).toEqual([['Leche', 'falta'], ['Pan', 'falta'], ['Ajo', 'falta']]);
    // También si se había olvidado del todo: vuelve a su puesto.
    const sinLeche = sacar(antes, buscar(antes, 'Leche')!.id);
    expect(sinCambio(sinLeche, antes, sinLeche)).toEqual(antes);
  });
});

describe('compartir la lista', () => {
  it('va por pasillos, sin lo que ya está en la bolsa', () => {
    const d = marcar(agregar(NADA, entender('3 libras de banano (que no estén maduros), leche x4, pan, ajo')), 'x', true);
    const faltan = cuentas(marcar(d, buscar(d, 'Pan')!.id, true)).faltan;
    expect(enTexto(faltan)).toBe('Lista de mercado\n\nFrutas y verduras:\n- Banano, 3 libras (que no estén maduros)\n- Ajo\n\nLácteos y huevos:\n- Leche, 4 bolsas');
  });

  it('quien la pega en su app queda con lo mismo', () => {
    const d = leerMercado(ejemploMercado(HOY)).datos;
    const raras = [
      cosa('Mi cosa rara', { pasillo: 'aseo', nota: 'la (grande), azul', cantidad: 2 }), cosa('Agua de 5 litros', { pasillo: 'bebidas' }), cosa('Bolsas de basura', { pasillo: 'aseo', cantidad: 2, unidad: 'paquete' }), cosa('Queso', { pasillo: 'lacteos', cantidad: 1.5, unidad: 'lb' }),
      cosa('Yogur de fresa y banano', { pasillo: 'lacteos', cantidad: 3 }), cosa('Cerveza 330 ml', { pasillo: 'bebidas', cantidad: 6, unidad: 'lata' }), cosa('7 up', { pasillo: 'bebidas', cantidad: 2 }), cosa('Pollo', { pasillo: 'carnes', cantidad: 0.5, nota: 'para la sopa y el arroz' }),
      cosa('Carne', { pasillo: 'carnes', cantidad: 1500, unidad: 'g' }), cosa('Pañales etapa 3', { pasillo: 'aseo' }), cosa('Gaseosa 1.5', { pasillo: 'bebidas' }), cosa('Jamón', { pasillo: 'carnes', cantidad: 0.25, unidad: 'lb' }),
    ].map((c): Cosa => ({ ...c, lista: 'falta' }));
    const { faltan } = cuentas({ ...d, cosas: [...d.cosas, ...raras] });
    const llega = entender(enTexto(faltan));
    const enOrden = porPasillo(faltan).flatMap((p) => p.cosas);
    expect(llega.map((e) => [e.nombre, e.cantidad, e.cantidad && e.unidad, e.nota ?? ''])).toEqual(enOrden.map((c) => [c.nombre, c.cantidad, c.cantidad && c.unidad, c.nota.replace(/[()]/g, '')]));
    expect(llega.map((e) => e.pasillo)).toEqual(enOrden.map((c) => c.pasillo));
  });
});

describe('lo que se propone', () => {
  const cada7 = ['2026-12-01', '2026-12-08', '2026-12-15'];

  it('lo que se compra cada semana y ya va para nueve días, se debe estar acabando', () => {
    const d = datos([cosa('Leche', { unidad: 'bolsa', precio: 4500 }), cosa('Sal'), cosa('Pan', { lista: 'falta' })], cada7.map((f, i) => compra(f, f, [{ nombre: 'Leche', unidad: 'bolsa', cantidad: 4, precio: 4000 + i * 100 }, { nombre: 'Pan' }, ...(i ? [] : [{ nombre: 'Sal' }])])));
    const { acabando, demas } = loDeSiempre(d, HOY);
    expect(acabando.map((s) => ({ ...s, porque: sinEspacioFijo(s.porque!) }))).toEqual([{ id: 'id-Leche', nombre: 'Leche', pasillo: 'verduras', cantidad: 4, unidad: 'bolsa', precio: 4500, porque: 'hace 9 días' }]);
    // Lo comprado una sola vez no se sabe cada cuánto es. Lo que ya está en la lista no se propone.
    expect(demas.map((s) => s.nombre)).toEqual(['Sal']);
  });

  it('recién comprado todavía no, y lo que se dejó de comprar hace meses tampoco', () => {
    const d = datos([cosa('Leche')], cada7.map((f) => compra(f, f, [{ nombre: 'leches' }])));
    expect(loDeSiempre(d, '2026-12-18').acabando).toEqual([]);
    expect(loDeSiempre(d, '2027-03-01').acabando).toEqual([]);
    expect(loDeSiempre(d, '2027-03-01').demas).toHaveLength(1);
  });

  it('dos compras el mismo día cuentan como una', () => {
    const d = datos([cosa('Pan')], [compra('a', '2026-12-20', [{ nombre: 'Pan' }]), compra('b', '2026-12-20', [{ nombre: 'Pan' }])]);
    expect(loDeSiempre(d, HOY).acabando).toEqual([]);
  });

  it('por lo que se come: huevo frito son huevos, y un plato no se compra', () => {
    const come = (nombre: string, fecha = HOY): Asuntos['comidas'] => ({ id: nombre, fecha, nombre }) as Asuntos['comidas'];
    const comidas = [come('Huevo frito'), come('Huevo cocido'), come('Banano'), come('Banano'), come('Bandeja paisa'), come('Bandeja paisa'), come('Mango'), come('Papaya', '2026-10-01'), come('Papaya', '2026-10-02'), come('constructor'), come('constructor')];
    expect(loQueMasComes(comidas, NADA, HOY, []).map((s) => s.nombre)).toEqual(['Huevos', 'Banano']);
    expect(loQueMasComes(comidas, agregar(NADA, entender('huevos')), HOY, entender('bananos'))).toEqual([]);
    expect(loQueMasComes(null, NADA, HOY, [])).toEqual([]);
  });

  it('para empezar, lo de todas las casas que no esté en la lista', () => {
    expect(deTodasLasCasas(NADA)).toHaveLength(12);
    expect(deTodasLasCasas(agregar(NADA, entender('arroz'))).map((x) => x.nombre)).not.toContain('Arroz');
  });
});

describe('leer lo guardado', () => {
  it('lo bueno vuelve igual', () => {
    const d = ejemploMercado(HOY, { lista: 'tienda' });
    expect(leerMercado(JSON.parse(JSON.stringify(d)))).toEqual({ datos: d, descartados: { cosas: 0, compras: 0 } });
  });

  it('lo dañado no lo tumba: se descarta lo que no sirve y se arregla lo demás', () => {
    const { datos: d, descartados } = leerMercado({
      version: 1,
      cosas: [null, 7, { nombre: '' }, { nombre: 'Leche', pasillo: 'marte', unidad: 'arrobas', cantidad: -3, precio: 'x', lista: 'quizás', nota: null }, { id: 'a', nombre: 'Pan' }, { id: 'a', nombre: 'Sal' }],
      compras: ['x', { fecha: '24/12/2026' }, { id: 'c', fecha: '2026-12-01', lugar: 5, total: -10, cosas: [{ nombre: 'Pan', cantidad: '2' }, { cantidad: 1 }, null] }],
    });
    expect(descartados).toEqual({ cosas: 3, compras: 2 });
    expect(d.cosas[0]).toEqual({ id: 'sin-id-Leche', nombre: 'Leche', pasillo: 'otros', cantidad: 0, unidad: '', precio: 0, nota: '', lista: '' });
    expect(new Set(d.cosas.map((c) => c.id)).size).toBe(3);
    expect(d.compras).toEqual([{ id: 'c', fecha: '2026-12-01', lugar: '5', total: 0, cosas: [{ nombre: 'Pan', pasillo: 'otros', cantidad: 2, unidad: '', precio: 0 }] }]);
    for (const x of [undefined, null, 'hola', 3, [], {}]) expect(leerMercado(x).datos).toEqual(NADA);
  });

  it('lo que guardó una versión más nueva no se toca', () => expect(() => leerMercado({ version: 2 })).toThrow(DatosMasNuevos));

  it('está vacío si no hay lista, ni compras, ni precios', () => {
    expect(estaVacio(NADA)).toBe(true);
    expect(estaVacio(datos([cosa('Leche')]))).toBe(true);
    expect([datos([cosa('Leche', { lista: 'falta' })]), datos([cosa('Leche', { precio: 1 })]), datos([], [compra('c', HOY)])].map(estaVacio)).toEqual([false, false, false]);
  });
});

describe('traer una copia', () => {
  const aqui = datos([cosa('Leche', { precio: 4500, lista: 'falta' })], [compra('b', '2026-12-10')]);

  it('agrega lo que falta y deja lo de aquí como está', () => {
    const archivo = datos([cosa('leches', { id: 'otra', precio: 4000 }), cosa('Pan', { lista: 'falta' })], [compra('a', '2026-12-01'), compra('b', '2026-12-10', [], { total: 1 }), compra('c', '2026-12-20')]);
    const j = juntar(aqui, archivo);
    expect(j.datos.cosas).toEqual([aqui.cosas[0], archivo.cosas[1]]);
    // En orden: con la última se sabe dónde se mercó.
    expect(j.datos.compras).toEqual([archivo.compras[0], aqui.compras[0], archivo.compras[2]]);
    expect([j.nuevos, j.distintos]).toEqual([{ cosas: 1, compras: 2 }, 2]);
  });

  it('traer lo mismo dos veces no duplica nada, ni dice que hay algo distinto', () => {
    const d = leerMercado(ejemploMercado(HOY)).datos;
    const una = juntar(NADA, d);
    expect(una.datos).toEqual(d);
    expect(juntar(una.datos, d)).toEqual({ datos: d, nuevos: { cosas: 0, compras: 0 }, distintos: 0 });
  });

  it('la misma leche escrita en dos celulares es la misma', () => {
    const j = juntar(datos([cosa('Leche', { id: '1' })]), datos([cosa('Leche', { id: '2' })]));
    expect([j.datos.cosas.length, j.distintos]).toEqual([1, 0]);
  });

  it('dice qué trae y qué se borra', () => {
    const d = leerMercado(ejemploMercado(HOY)).datos;
    const filas = Object.fromEntries(ficha.filas(d, HOY).map(([a, b]) => [a, sinEspacioFijo(b)]));
    expect(filas).toMatchObject({ 'En la lista': '12 cosas', Compras: '9', Fechas: '27 de octubre a 20 de diciembre' });
    expect(ficha.filas(NADA, HOY)).toEqual([['En la lista', '0 cosas'], ['Compras', '0']]);
    expect(ficha.loNuevo(juntar(aqui, d))).toEqual(['9 compras', '22 cosas']);
    expect([ficha.cuanto(d), ficha.cuanto(datos([cosa('Leche', { lista: 'falta' })]))]).toEqual(['9 compras', '1 cosa en la lista']);
    expect(ficha.enUnaLinea(d)).toBe('12 cosas en la lista, 9 compras y 22 precios');
    expect(ficha.alBorrar(aqui, HOY)).toEqual({ hay: ['1 cosa en la lista', '1 compra', '1 precio'], dice: 'Se borra de este celular: 1 cosa en la lista, 1 compra y 1 precio.' });
    expect(ficha.alBorrar(NADA, HOY)).toEqual({ hay: [], dice: 'No hay nada en la lista, ni compras guardadas.' });
  });
});

describe('guardar la compra', () => {
  const lista = () => mercado.valor().cosas.map((c) => [c.nombre, c.lista]);
  const laCompra = compra('c', HOY, [{ nombre: 'Leche' }], { lugar: 'Tienda', total: 84_500 });

  beforeEach(async () => {
    vi.stubGlobal('document', new EventTarget());
    await cambiarVarios(['ajustes', 'finanzas', 'mercado'], () => ({ ajustes: undefined, finanzas: undefined, mercado: undefined }));
    await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'finanzas'), 'mercado'));
    await mercado.cambiar(() => datos([cosa('Leche', { lista: 'lleva' }), cosa('Pan', { lista: 'falta' })]));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('con el gasto en Finanzas, y se deshace en los dos sin tocar lo de después', async () => {
    await finanzas.cambiar((d) => ponerCuenta(d, { id: 'nequi', nombre: 'Nequi', clase: 'ahorro' }));
    const deshacer = await guardarCompra(laCompra, 'nequi');
    const { gasto } = mercado.valor().compras[0];
    expect(finanzas.valor().movimientos).toEqual([{ id: gasto, tipo: 'gasto', monto: 84_500, categoria: 'Mercado', fecha: HOY, nota: 'Tienda', cuenta: 'nequi' }]);
    expect(lista()).toEqual([['Leche', ''], ['Pan', 'falta']]);
    expect((await leerCajon('mercado'))!.valor).toEqual(mercado.valor());

    await mercado.cambiar((d) => agregar(d, entender('ajo')));
    await deshacer();
    expect(finanzas.valor().movimientos).toEqual([]);
    expect(mercado.valor().compras).toEqual([]);
    expect(lista()).toEqual([['Leche', 'lleva'], ['Pan', 'falta'], ['Ajo', 'falta']]);
  });

  it('sin anotarlo, Finanzas no se entera', async () => {
    const deshacer = await guardarCompra(laCompra, null);
    expect(mercado.valor().compras).toEqual([laCompra]);
    expect(finanzas.valor().movimientos).toEqual([]);
    await deshacer();
    expect([mercado.valor().compras, lista()[0]]).toEqual([[], ['Leche', 'lleva']]);
  });

  it('el gasto no repite «Mercado» en la nota si no se dijo dónde', async () => {
    await guardarCompra({ ...laCompra, lugar: 'Mercado' }, '');
    expect(finanzas.valor().movimientos[0]).toMatchObject({ categoria: 'Mercado', nota: '' });
  });

  it('si no se puede anotar el gasto, la compra tampoco queda', async () => {
    const antes = mercado.valor();
    await ajustes.cambiar((a) => ({ ...a, modulos: ['mercado'] }));
    await expect(guardarCompra(laCompra, '')).rejects.toThrow();
    expect(mercado.valor()).toEqual(antes);
  });
});
