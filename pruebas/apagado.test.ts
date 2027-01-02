import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ajustes, leerAjustes, ponerModulo } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { armarCopia, borrarDatos, datosDeAqui, devolver, leerArchivo, traer } from '../src/base/copia';
import { casa } from '../src/modulos/casa/datos';
import { A_LA_VISTA, MODULOS, modulo, seUsa, type IdModulo } from '../src/modulos/catalogo';
import { leerMensajeria } from '../src/mensajeria/guardado';
import { repartir } from '../src/mensajeria/repartir';
import type { Contexto } from '../src/mensajeria/tipos';
import { ejemploCasa, nota } from './ejemplo.mjs';

/** Casa está apagado: no se ve ni se puede poner, pero lo que la gente anotó en él no se pierde. */

const HOY = '2026-12-28';
const AHORA = `${HOY}T12:00:00.000Z`;
const CAJONES = ['ajustes', 'antes', 'mensajeria', 'panal', 'cosecha', ...MODULOS.map((m) => m.id)];
const suyo = () => casa.leer(ejemploCasa(HOY));
beforeEach(() => cambiarVarios(CAJONES, () => Object.fromEntries(CAJONES.map((c) => [c, undefined]))));

describe('un módulo apagado', () => {
  it('es Casa, y solo Casa', () => {
    expect(MODULOS.filter((m) => !A_LA_VISTA.includes(m)).map((m) => m.id)).toEqual(['casa']);
    expect([seUsa('casa'), seUsa('mercado'), seUsa('otro')]).toEqual([false, true, false]);
  });
  it('quien lo tenía puesto ya no lo ve, y no se puede volver a poner', () => {
    const a = leerAjustes({ version: 1, modulos: ['finanzas', 'casa', 'mercado'], instrucciones: ['casa', 'mercado'] });
    expect([a.modulos, a.instrucciones]).toEqual([['finanzas', 'mercado'], ['mercado']]);
    expect(ponerModulo(a, 'casa')).toBe(a);
  });
  it('lo anotado va en la copia, y al traerla queda guardado sin ponerse', async () => {
    await cambiarVarios(['casa', 'ajustes'], () => ({ casa: suyo(), ajustes: { ...leerAjustes(null), modulos: ['mercado'] } }));
    const copia = JSON.stringify({ ...armarCopia(ajustes.valor(), datosDeAqui(), AHORA), modulos: ['mercado', 'casa'] });
    await borrarDatos('casa');
    expect(modulo('casa').vacio(casa.valor())).toBe(true);
    await traer(leerArchivo(copia), 'juntar');
    expect([casa.valor(), ajustes.valor().modulos]).toEqual([suyo(), ['mercado']]);
    await devolver();
    expect([modulo('casa').vacio(casa.valor()), ajustes.valor().modulos]).toEqual([true, ['mercado']]);
  });
});

describe('Mensajería, con Casa apagado', () => {
  const con = (notas: object[] = []): Contexto => {
    const datos = Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.leer(m.id === 'casa' ? ejemploCasa(HOY) : m.id === 'almanaque' ? { version: 1, notas } : undefined)]));
    return { hoy: HOY, ahora: '10:00', aprendido: new Map(), modulos: A_LA_VISTA.map((m) => m.id) as IdModulo[], ...datos } as unknown as Contexto;
  };
  it('no manda nada a Casa, ni ofrece descargarlo', () => {
    expect(repartir('Lavé el tanque', con()).encargos).toEqual([]);
  });
  it('si eso estaba escrito en Almanaque, lo tacha', () => {
    const { encargos } = repartir('Lavé el tanque', con([nota('n1', 'Lavar el tanque', HOY)]));
    expect(encargos.map((e) => [e.a, e.dato.que])).toEqual([['almanaque', 'hecho']]);
  });
  it('lo que se estaba corrigiendo para Casa vuelve a quedar sin repartir', () => {
    const cambios = { 'lavé el tanque': { a: 'casa', clase: 'hecho', pone: {} }, 'caminé': { a: 'salud', clase: 'mover', pone: {} } };
    const b = leerMensajeria({ version: 1, borrador: { texto: 'lavé el tanque. caminé', cambios, agregar: ['casa', 'salud'], con: __VERSION_APP__ } }).borrador;
    expect([Object.keys(b.cambios), b.agregar]).toEqual([['caminé'], ['salud']]);
  });
});
