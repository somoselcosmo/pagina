import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, leerAjustes, leerNombre, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarCajones, leerCajon } from '../src/base/almacen';
import { cambiarVarios, DatosMasNuevos } from '../src/base/cajon';
import {
  antes, armarCopia, ArchivoNoSirve, borrarDatos, conPermiso, copiaAtrasada, datosDeAqui, devolver, faltaPermiso, leerArchivo, nombreCopia, planear,
  traer, ultimoCambio,
} from '../src/base/copia';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import { metaKcalDe } from '../src/modulos/alimentacion/cuentas';
import { PERSONAS } from '../src/modulos/alimentacion/cocina/leer';
import { alimentacion } from '../src/modulos/alimentacion/datos';
import { estaVacio, leerAlimentacion, tienePeso } from '../src/modulos/alimentacion/leer';
import type { DatosAlimentacion } from '../src/modulos/alimentacion/tipos';
import { ponerCategoria, ponerMovimiento } from '../src/modulos/finanzas/cambios';
import { saldo } from '../src/modulos/finanzas/cuentas';
import { finanzas } from '../src/modulos/finanzas/datos';
import { sinTocar } from '../src/modulos/finanzas/leer';
import type { Movimiento } from '../src/modulos/finanzas/tipos';
import { comoAvocado, ejemplo, ejemploComida } from './ejemplo.mjs';

const HOY = '2026-12-22';

const gasto = (id: string, monto = 1000): Movimiento => ({ id, tipo: 'gasto', monto, categoria: 'Mercado', fecha: '2026-12-22', nota: '' });
const anotar = (id: string, monto?: number) => finanzas.cambiar((d) => ponerMovimiento(d, gasto(id, monto)));
const archivoViejo = JSON.stringify(ejemplo(HOY)); // como lo descarga Mis Finanzas: sin marca de app
const comida = () => leerAlimentacion(ejemploComida(HOY, ALIMENTOS)).datos;
const deAvocado = (cambios = {}) => JSON.stringify({ ...comoAvocado(comida(), '2026-12-20T10:00:00.000Z'), ...cambios });
const AHORA = '2026-12-22T15:00:00.000Z';
const aceptar = (d: DatosAlimentacion): DatosAlimentacion => ({ ...d, permiso: AHORA });
const ponerAgua = (d: DatosAlimentacion, fecha: string, ml: number): DatosAlimentacion => ({ ...d, agua: { ...d.agua, [fecha]: ml } });
const copiaDeAqui = () => JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), AHORA));

beforeEach(async () => {
  await cambiarVarios(['ajustes', 'finanzas', 'alimentacion', 'antes'], () => ({ ajustes: undefined, finanzas: undefined, alimentacion: undefined, antes: undefined }));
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
    // Una copia o una versión de antes de las instrucciones no dice cuáles se vieron.
    expect(leerAjustes({ modulos: ['salud'] }).instrucciones).toEqual([]);
    expect(leerAjustes({ instrucciones: ['salud', 'otro', 'salud'] }).instrucciones).toEqual(['salud']);
    expect(() => leerAjustes({ version: 2 })).toThrow(DatosMasNuevos);
  });
});

describe('la copia de seguridad', () => {
  it('ida y vuelta: la copia trae exactamente lo mismo', async () => {
    await traer(leerArchivo(archivoViejo), 'juntar');
    await traer(conPermiso(leerArchivo(deAvocado()), true, AHORA), 'juntar');
    const texto = copiaDeAqui();
    const eran = datosDeAqui();
    await borrarDatos('finanzas');
    await borrarDatos('alimentacion');
    expect(sinTocar(finanzas.valor())).toBe(true);
    expect(alimentacion.valor()).toEqual(leerAlimentacion(undefined).datos);
    const leido = leerArchivo(texto);
    expect(leido).toMatchObject({ de: 'copia', creada: AHORA, modulos: ['finanzas', 'alimentacion'] });
    // El permiso va en la copia: no se vuelve a preguntar.
    expect(faltaPermiso(alimentacion.valor(), leido)).toEqual({ comida: false, peso: false });
    await traer(leido, 'juntar');
    expect(datosDeAqui()).toEqual(eran);
    expect(planear(datosDeAqui(), leido)).toMatchObject({ deUna: false, yaEstaTodo: true });
  });
  it('abre las copias que hizo la versión anterior, que solo traían Finanzas', async () => {
    await alimentacion.cambiar(comida);
    const leido = leerArchivo(JSON.stringify({ formato: 'copia-de-modulos', version: 1, creada: AHORA, modulos: ['finanzas'], datos: { finanzas: ejemplo(HOY) } }));
    expect(leido).toMatchObject({ de: 'copia', modulos: ['finanzas'], alimentacion: null });
    await traer(leido, 'reemplazar');
    expect(finanzas.valor().movimientos).toHaveLength(ejemplo(HOY).movimientos.length);
    expect(alimentacion.valor()).toEqual(comida());
  });
  it('un módulo sin nada anotado no va en la copia, y al traerla no borra lo que haya', async () => {
    await anotar('a', 5000);
    await alimentacion.cambiar((d) => aceptar(d));
    const leido = leerArchivo(copiaDeAqui());
    expect(leido.alimentacion).toBeNull();
    await alimentacion.cambiar((d) => ponerAgua(d, HOY, 500));
    await traer(leido, 'reemplazar');
    expect(alimentacion.valor().agua).toEqual({ [HOY]: 500 });
    await borrarDatos('finanzas');
    await borrarDatos('alimentacion');
    expect(() => leerArchivo(copiaDeAqui())).toThrow(/no tiene nada anotado/);
  });
  it('guarda las categorías propias aunque no haya nada más anotado', async () => {
    await finanzas.cambiar((d) => ponerCategoria(d, 'gasto', 'Mascotas'));
    expect(leerArchivo(copiaDeAqui()).finanzas!.datos.categorias.gasto).toContain('Mascotas');
  });
  it('el nombre del archivo lleva la fecha', () => {
    expect(nombreCopia('2026-12-22', 'json')).toBe('copia-modulos-2026-12-22.json');
  });
});

describe('traer datos de Mis Finanzas', () => {
  it('la primera vez trae todo tal cual y agrega el módulo', async () => {
    const leido = leerArchivo(archivoViejo);
    const plan = planear(datosDeAqui(), leido);
    expect(leido.de).toBe('mis-finanzas');
    expect(plan.deUna).toBe(true);
    await traer(leido, 'juntar');
    expect(ajustes.valor().modulos).toEqual(['finanzas']);
    expect(finanzas.valor().movimientos).toHaveLength(ejemplo(HOY).movimientos.length);
    expect(planear(datosDeAqui(), leido)).toMatchObject({ yaEstaTodo: true, deUna: false, partes: [{ m: { id: 'finanzas' } }] });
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
    expect(finanzas.valor().movimientos).toHaveLength(ejemplo(HOY).movimientos.length + 1);
  });
  it('borrar los datos borra también la foto de antes', async () => {
    await traer(leerArchivo(archivoViejo), 'juntar');
    await borrarDatos('finanzas');
    expect(await leerCajon('finanzas')).toBeUndefined();
    expect(await leerCajon('antes')).toBeUndefined();
  });
  it.each([
    ['vacío', '  ', /vacío/],
    ['que no es una copia', 'hola', /no es una copia/],
    ['cortado a la mitad', archivoViejo.slice(0, 400), /incompleto/],
    ['de otra cosa', '{"a":1}', /no parece una copia/],
    ['con solo un número', '5', /no es una copia/],
    ['de Avocado sin nada', '{"app":"avocado","version":1}', /no tiene nada anotado/],
    ['de un Avocado más nuevo', '{"app":"avocado","version":5}', /Actualiza la app/],
    ['de una versión más nueva', '{"formato":"copia-de-modulos","version":3}', /Actualiza la app/],
    ['con datos más nuevos adentro', '{"formato":"copia-de-modulos","version":2,"datos":{"alimentacion":{"version":3}}}', /Actualiza la app/],
    ['de Mis Finanzas, pero más nuevo', '{"version":3,"movimientos":[]}', /Actualiza la app/],
  ])('un archivo %s se rechaza con una explicación', (_, texto, mensaje) => {
    expect(() => leerArchivo(texto)).toThrow(ArchivoNoSirve);
    expect(() => leerArchivo(texto)).toThrow(mensaje);
  });
});

describe('una copia con un módulo que esta versión no conoce', () => {
  const copia = (otro: unknown) => JSON.stringify({ ...JSON.parse(copiaDeAqui()), datos: { finanzas: JSON.parse(archivoViejo), alimentacion: null, otro } });
  it('no se abre a medias: pide actualizar la app', () => {
    expect(() => leerArchivo(copia({ algo: 1 }))).toThrow(/Actualiza la app/);
  });
  it('si de ese módulo no trae nada, se abre', () => {
    expect(leerArchivo(copia(null)).finanzas?.datos.movimientos.length).toBeGreaterThan(0);
  });
});

describe('traer datos de Avocado', () => {
  it('trae todo y agrega el módulo', async () => {
    const leido = leerArchivo(deAvocado());
    expect(leido).toMatchObject({ de: 'avocado', creada: '2026-12-20T10:00:00.000Z', modulos: ['alimentacion'], finanzas: null });
    expect(faltaPermiso(alimentacion.valor(), leido)).toEqual({ comida: true, peso: true });
    const listo = conPermiso(leido, true, AHORA);
    expect(planear(datosDeAqui(), listo)).toMatchObject({ deUna: true, partes: [{ m: { id: 'alimentacion' } }] });
    await traer(listo, 'reemplazar');
    expect(ajustes.valor()).toMatchObject({ modulos: ['alimentacion'], nombre: 'Persona Inventada' });
    // Lo mismo que había, con el permiso de ahora. Avocado no tiene cocina, así que llega sin nada.
    expect(alimentacion.valor()).toEqual({ ...comida(), cocina: { menu: {}, recetas: [], casa: {}, acabado: {}, basico: false, personas: PERSONAS }, permiso: AHORA, permisoPeso: AHORA });
    expect(JSON.stringify(await leerCajon('alimentacion'))).not.toContain('Persona Inventada');
  });
  it('sin el permiso del peso, no se guarda nada del cuerpo y la meta queda con el mismo número', async () => {
    const leido = leerArchivo(deAvocado());
    const meta = metaKcalDe(leido.alimentacion!.datos);
    await traer(conPermiso(leido, false, AHORA), 'juntar');
    const d = alimentacion.valor();
    expect(tienePeso(d)).toBe(false);
    expect(d).toMatchObject({ permiso: AHORA, permisoPeso: '', cuerpo: null, pesos: {}, metaKcal: meta });
    expect(d.registros).toEqual(comida().registros);
  });
  it('si el archivo no trae peso, no se pide ese permiso', () => {
    const leido = leerArchivo(deAvocado({ perfil: null, pesos: {} }));
    expect(faltaPermiso(alimentacion.valor(), leido)).toEqual({ comida: true, peso: false });
    expect(conPermiso(leido, true, AHORA).alimentacion!.datos).toMatchObject({ permiso: AHORA, permisoPeso: '' });
  });
  it('con el permiso ya dado aquí, no lo vuelve a pedir', () => {
    const d = { ...leerAlimentacion(undefined).datos, permiso: AHORA, permisoPeso: AHORA };
    expect(faltaPermiso(d, leerArchivo(deAvocado()))).toEqual({ comida: false, peso: false });
  });
  it('las copias viejas de Avocado (1, 2 y 3) también sirven', () => {
    const { perfil } = JSON.parse(deAvocado());
    const v1 = leerArchivo(JSON.stringify({ app: 'avocado', version: 1, fecha: AHORA, perfil })).alimentacion!;
    expect(v1.datos).toMatchObject({ cuerpo: comida().cuerpo, registros: [], agua: {} });
    const v3 = leerArchivo(deAvocado({ version: 3, pesos: undefined, suplementos: undefined, tomas: undefined })).alimentacion!;
    expect(v3.datos.registros).toEqual(comida().registros);
    expect(v3.datos).toMatchObject({ pesos: {}, suplementos: [], tomas: {} });
  });
  it('dice qué venía dañado en vez de callarlo', () => {
    const { alimentacion: a } = leerArchivo(deAvocado({ registros: [{ id: 'x' }, ...comida().registros], pesos: { [HOY]: 'mucho' } }));
    expect(a!.descartados).toMatchObject({ registros: 1, pesos: 1, propios: 0 });
    // Aunque esté todo dañado, se explica: no es lo mismo que un archivo vacío.
    expect(leerArchivo('{"app":"avocado","version":4,"registros":[{"id":"x"}]}').alimentacion!.descartados.registros).toBe(1);
  });
  it('juntar dos veces no duplica nada, y se puede devolver', async () => {
    await alimentacion.cambiar((d) => ponerAgua(aceptar(d), '2026-01-05', 750));
    const eran = alimentacion.valor();
    const listo = conPermiso(leerArchivo(deAvocado()), true, AHORA);
    await traer(listo, 'juntar');
    await traer(listo, 'juntar');
    expect(alimentacion.valor().registros).toHaveLength(comida().registros.length);
    expect(alimentacion.valor().agua['2026-01-05']).toBe(750);
    expect(planear(datosDeAqui(), listo).yaEstaTodo).toBe(true);
    // La segunda vez, la foto es de antes de esa segunda vez.
    await traer(listo, 'reemplazar');
    expect(alimentacion.valor().agua['2026-01-05']).toBeUndefined();
    await devolver();
    expect(alimentacion.valor().agua['2026-01-05']).toBe(750);
    expect(eran.agua).toEqual({ '2026-01-05': 750 });
  });
  it('la foto solo guarda los módulos del archivo: devolverse no toca los otros', async () => {
    await anotar('a', 5000);
    await traer(conPermiso(leerArchivo(deAvocado()), true, AHORA), 'juntar');
    await anotar('b', 6000);
    expect(antes.valor()).toMatchObject({ alimentacion: null });
    expect(antes.valor()).not.toHaveProperty('finanzas');
    await devolver();
    expect(finanzas.valor().movimientos.map((m) => m.id)).toEqual(['a', 'b']);
    expect(estaVacio(alimentacion.valor())).toBe(true);
  });
});

describe('el nombre con el que saluda', () => {
  const ponerNombre = (nombre: string) => ajustes.cambiar((a) => ({ ...a, nombre }));
  const nombre = () => ajustes.valor().nombre;
  const suyo = () => conPermiso(leerArchivo(deAvocado()), true, AHORA);
  it('es un texto corto, y si no sirve queda vacío', () => {
    expect(leerNombre('  Ana   María ')).toBe('Ana María');
    expect(leerNombre('N'.repeat(29) + ' de más')).toBe('N'.repeat(29));
    for (const x of [undefined, null, 7, {}, '   ']) expect(leerNombre(x)).toBe('');
    // Quien ya usaba la app tiene los ajustes sin nombre.
    expect(leerAjustes({ version: 1, modulos: ['finanzas'] }).nombre).toBe('');
  });
  it('va en la copia y vuelve con ella; las copias de antes no lo traen', async () => {
    await ponerNombre('Lucía');
    await anotar('a');
    const texto = copiaDeAqui();
    await ponerNombre('');
    expect(leerArchivo(texto).nombre).toBe('Lucía');
    await traer(leerArchivo(texto), 'juntar');
    expect(nombre()).toBe('Lucía');
    const { nombre: _, ...deAntes } = JSON.parse(texto);
    expect(leerArchivo(JSON.stringify(deAntes)).nombre).toBe('');
    await traer(leerArchivo(JSON.stringify(deAntes)), 'reemplazar');
    expect(nombre()).toBe('Lucía');
    expect(leerArchivo(archivoViejo).nombre).toBe('');
  });
  it('al juntar manda el que ya se escribió aquí; al reemplazar, el del archivo; y se puede devolver', async () => {
    await ponerNombre('Lucía');
    await traer(suyo(), 'juntar');
    expect(nombre()).toBe('Lucía');
    await traer(suyo(), 'reemplazar');
    expect(nombre()).toBe('Persona Inventada');
    await devolver();
    expect(nombre()).toBe('Lucía');
  });
  it('una foto que tomó una versión anterior no sabía del nombre: al devolver queda el de ahora', async () => {
    await anotar('a');
    await traer(suyo(), 'reemplazar');
    await antes.cambiar((foto) => {
      const { nombre: _, ...deAntes } = foto!;
      return deAntes;
    });
    await ponerNombre('Lucía');
    await devolver();
    expect(nombre()).toBe('Lucía');
  });
  it('se borra con los datos de Alimentación, también de la foto de antes, y no con los de Finanzas', async () => {
    await ponerNombre('Lucía');
    await anotar('a');
    await alimentacion.cambiar(comida);
    await traer(leerArchivo(copiaDeAqui()), 'reemplazar');
    expect(antes.valor()!.nombre).toBe('Lucía');
    await borrarDatos('alimentacion');
    for (const cajon of ['ajustes', 'antes'] as const) expect(JSON.stringify(await leerCajon(cajon))).not.toContain('Lucía');
    await ponerNombre('Lucía');
    await borrarDatos('finanzas');
    expect(nombre()).toBe('Lucía');
  });
});

describe('borrar datos de salud', () => {
  it('borrar un módulo deja lo del otro, también en la foto de antes', async () => {
    await anotar('a', 5000);
    await alimentacion.cambiar((d) => ponerAgua(aceptar(d), HOY, 500));
    const texto = copiaDeAqui();
    await traer(leerArchivo(texto), 'reemplazar');
    expect(antes.valor()).toMatchObject({ finanzas: { version: 2 }, alimentacion: { version: 2 } });
    await borrarDatos('alimentacion');
    expect(await leerCajon('alimentacion')).toBeUndefined();
    expect(antes.valor()).not.toHaveProperty('alimentacion');
    expect(JSON.stringify(await leerCajon('antes'))).not.toContain('agua');
    expect(finanzas.valor().movimientos).toHaveLength(1);
    await borrarDatos('finanzas');
    expect(await leerCajon('antes')).toBeUndefined();
  });
});

describe('recordar la copia', () => {
  it('cuenta el último cambio de cualquier módulo, pero no solo dar el permiso', async () => {
    expect(ultimoCambio()).toBe('');
    await alimentacion.cambiar((d) => aceptar(d));
    expect(ultimoCambio()).toBe('');
    await alimentacion.cambiar((d) => ({ ...d, pesos: { [HOY]: 70 } }));
    expect(ultimoCambio()).toBe(alimentacion.cambio());
    await new Promise((listo) => setTimeout(listo, 5));
    await anotar('a');
    expect(ultimoCambio()).toBe(finanzas.cambio());
    await new Promise((listo) => setTimeout(listo, 5));
    await alimentacion.cambiar((d) => ({ ...d, metaKcal: 2000 }));
    expect(ultimoCambio()).toBe(alimentacion.cambio());
  });
  /** Mediodía de ese día en la hora del celular: así la prueba da lo mismo en cualquier país. */
  const el = (dia: string) => new Date(`${dia}T12:00:00`).toISOString();
  const a = (desde: string, ultimaCopia = '') => ({ version: 1 as const, nombre: '', modulos: ['finanzas' as const], instrucciones: [], permiso: null, desde, ultimaCopia });
  it('recuerda la primera a la semana', () => {
    expect(copiaAtrasada(a(el('2026-12-18')), el('2026-12-22'), '2026-12-22')).toBeNull();
    expect(copiaAtrasada(a(el('2026-12-10')), el('2026-12-22'), '2026-12-22')).toBe('nunca');
  });
  it('después, cada semana y solo si hubo cambios', () => {
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-12-16')), el('2026-12-22'), '2026-12-22')).toBeNull();
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-12-15')), el('2026-12-22'), '2026-12-22')).toBe(7);
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-11-01')), el('2026-12-22'), '2026-12-22')).toBe(51);
    expect(copiaAtrasada(a(el('2026-01-01'), el('2026-11-01')), el('2026-10-20'), '2026-12-22')).toBeNull();
  });
  it('sin datos no recuerda nada', () => {
    expect(copiaAtrasada(a(''), '', '2026-12-22')).toBeNull();
  });
});
