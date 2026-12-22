import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, leerAjustes, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarCajones, leerCajon } from '../src/base/almacen';
import { cambiarVarios, DatosMasNuevos } from '../src/base/cajon';
import { antes, armarCopia, ArchivoNoSirve, borrarFinanzas, copiaAtrasada, devolver, leerArchivo, nombreCopia, planear, traer } from '../src/base/copia';
import { ponerCategoria, ponerMovimiento } from '../src/modulos/finanzas/cambios';
import { saldo } from '../src/modulos/finanzas/cuentas';
import { finanzas } from '../src/modulos/finanzas/datos';
import { sinTocar } from '../src/modulos/finanzas/leer';
import type { Movimiento } from '../src/modulos/finanzas/tipos';
import { ejemplo } from './ejemplo.mjs';

const gasto = (id: string, monto = 1000): Movimiento => ({ id, tipo: 'gasto', monto, categoria: 'Mercado', fecha: '2026-12-22', nota: '' });
const anotar = (id: string, monto?: number) => finanzas.cambiar((d) => ponerMovimiento(d, gasto(id, monto)));
const archivoViejo = JSON.stringify(ejemplo('2026-12-22')); // como lo descarga Mis Finanzas: sin marca de app

beforeEach(async () => {
  await cambiarVarios(['ajustes', 'finanzas', 'antes'], () => ({ ajustes: undefined, finanzas: undefined, antes: undefined }));
});

describe('guardar en el celular', () => {
  it('lo guardado se puede volver a leer', async () => {
    await anotar('a', 5000);
    const registro = await leerCajon('finanzas');
    expect(registro?.cambio).toMatch(/^\d{4}-/);
    await finanzas.cargar();
    expect(finanzas.valor().movimientos).toEqual([gasto('a', 5000)]);
  });
  it('si algo falla a la mitad, no se guarda nada', async () => {
    await anotar('a');
    await expect(
      cambiarCajones(['finanzas', 'ajustes'], () => {
        throw new Error('fallo a propósito');
      }),
    ).rejects.toThrow('fallo a propósito');
    await expect(finanzas.cambiar(() => { throw new Error('otro fallo'); })).rejects.toThrow('otro fallo');
    await finanzas.cargar();
    expect(finanzas.valor().movimientos).toHaveLength(1);
  });
  it('muchos cambios seguidos se guardan todos', async () => {
    await Promise.all(Array.from({ length: 25 }, (_, i) => anotar(`m${i}`, 10)));
    await finanzas.cargar();
    expect(finanzas.valor().movimientos).toHaveLength(25);
    expect(saldo(finanzas.valor())).toBe(-250);
  });
  it('no escribe encima de datos de una versión más nueva', async () => {
    await cambiarCajones(['finanzas'], () => ({ finanzas: { version: 9, algo: 'nuevo' } }));
    await expect(anotar('a')).rejects.toBeInstanceOf(DatosMasNuevos);
    expect((await leerCajon('finanzas'))?.valor).toEqual({ version: 9, algo: 'nuevo' });
  });
  it('avisa a las pantallas solo cuando ya quedó guardado', async () => {
    const vio = vi.fn();
    const soltar = finanzas.suscribir(() => vio(finanzas.valor().movimientos.length));
    await anotar('a');
    soltar();
    expect(vio.mock.calls).toEqual([[1]]);
  });
});

describe('módulos', () => {
  it('se agregan una sola vez, y al quitarlos los datos se quedan', async () => {
    await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'finanzas'), 'finanzas'));
    expect(ajustes.valor().modulos).toEqual(['finanzas']);
    expect(ajustes.valor().desde).not.toBe('');
    await anotar('a');
    await ajustes.cambiar((a) => quitarModulo(a, 'finanzas'));
    expect(ajustes.valor().modulos).toEqual([]);
    expect(finanzas.valor().movimientos).toHaveLength(1);
  });
  it('ignora módulos que no conoce y no abre ajustes más nuevos', () => {
    expect(leerAjustes({ modulos: ['finanzas', 'otro', 'finanzas', 3] }).modulos).toEqual(['finanzas']);
    expect(() => leerAjustes({ version: 2 })).toThrow(DatosMasNuevos);
  });
});

describe('la copia de seguridad', () => {
  it('ida y vuelta: la copia trae exactamente lo mismo', async () => {
    await traer(leerArchivo(archivoViejo), 'juntar');
    const texto = JSON.stringify(armarCopia(ajustes.valor(), finanzas.valor(), '2026-12-22T15:00:00.000Z'));
    const eran = finanzas.valor();
    await borrarFinanzas();
    expect(sinTocar(finanzas.valor())).toBe(true);
    const leido = leerArchivo(texto);
    expect(leido).toMatchObject({ de: 'copia', creada: '2026-12-22T15:00:00.000Z', modulos: ['finanzas'] });
    await traer(leido, 'juntar');
    expect(finanzas.valor()).toEqual(eran);
  });
  it('guarda las categorías propias aunque no haya nada más anotado', async () => {
    await finanzas.cambiar((d) => ponerCategoria(d, 'gasto', 'Mascotas'));
    const texto = JSON.stringify(armarCopia(ajustes.valor(), finanzas.valor(), ''));
    expect(leerArchivo(texto).finanzas.categorias.gasto).toContain('Mascotas');
  });
  it('el nombre del archivo lleva la fecha', () => {
    expect(nombreCopia('2026-12-22', 'json')).toBe('copia-modulos-2026-12-22.json');
  });
});

describe('traer datos de Mis Finanzas', () => {
  it('la primera vez trae todo tal cual y agrega el módulo', async () => {
    const leido = leerArchivo(archivoViejo);
    const plan = planear(finanzas.valor(), leido);
    expect(leido.de).toBe('mis-finanzas');
    expect(plan.deUna).toBe(true);
    await traer(leido, 'juntar');
    expect(ajustes.valor().modulos).toEqual(['finanzas']);
    expect(finanzas.valor().movimientos).toHaveLength(ejemplo('2026-12-22').movimientos.length);
    expect(planear(finanzas.valor(), leido)).toMatchObject({ yaEstaTodo: true, deUna: false });
  });
  it('se puede devolver a como estaba antes', async () => {
    await ajustes.cambiar((a) => ponerModulo(a, 'finanzas'));
    await anotar('mio', 7000);
    const eran = finanzas.valor();
    await traer(leerArchivo(archivoViejo), 'reemplazar');
    expect(finanzas.valor().movimientos.some((m) => m.id === 'mio')).toBe(false);
    expect(antes.valor()?.finanzas).toEqual(eran);
    await devolver();
    expect(finanzas.valor()).toEqual(eran);
    expect(antes.valor()).toBeNull();
    // Sin nada que devolver, no pasa nada.
    await devolver();
    expect(finanzas.valor()).toEqual(eran);
  });
  it('si no había nada, devolverse lo deja vacío y sin el módulo', async () => {
    await traer(leerArchivo(archivoViejo), 'juntar');
    await devolver();
    expect(sinTocar(finanzas.valor())).toBe(true);
    expect(ajustes.valor().modulos).toEqual([]);
  });
  it('juntar no pierde lo que ya se había anotado aquí', async () => {
    await anotar('mio', 7000);
    await traer(leerArchivo(archivoViejo), 'juntar');
    expect(finanzas.valor().movimientos.some((m) => m.id === 'mio')).toBe(true);
    expect(finanzas.valor().movimientos).toHaveLength(ejemplo('2026-12-22').movimientos.length + 1);
  });
  it('borrar los datos borra también la foto de antes', async () => {
    await traer(leerArchivo(archivoViejo), 'juntar');
    await borrarFinanzas();
    expect(await leerCajon('finanzas')).toBeUndefined();
    expect(await leerCajon('antes')).toBeUndefined();
  });
  it.each([
    ['vacío', '  ', /vacío/],
    ['que no es una copia', 'hola', /no es una copia/],
    ['cortado a la mitad', archivoViejo.slice(0, 400), /incompleto/],
    ['de otra cosa', '{"a":1}', /no parece una copia/],
    ['con solo un número', '5', /no es una copia/],
    ['de Avocado', '{"app":"avocado","version":1}', /Avocado/],
    ['de una versión más nueva', '{"formato":"copia-de-modulos","version":2}', /Actualiza la app/],
    ['de Mis Finanzas, pero más nuevo', '{"version":3,"movimientos":[]}', /Actualiza la app/],
  ])('un archivo %s se rechaza con una explicación', (_, texto, mensaje) => {
    expect(() => leerArchivo(texto)).toThrow(ArchivoNoSirve);
    expect(() => leerArchivo(texto)).toThrow(mensaje);
  });
});

describe('recordar la copia', () => {
  /** Mediodía de ese día en la hora del celular: así la prueba da lo mismo en cualquier país. */
  const el = (dia: string) => new Date(`${dia}T12:00:00`).toISOString();
  const a = (desde: string, ultimaCopia = '') => ({ version: 1 as const, modulos: ['finanzas' as const], desde, ultimaCopia });
  it('recuerda la primera a la semana', () => {
    expect(copiaAtrasada(a(el('2026-12-18')), el('2026-12-22'), '2026-12-22')).toBeNull();
    expect(copiaAtrasada(a(el('2026-12-10')), el('2026-12-22'), '2026-12-22')).toBe('nunca');
  });
  it('después, cada 30 días y solo si hubo cambios', () => {
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-12-01')), el('2026-12-22'), '2026-12-22')).toBeNull();
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-11-01')), el('2026-12-22'), '2026-12-22')).toBe(51);
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-11-01')), el('2026-10-20'), '2026-12-22')).toBeNull();
  });
  it('sin datos no recuerda nada', () => {
    expect(copiaAtrasada(a(''), '', '2026-12-22')).toBeNull();
  });
});
