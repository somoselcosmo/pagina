import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes } from '../src/base/ajustes';
import { leerCajon } from '../src/base/almacen';
import { cambiarVarios } from '../src/base/cajon';
import { antes, armarCopia, datosDeAqui, devolver, leerArchivo } from '../src/base/copia';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import * as avocado from '../src/modulos/alimentacion/avocado/lib/almacen';
import type { Perfil, Registro } from '../src/modulos/alimentacion/avocado/lib/tipos';
import { alimentacion } from '../src/modulos/alimentacion/datos';
import { estaVacio, leerAlimentacion } from '../src/modulos/alimentacion/leer';
import { conectar } from '../src/modulos/alimentacion/puente';
import { ejemploComida } from './ejemplo.mjs';

/** Avocado guarda y lee como siempre; aquí se mira que todo llegue al cajón de la app, y que nada se pierda. */

const HOY = '2026-12-22';
const comida = () => leerAlimentacion(ejemploComida(HOY, ALIMENTOS)).datos;
const registro = (id: string): Registro => ({ ...comida().registros[0], id, fecha: HOY });
const { cuerpo } = comida();
const perfil: Perfil = { nombre: 'Lucía', ...cuerpo! };

/** Lo que el celular tiene guardado para Avocado, el de verdad, que vive en la misma dirección. */
const delAvocadoPublicado = { 'avocado.perfil': 'suyo', 'avocado.registros': 'suyos', 'avocado.ultimaCopia': 'suya' };
let guardadoAparte: Map<string, string>;
let soltar = () => {};

function abrir() {
  const p = {
    guardar: vi.fn(async (cambio: () => Promise<unknown>) => cambio().then(() => true, () => false)),
    alFallar: vi.fn(),
    alCambiar: vi.fn(),
  };
  soltar = conectar(p);
  return p;
}
/** Espera a que el celular tenga esto guardado de verdad. */
const guardado = (que: object) => vi.waitFor(async () => expect((await leerCajon('alimentacion'))?.valor).toMatchObject(que));

beforeEach(async () => {
  guardadoAparte = new Map(Object.entries(delAvocadoPublicado));
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => guardadoAparte.get(k) ?? null,
      setItem: (k: string, v: string) => void guardadoAparte.set(k, v),
      removeItem: (k: string) => void guardadoAparte.delete(k),
    },
  });
  await cambiarVarios(['ajustes', 'finanzas', 'alimentacion', 'antes'], () => ({ ajustes: undefined, finanzas: undefined, alimentacion: undefined, antes: undefined }));
});
afterEach(() => {
  soltar();
  vi.unstubAllGlobals();
  for (const [clave, valor] of Object.entries(delAvocadoPublicado)) expect(guardadoAparte.get(clave)).toBe(valor);
});

describe('lo que Avocado lee', () => {
  it('es lo que hay en la app', async () => {
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Lucía' }));
    await alimentacion.cambiar(() => ({ ...comida(), metaKcal: 2100, metaAguaMl: 3000 }));
    abrir();
    const d = alimentacion.valor();
    const { pesoKg, ...resto } = perfil;
    expect(avocado.leerPerfil()).toMatchObject({ ...resto, metaManualKcal: 2100, metaAguaMl: 3000 });
    expect(avocado.leerRegistros()).toEqual(d.registros);
    expect(avocado.leerPropios()).toEqual(d.propios);
    expect([avocado.leerAgua(), avocado.leerPesos(), avocado.leerTomas()]).toEqual([d.agua, d.pesos, d.tomas]);
    expect(avocado.leerSuplementos()).toEqual(d.suplementos);
  });
  it('sin perfil o sin nombre empieza por la bienvenida, aunque ya haya comidas anotadas', async () => {
    await alimentacion.cambiar(() => ({ ...comida(), cuerpo: null }));
    abrir();
    expect(avocado.leerPerfil()).toBeNull();
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Lucía' }));
    expect(avocado.leerPerfil()).toBeNull();
    await alimentacion.cambiar(comida);
    expect(avocado.leerPerfil()).toMatchObject({ nombre: 'Lucía' });
    await ajustes.cambiar((a) => ({ ...a, nombre: '' }));
    expect(avocado.leerPerfil()).toBeNull();
  });
});

describe('lo que Avocado guarda', () => {
  it('queda en el cajón de la app; lo de un mismo toque, todo junto', async () => {
    const eran = { ...comida(), cuerpo: null, pesos: {} };
    await alimentacion.cambiar(() => eran);
    const p = abrir();
    // Así termina la bienvenida.
    avocado.guardarPerfil(perfil);
    avocado.guardarPesos({ [HOY]: 77 });
    // Lo recién escrito ya se puede leer, aunque todavía vaya en camino.
    expect(avocado.leerPerfil()).toEqual(perfil);
    await guardado({ cuerpo, pesos: { [HOY]: 77 }, registros: eran.registros });
    expect(p.guardar).toHaveBeenCalledTimes(1);
    expect(ajustes.valor().nombre).toBe('Lucía');
    expect(JSON.stringify((await leerCajon('alimentacion'))!.valor)).not.toContain('Lucía');
    expect(p.alCambiar).not.toHaveBeenCalled();
  });
  it('con cada cosa que se anota, lo demás queda como estaba', async () => {
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Lucía' }));
    await alimentacion.cambiar(comida);
    const p = abrir();
    const nuevos = [...avocado.leerRegistros(), registro('nuevo')];
    avocado.guardarRegistros(nuevos);
    await guardado({ registros: nuevos });
    avocado.guardarAgua({ [HOY]: 500 });
    avocado.guardarSuplementos([]);
    await guardado({ ...comida(), registros: nuevos, agua: { [HOY]: 500 }, suplementos: [] });
    expect(p.guardar).toHaveBeenCalledTimes(2);
    expect(p.alCambiar).not.toHaveBeenCalled();
  });
  it('muchos toques seguidos quedan todos, en orden', async () => {
    abrir();
    for (let ml = 250; ml <= 5000; ml += 250) {
      avocado.guardarAgua({ [HOY]: ml });
      if (ml % 1000 === 0) await Promise.resolve();
    }
    await guardado({ agua: { [HOY]: 5000 } });
  });
  it('la fecha de su última copia va con otro nombre: la de Avocado no se toca', () => {
    abrir();
    expect(avocado.leerUltimaCopia()).toBeNull();
    avocado.guardarUltimaCopia('2026-12-22T10:00:00.000Z');
    expect(avocado.leerUltimaCopia()).toBe('2026-12-22T10:00:00.000Z');
    expect(guardadoAparte.get('alimentacion.ultimaCopia')).toBe('2026-12-22T10:00:00.000Z');
  });
});

describe('cuando algo sale mal', () => {
  it('si no se pudo guardar, se avisa, se vuelve a lo que había y lo siguiente sí se guarda', async () => {
    const p = abrir();
    avocado.guardarAgua({ [HOY]: 250 });
    await guardado({ agua: { [HOY]: 250 } });
    p.guardar.mockImplementationOnce(async () => false);
    avocado.guardarAgua({ [HOY]: 500 });
    await vi.waitFor(() => expect(p.alFallar).toHaveBeenCalledTimes(1));
    expect(avocado.leerAgua()).toEqual({ [HOY]: 250 });
    avocado.guardarAgua({ [HOY]: 750 });
    await guardado({ agua: { [HOY]: 750 } });
    expect(p.alFallar).toHaveBeenCalledTimes(1);
  });
  it('lo último que se tocó se guarda aunque ya se haya salido de Alimentación', async () => {
    const p = abrir();
    avocado.guardarAgua({ [HOY]: 250 });
    soltar();
    await guardado({ agua: { [HOY]: 250 } });
    expect(p.alFallar).not.toHaveBeenCalled();
  });
  it('si los datos cambian por fuera, Avocado los vuelve a leer', async () => {
    const p = abrir();
    avocado.guardarAgua({ [HOY]: 250 });
    await guardado({ agua: { [HOY]: 250 } });
    expect(p.alCambiar).not.toHaveBeenCalled();
    await alimentacion.cambiar((d) => ({ ...d, agua: { [HOY]: 1000 } }));
    expect(p.alCambiar).toHaveBeenCalledTimes(1);
    expect(avocado.leerAgua()).toEqual({ [HOY]: 1000 });
  });
});

describe('sus copias y borrar todo', () => {
  it('restaurar una copia de Avocado reemplaza todo, y se puede volver a como estaba', async () => {
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Ana', modulos: ['alimentacion'] }));
    const eran = { ...comida(), agua: { '2026-01-05': 750 } };
    await alimentacion.cambiar(() => eran);
    const p = abrir();
    const suya = { ...avocado.crearRespaldo(), perfil, registros: [registro('de-la-copia')], agua: { [HOY]: 500 } };
    avocado.aplicarRespaldo(avocado.leerRespaldo(JSON.stringify(suya)));
    await guardado({ registros: [registro('de-la-copia')], agua: { [HOY]: 500 } });
    await vi.waitFor(() => expect(ajustes.valor().nombre).toBe('Lucía'));
    expect(p.alCambiar).not.toHaveBeenCalled();
    expect(antes.valor()).toMatchObject({ nombre: 'Ana', alimentacion: eran });
    await devolver();
    expect(alimentacion.valor()).toEqual(eran);
    expect(ajustes.valor().nombre).toBe('Ana');
    expect(p.alCambiar).toHaveBeenCalled();
  });
  it('la copia que guarda Avocado también la abre la app, y al revés: la de la app trae lo que se anotó en Avocado', async () => {
    abrir();
    avocado.guardarPerfil(perfil);
    avocado.guardarRegistros(comida().registros);
    await guardado({ registros: comida().registros, cuerpo });
    const leido = leerArchivo(JSON.stringify(avocado.crearRespaldo()));
    expect(leido).toMatchObject({ de: 'avocado', nombre: 'Lucía' });
    expect(leido.alimentacion!.datos.registros).toEqual(comida().registros);
    const deLaApp = leerArchivo(JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), HOY)));
    expect(deLaApp.alimentacion!.datos).toEqual(alimentacion.valor());
  });
  it('«Borrar todo» de Avocado no deja nada, ni el nombre ni la foto de antes', async () => {
    await ajustes.cambiar((a) => ({ ...a, nombre: 'Lucía' }));
    await alimentacion.cambiar(comida);
    const p = abrir();
    avocado.guardarPerfil(null);
    avocado.guardarRegistros([]);
    avocado.guardarPropios([]);
    avocado.guardarAgua({});
    avocado.guardarPesos({});
    avocado.guardarSuplementos([]);
    avocado.guardarTomas({});
    expect(avocado.leerPerfil()).toBeNull();
    await vi.waitFor(async () => expect(await leerCajon('alimentacion')).toBeUndefined());
    await vi.waitFor(() => expect(ajustes.valor().nombre).toBe(''));
    expect(estaVacio(alimentacion.valor())).toBe(true);
    expect(await leerCajon('antes')).toBeUndefined();
    expect(p.alCambiar).not.toHaveBeenCalled();
    // Y se puede empezar de nuevo.
    avocado.guardarPerfil(perfil);
    await guardado({ cuerpo, registros: [] });
    expect(p.alCambiar).not.toHaveBeenCalled();
  });
});
