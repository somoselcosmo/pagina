import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarCajones } from '../src/base/almacen';
import { cambiarVarios, crearCajon } from '../src/base/cajon';
import { armarCopia, borrarDatos, datosDeAqui, devolver, leerArchivo, traer } from '../src/base/copia';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import { alimentacion } from '../src/modulos/alimentacion/datos';
import { leerAlimentacion } from '../src/modulos/alimentacion/leer';
import type { Asunto, Comparte } from '../src/modulos/asuntos';
import { verCartelera, vigilarCartelera } from '../src/modulos/cartelera';
import { MODULOS, type IdModulo, type Modulo } from '../src/modulos/catalogo';
import { ponerApariencia, ponerFijo, ponerLimite, ponerMovimiento, quitarMovimiento } from '../src/modulos/finanzas/cambios';
import { presupuestosDelMes, totales } from '../src/modulos/finanzas/cuentas';
import { finanzas } from '../src/modulos/finanzas/datos';
import { leerFinanzas } from '../src/modulos/finanzas/leer';
import type { DatosFinanzas, Movimiento } from '../src/modulos/finanzas/tipos';
import { proximaCompra } from '../src/modulos/mercado/comparte';
import { nuevoHabito, sembrar, type LoSuyo } from '../src/modulos/habitos/cambios';
import { entender } from '../src/modulos/habitos/entender';
import type { DatosHabitos } from '../src/modulos/habitos/tipos';
import type { DatosMercado } from '../src/modulos/mercado/tipos';
import { ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud } from './ejemplo.mjs';

/** Los módulos se cuentan cosas por la cartelera: qué se ve, cuándo avisa y que ninguno dañe a otro. */

const HOY = '2026-12-22';
const comida = () => leerAlimentacion(ejemploComida(HOY, ALIMENTOS)).datos;
const gasto = (id: string, monto: number, fecha = HOY): Movimiento => ({ id, tipo: 'gasto', monto, categoria: 'Mercado', fecha, nota: '' });
const anotar = (id: string, monto = 1000, fecha?: string) => finanzas.cambiar((d) => ponerMovimiento(d, gasto(id, monto, fecha)));
const agregar = (...ids: string[]) => ajustes.cambiar((a) => ids.reduce((x, id) => ponerModulo(x, id as IdModulo), a));
const quitar = (id: string) => ajustes.cambiar((a) => quitarModulo(a, id as IdModulo));

/** Un módulo que no existe: anota sus compras en el mismo asunto que Finanzas. Aquí se puede hacer que falle. */
let falla = false;
type Compras = { id: string; monto: number }[];
const leerCompras = (x: unknown): Compras => (Array.isArray(x) ? x : []);
const compras = crearCajon('compras', leerCompras);
const comparteCompras: Comparte<Compras> = {
  movimientos: (d) => {
    if (falla) throw new Error('falla a propósito');
    return d.map((c) => ({ ...c, fecha: HOY, tipo: 'gasto', categoria: 'Mercado', nota: 'compra', cuenta: '' }));
  },
};
const deCompras = {
  id: 'compras', cajon: compras, comparte: comparteCompras,
  leer: (x: unknown) => ({ datos: leerCompras(x), descartados: 0 }),
  vacio: (d: Compras) => !d.length,
  juntar: (aqui: Compras, archivo: Compras) => ({ datos: [...aqui, ...archivo], nuevos: {}, distintos: 0 }),
} as unknown as Modulo;

const soltar: (() => void)[] = [];
const vigilar = (asunto: Asunto) => {
  const aviso = vi.fn();
  soltar.push(vigilarCartelera(asunto, aviso));
  return aviso;
};
/** Los avisos salen apenas terminan de cambiar todos los módulos. */
const unRato = () => new Promise((r) => setTimeout(r, 20));

const enLaVentana = new EventTarget();
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'], now: new Date(2026, 11, 22, 15) });
  vi.stubGlobal('document', new EventTarget());
  vi.stubGlobal('window', Object.assign(enLaVentana, { setInterval: (f: () => void, ms: number) => setInterval(f, ms), clearInterval: (n: number) => clearInterval(n) }));
  (MODULOS as Modulo[]).push(deCompras);
  falla = false;
  await cambiarVarios(['ajustes', 'finanzas', 'alimentacion', 'compras', 'antes'], () => ({
    ajustes: undefined, finanzas: undefined, alimentacion: undefined, compras: undefined, antes: undefined,
  }));
});
afterEach(() => {
  for (const f of soltar.splice(0)) f();
  (MODULOS as Modulo[]).pop();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('lo que se ve', () => {
  it('aparece al agregar el módulo y se va al quitarlo, sin tocar sus datos', async () => {
    await anotar('a', 5000);
    expect(verCartelera('movimientos')).toBeNull(); // hay datos, pero el módulo no está agregado
    await agregar('finanzas');
    expect(verCartelera('movimientos')).toEqual([{ id: 'a', fecha: HOY, tipo: 'gasto', monto: 5000, categoria: 'Mercado', nota: '', cuenta: '', de: 'finanzas' }]);
    expect(verCartelera('limites')).toEqual([]); // está el módulo, pero sin límites
    expect(verCartelera('comidas')).toBeNull();
    await quitar('finanzas');
    expect(verCartelera('movimientos')).toBeNull();
    expect(finanzas.valor().movimientos).toHaveLength(1);
    await agregar('finanzas');
    expect(verCartelera('movimientos')).toHaveLength(1);
  });

  it('de Finanzas sale lo mismo que muestra Finanzas', async () => {
    await finanzas.cambiar(() => leerFinanzas(ejemplo(HOY)).datos);
    await agregar('finanzas');
    const d = finanzas.valor();
    const movimientos = verCartelera('movimientos')!;
    const suma = (tipo: string) => movimientos.filter((m) => m.tipo === tipo).reduce((t, m) => t + m.monto, 0);
    expect([movimientos.length, suma('ingreso'), suma('gasto')]).toEqual([totales(d).movimientos, totales(d).ingresos, totales(d).gastos]);
    const { conLimite } = presupuestosDelMes(d, '2026-12');
    expect(conLimite.length).toBeGreaterThan(0);
    expect(verCartelera('limites')!.map((l) => [l.categoria, l.limite, l.gastado, l.queda])).toEqual(conLimite.map((l) => [l.categoria, l.limite, l.gastado, l.queda]));
  });

  it('los pagos: el próximo de cada uno aunque falte mucho, y lo atrasado', async () => {
    const fijo = { tipo: 'gasto' as const, categoria: 'Servicios', hasta: '', saltos: [] };
    await finanzas.cambiar((d) => ponerFijo(d, { ...fijo, id: 'soat', nota: 'SOAT', monto: 600_000, cada: 'anio', desde: '2026-11-30' }));
    await finanzas.cambiar((d) => ponerFijo(d, { ...fijo, id: 'agua', nota: 'Agua', monto: 80_000, cada: 'mes', desde: '2026-12-18' }));
    await finanzas.cambiar((d) => ponerMovimiento(d, { ...gasto('pago', 600_000, '2026-11-30'), fijo: { id: 'soat', fecha: '2026-11-30' } }));
    await agregar('finanzas');
    expect(verCartelera('pagos')).toEqual([
      { id: 'agua 2026-12-18', fecha: '2026-12-18', nombre: 'Agua', tipo: 'gasto', monto: 80_000, de: 'finanzas' },
      { id: 'soat 2027-11-30', fecha: '2027-11-30', nombre: 'SOAT', tipo: 'gasto', monto: 600_000, de: 'finanzas' },
    ]);
  });

  it('un pago que la app recuerda, cuando se hace, queda con el nombre que tenía', async () => {
    const fijo = { tipo: 'gasto' as const, categoria: 'Servicios', hasta: '', saltos: [], cada: 'mes' as const, desde: '2026-12-18' };
    await finanzas.cambiar((d) => ponerFijo(ponerFijo(d, { ...fijo, id: 'agua', nota: 'Agua', monto: 80_000 }), { ...fijo, id: 'gas', nota: '', monto: 30_000 }));
    await agregar('finanzas');
    const faltan = verCartelera('pagos')!.map((p) => p.nombre).sort();
    expect([faltan, verCartelera('hechos')]).toEqual([['Agua', 'Servicios'], []]);
    // Al anotarlo se le puede cambiar la nota y el día.
    await finanzas.cambiar((d) => ponerMovimiento(d, { ...gasto('p1', 81_000, HOY), nota: 'recibo de diciembre', fijo: { id: 'agua', fecha: '2026-12-18' } }));
    await finanzas.cambiar((d) => ponerMovimiento(d, { ...gasto('p2', 30_000, HOY), categoria: 'Servicios', fijo: { id: 'gas', fecha: '2026-12-18' } }));
    await anotar('suelto');
    const deuda = { id: 'credito', nombre: 'Crédito', tipo: 'debo' as const, monto: 900_000, nota: '', cuota: 100_000, pago: '2026-12-20' };
    await finanzas.cambiar((d) => ({ ...d, deudas: [{ ...deuda, abonos: [{ monto: 100_000, fecha: '2026-11-20', previo: true }, { monto: 100_000, fecha: HOY }] }, { ...deuda, id: 'sin-fecha', pago: undefined, abonos: [{ monto: 1, fecha: HOY }] }] }));
    expect(verCartelera('hechos')).toEqual([
      { id: 'p1', fecha: HOY, nombre: 'Agua', de: 'finanzas' }, { id: 'p2', fecha: HOY, nombre: 'Servicios', de: 'finanzas' }, { id: 'credito 1', fecha: HOY, nombre: 'Crédito', de: 'finanzas' },
    ]);
  });

  it('de Mercado, el día en que suele tocar la compra; si no se sabe, sin día', async () => {
    const compra = (id: string, fecha: string) => ({ id, fecha, lugar: 'D1', total: 1, cosas: [] });
    const cuando = (...dias: string[]) => proximaCompra({ compras: dias.map((f, i) => compra(`${i}`, f)) as unknown as DatosMercado['compras'] }, HOY);
    expect([cuando(), cuando('2026-12-08', '2026-12-15'), cuando('2026-12-01', '2026-12-08', '2026-12-15'), cuando('2026-12-10', '2026-12-15', '2026-12-20'), cuando('2026-10-01', '2026-10-08', '2026-10-15')]).toEqual(['', '', HOY, '2026-12-25', '']);
  });

  it('de Alimentación sale lo que Avocado guardó', async () => {
    await alimentacion.cambiar(comida);
    await agregar('alimentacion');
    const d = alimentacion.valor();
    expect(verCartelera('comidas')!.map((c) => [c.id, c.nombre, c.kcal])).toEqual(d.registros.map((r) => [r.id, r.nombre, r.kcal]));
    expect(Object.fromEntries(verCartelera('agua')!.map((x) => [x.fecha, x.ml]))).toEqual(d.agua);
    expect(Object.fromEntries(verCartelera('peso')!.map((x) => [x.fecha, x.kg]))).toEqual(d.pesos);
  });

  it('todo lo que se comparte es plano, con un id que no se repite, y se puede guardar', async () => {
    const lleno: Record<string, unknown> = {
      finanzas: ejemploCompleto(HOY), alimentacion: ejemploComida(HOY, ALIMENTOS), mercado: ejemploMercado(HOY), habitos: sembrar(ejemploHabitos(HOY) as unknown as DatosHabitos, nuevoHabito(entender('Dormir 7 horas')! as LoSuyo, HOY)), animo: ejemploAnimo(HOY), casa: ejemploCasa(HOY),
      almanaque: ejemploAlmanaque(HOY), estanteria: ejemploEstanteria(HOY), salud: ejemploSalud(HOY), compras: [{ id: 'c1', monto: 1 }],
    };
    const suyos = MODULOS.filter((m) => m.estado !== 'apagado');
    for (const m of suyos) await m.cajon.cambiar(() => m.leer(lleno[m.id])!.datos);
    await agregar(...suyos.map((m) => m.id));
    for (const m of suyos) {
      for (const asunto of Object.keys(m.comparte ?? {}) as Asunto[]) {
        const suyo = verCartelera(asunto)!.filter((x) => x.de === m.id);
        expect(suyo.length, `${m.id}, ${asunto}`).toBeGreaterThan(0);
        expect(new Set(suyo.map((x) => x.id)).size, `${m.id}, ${asunto}`).toBe(suyo.length);
        for (const x of suyo) for (const parte of Object.values(x)) expect(['string', 'number', 'boolean']).toContain(typeof parte);
        expect(JSON.parse(JSON.stringify(suyo))).toEqual(suyo);
      }
    }
  });

  it('por aquí no se le puede cambiar nada a otro módulo', async () => {
    await anotar('a', 5000);
    await agregar('finanzas');
    Object.assign(verCartelera('movimientos')![0], { monto: 1 });
    expect(finanzas.valor().movimientos[0].monto).toBe(5000);
  });

  it('el trato se revisa al armar la app', () => {
    // @ts-expect-error: a un movimiento le faltan partes
    const incompleto: Comparte<DatosFinanzas> = { movimientos: (d) => d.movimientos.map(({ id }) => ({ id })) };
    // @ts-expect-error: ese asunto no existe
    const inventado: Comparte<DatosFinanzas> = { chismes: () => [] };
    // @ts-expect-error: sin mirar si hay alguien que lo lleve, no se puede usar
    const aCiegas = () => verCartelera('limites').length;
    expect([incompleto, inventado, aCiegas]).toHaveLength(3);
  });
});

describe('enterarse de un cambio', () => {
  it('avisa una vez, ya guardado, con lo que hay y lo que había', async () => {
    await agregar('finanzas');
    await finanzas.cambiar((d) => ponerLimite(d, 'Mercado', 100_000));
    const aviso = vigilar('limites');
    await anotar('a', 30_000);
    await unRato();
    expect(aviso).toHaveBeenCalledOnce();
    const [ahora, antes] = aviso.mock.calls[0];
    expect([antes[0].queda, ahora[0].queda]).toEqual([100_000, 70_000]);
    await finanzas.cambiar((d) => quitarMovimiento(d, 'a'));
    await unRato();
    expect(aviso.mock.calls[1][0][0].queda).toBe(100_000);
  });

  it('si lo que cambió es otra cosa, no avisa y la lista es la misma', async () => {
    await agregar('finanzas', 'alimentacion');
    await anotar('a');
    await alimentacion.cambiar(comida);
    const avisos = [vigilar('movimientos'), vigilar('comidas'), vigilar('peso')];
    const era = verCartelera('movimientos');
    await finanzas.cambiar((d) => ponerApariencia(d, 'gasto', 'Mercado', { color: 'verde' }));
    await alimentacion.cambiar((d) => ({ ...d, agua: { ...d.agua, [HOY]: 750 } }));
    await unRato();
    for (const aviso of avisos) expect(aviso).not.toHaveBeenCalled();
    expect(verCartelera('movimientos')).toBe(era);
  });

  it('al traer una copia cambian varios módulos, y avisa una sola vez', async () => {
    await agregar('finanzas', 'alimentacion', 'compras');
    await finanzas.cambiar(() => leerFinanzas(ejemplo(HOY)).datos);
    await alimentacion.cambiar(comida);
    await compras.cambiar(() => [{ id: 'c', monto: 1 }]);
    const copia = JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), '2026-12-22T15:00:00.000Z'));
    const cuantos = verCartelera('movimientos')!.length;
    for (const m of MODULOS) {
      await borrarDatos(m.id);
      await quitar(m.id);
    }
    const avisos = [vigilar('movimientos'), vigilar('comidas')];
    await traer(leerArchivo(copia), 'juntar');
    await unRato();
    expect(avisos.map((a) => a.mock.calls.length)).toEqual([1, 1]);
    expect(avisos[0].mock.calls[0][0]).toHaveLength(cuantos);
    // Y al devolverse, también.
    await devolver();
    await unRato();
    expect(avisos.map((a) => a.mock.calls.length)).toEqual([2, 2]);
    expect(finanzas.valor().movimientos).toHaveLength(0);
    expect(avisos.map((a) => a.mock.calls[1][0])).toEqual([null, null]);
  });

  it('se entera de que un módulo se agregó o se quitó, y eso no es lo mismo que quedar vacío', async () => {
    await anotar('a');
    const aviso = vigilar('movimientos');
    await agregar('finanzas');
    await unRato();
    await finanzas.cambiar((d) => quitarMovimiento(d, 'a'));
    await unRato();
    await quitar('finanzas');
    await unRato();
    expect(aviso.mock.calls.map(([ahora]) => ahora && ahora.length)).toEqual([1, 0, null]);
  });

  it('se entera de lo que se anotó en otra ventana de la app', async () => {
    await agregar('finanzas');
    const aviso = vigilar('movimientos');
    const otra = new BroadcastChannel('modulos');
    await cambiarCajones(['finanzas'], (g) => ({ finanzas: ponerMovimiento(leerFinanzas(g.finanzas).datos, gasto('de-allá', 7000)) }));
    expect(aviso).not.toHaveBeenCalled();
    otra.postMessage(['finanzas']);
    await vi.waitFor(() => expect(aviso).toHaveBeenCalledOnce());
    expect(aviso.mock.calls[0][0]).toMatchObject([{ id: 'de-allá', monto: 7000 }]);
    otra.close();
  });

  it('con la app abierta, también avisa cuando cambia el día', async () => {
    await agregar('finanzas');
    await finanzas.cambiar((d) => ponerLimite(d, 'Mercado', 100_000));
    await anotar('a', 30_000);
    const aviso = vigilar('limites');
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59, 30));
    vi.advanceTimersByTime(20_000);
    await unRato();
    expect(aviso).not.toHaveBeenCalled(); // sigue siendo el mismo mes
    vi.advanceTimersByTime(60_000);
    await unRato();
    expect(aviso).toHaveBeenCalledOnce();
    expect(aviso.mock.calls[0][0][0]).toMatchObject({ gastado: 0, queda: 100_000 });
  });

  it('al soltarlo no avisa más, y no queda nada prendido', async () => {
    await agregar('finanzas');
    const [uno, otro] = [vi.fn(), vi.fn()];
    const [soltarUno, soltarOtro] = [vigilarCartelera('movimientos', uno), vigilarCartelera('movimientos', otro)];
    await anotar('a');
    await unRato();
    soltarUno();
    soltarUno(); // de más: no pasa nada
    await anotar('b');
    await unRato();
    expect([uno.mock.calls.length, otro.mock.calls.length]).toEqual([1, 2]);
    expect(vi.getTimerCount()).toBe(1);
    soltarOtro();
    expect(vi.getTimerCount()).toBe(0);
    await anotar('c');
    await unRato();
    expect(otro).toHaveBeenCalledTimes(2);
    expect(verCartelera('movimientos')).toHaveLength(3); // aunque nadie avise, lo que se ve está al día
  });
});

describe('convivir', () => {
  it('varios módulos cuelgan en el mismo asunto, y se sabe de quién es cada cosa', async () => {
    await agregar('finanzas', 'compras');
    await anotar('a', 5000);
    await compras.cambiar(() => [{ id: 'a', monto: 9000 }]); // el mismo id en otro módulo es otra cosa
    expect(verCartelera('movimientos')!.map((m) => [m.de, m.id, m.monto])).toEqual([['finanzas', 'a', 5000], ['compras', 'a', 9000]]);
    await quitar('finanzas');
    expect(verCartelera('movimientos')!.map((m) => m.de)).toEqual(['compras']);
  });

  it('si lo de un módulo falla, lo de los demás sigue', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await agregar('finanzas', 'compras');
    await anotar('a');
    await compras.cambiar(() => [{ id: 'c', monto: 1 }]);
    const aviso = vigilar('movimientos');
    falla = true;
    await compras.cambiar((l) => [...l, { id: 'd', monto: 2 }]);
    await unRato();
    expect(aviso.mock.calls.at(-1)![0].map((m: { id: string }) => m.id)).toEqual(['a']);
    expect(error).toHaveBeenCalledOnce(); // y queda dicho cuál fue
    expect(error.mock.calls[0][0]).toContain('compras');
    falla = false;
    await anotar('b');
    await unRato();
    expect(aviso.mock.calls.at(-1)![0]).toHaveLength(4); // apenas se arregla, vuelve
  });

  it('si falla el que se entera, los demás también se enteran y el dato queda guardado', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await agregar('finanzas');
    soltar.push(vigilarCartelera('movimientos', () => { throw new Error('falla a propósito'); }));
    const aviso = vigilar('movimientos');
    await anotar('a');
    await unRato();
    expect(error).toHaveBeenCalledOnce();
    expect(aviso).toHaveBeenCalledOnce();
    expect(finanzas.valor().movimientos).toHaveLength(1);
  });

  it('un módulo puede anotar en lo suyo al enterarse, sin quedarse dando vueltas', async () => {
    await agregar('finanzas', 'compras');
    // Mercado guarda, como compra suya, lo último que se gastó en Finanzas. Eso también lo cuelga, y lo oye él mismo.
    let veces = 0;
    soltar.push(
      vigilarCartelera('movimientos', (ahora) => {
        veces++;
        const suyo = ahora?.findLast((m) => m.de === 'finanzas');
        if (suyo) void compras.cambiar(() => [{ id: suyo.id, monto: suyo.monto }]);
      }),
    );
    await anotar('a', 5000);
    await vi.waitFor(() => expect(compras.valor()).toEqual([{ id: 'a', monto: 5000 }]));
    await unRato();
    expect(veces).toBe(2); // lo de Finanzas y lo suyo; guardar otra vez lo mismo ya no avisa
  });

  it('un módulo que estaba cerrado, al abrir, ve todo lo que pasó', async () => {
    await agregar('finanzas');
    await anotar('a');
    const loQueVio = JSON.stringify(verCartelera('movimientos')); // lo pudo guardar con sus datos
    await anotar('b');
    await finanzas.cambiar((d) => quitarMovimiento(d, 'a'));
    const [era, es] = [JSON.parse(loQueVio), verCartelera('movimientos')!].map((l: { id: string }[]) => l.map((m) => m.id));
    expect([era, es]).toEqual([['a'], ['b']]);
  });
});
