import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ajustes, leerAjustes } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { armarCopia, borrarDatos, datosDeAqui, devolver, leerArchivo, traer } from '../src/base/copia';
import { sumarDias } from '../src/base/fechas';
import { ALIMENTOS } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import { A_LA_VISTA, MODULOS, type IdModulo } from '../src/modulos/catalogo';
import { CELDAS, HECHOS, SITIOS, type IdCelda } from '../src/panal/celdas';
import { alDia, cuantasLlenas, laQueSigue, loQueLleva, metaDe, usado, type DeDonde } from '../src/panal/cuentas';
import { juntarPanal, leerPanal, panal, sinLoDelModulo, type DatosPanal } from '../src/panal/guardado';
import { ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud } from './ejemplo.mjs';

const HOY = '2026-12-28';
const NUEVO = leerPanal(undefined);
const dias = (n: number, hasta = HOY) => Array.from({ length: n }, (_, i) => sumarDias(hasta, i - n + 1));

/** Lo de cada módulo, como lo entrega su cajón. Lo que no se diga va vacío. */
const de = (crudos: Partial<Record<IdModulo, unknown>> = {}, x: Partial<DeDonde> = {}): DeDonde => ({
  datos: Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.leer(crudos[m.id])])) as DeDonde['datos'],
  ajustes: { ultimaCopia: '' },
  hoy: HOY,
  ...x,
});
const llenas = (p: DatosPanal) => Object.keys(p.llenas).toSorted();
const con = (id: IdCelda, crudos: Partial<Record<IdModulo, unknown>>, x?: Partial<DeDonde>) => loQueLleva(NUEVO, de(crudos, x))[id];

describe('las celdas', () => {
  it('cada módulo tiene la suya, y ninguna queda encima de otra', () => {
    expect(A_LA_VISTA.filter((m) => !(m.id in SITIOS))).toEqual([]);
    expect(CELDAS).toHaveLength(17);
    expect(new Set(Object.values(SITIOS).map(String)).size).toBe(17);
    // Las de los renglones de 4 van corridas media celda.
    for (const [f, c] of Object.values(SITIOS)) expect(c % 1, `${f} ${c}`).toBe(f % 2 ? 0.5 : 0);
  });
  it('sin nada anotado no lleva nada', () => {
    expect(alDia(NUEVO, de())).toBe(NUEVO);
    expect(new Set(Object.values(loQueLleva(NUEVO, de())))).toEqual(new Set([0]));
  });
});

describe('usar un módulo', () => {
  it('se llena al séptimo día, sean o no seguidos, y dos veces en un día cuentan una', () => {
    let p = NUEVO;
    for (const [i, dia] of ['01', '03', '04', '10', '11', '20'].entries()) {
      p = usado(usado(p, 'animo', `2026-12-${dia}`), 'animo', `2026-12-${dia}`);
      p = alDia(p, de({}, { hoy: `2026-12-${dia}` }));
      expect(loQueLleva(p, de()).animo).toBe(i + 1);
      expect(p.llenas.animo).toBeUndefined();
    }
    p = alDia(usado(p, 'animo', '2026-12-25'), de({}, { hoy: '2026-12-25' }));
    expect([p.llenas, p.nuevas, p.dias.animo]).toEqual([{ animo: '2026-12-25' }, ['animo'], undefined]);
    // Después ya no se apunta nada más.
    expect(usado(p, 'animo', HOY)).toBe(p);
    expect(alDia(p, de())).toBe(p);
  });
  it('lo que ya estaba anotado cuenta, y se llenó el día que fue', () => {
    const finanzas = { ...ejemploCompleto(HOY), metas: [] };
    const p = alDia(NUEVO, de({ finanzas }));
    const suyos = [...new Set(finanzas.movimientos.map((m: { fecha: string }) => m.fecha))].toSorted();
    expect(p.llenas.finanzas).toBe(suyos[6]);
  });
  it('lo de otro día por venir no cuenta', () => {
    const p = { ...NUEVO, dias: { salud: dias(7, sumarDias(HOY, 3)) } };
    expect(loQueLleva(p, de()).salud).toBe(4);
  });
  it('una llena no se vacía aunque se borre todo', () => {
    const p = alDia(NUEVO, de({ finanzas: ejemploCompleto(HOY) }));
    expect(p.llenas.finanzas).toBeTruthy();
    expect(alDia(p, de()).llenas).toEqual(p.llenas);
    expect(loQueLleva(p, de()).finanzas).toBe(7);
  });
  it('con todos llenos se llena la del centro, en la misma pasada', () => {
    const p = alDia({ ...NUEVO, dias: Object.fromEntries(MODULOS.map((m) => [m.id, dias(7)])) }, de());
    expect(llenas(p)).toEqual([...A_LA_VISTA.map((m) => m.id), 'todo'].toSorted());
  });
});

describe('lo que se hace', () => {
  it('una meta que se completó ahorrando, no una que ya estaba completa', () => {
    const base = ejemploCompleto(HOY);
    const meta = (aportes: unknown[]) => ({ finanzas: { ...base, metas: [{ id: 'm', nombre: 'Viaje', objetivo: 100000, fechaLimite: '', aportes }] } });
    expect(con('meta', meta([{ fecha: HOY, monto: 99999 }]))).toBe(0);
    expect(con('meta', meta([{ fecha: HOY, monto: 100000 }]))).toBe(1);
    expect(con('meta', meta([{ fecha: HOY, monto: 100000, inicial: true }]))).toBe(0);
  });
  it('la lista completa: se compró, y no quedó nada en la lista', () => {
    const base = ejemploMercado(HOY);
    const sinLista = { ...base, cosas: base.cosas.map((c: object) => ({ ...c, lista: '' })) };
    expect(con('lista', { mercado: base })).toBe(0);
    expect(con('lista', { mercado: sinLista })).toBe(1);
    expect(con('lista', { mercado: { ...sinLista, compras: [] } })).toBe(0);
  });
  it('los ejemplos de los demás módulos llenan lo que deben', () => {
    const p = alDia(NUEVO, de({
      habitos: ejemploHabitos(HOY), casa: ejemploCasa(HOY), estanteria: ejemploEstanteria(HOY), animo: ejemploAnimo(HOY), almanaque: ejemploAlmanaque(HOY),
      salud: ejemploSalud(HOY), alimentacion: ejemploComida(HOY, ALIMENTOS),
    }));
    expect([p.llenas.casa, p.llenas.oficios]).toEqual([undefined, undefined]); // Casa está apagado
    for (const id of ['habitos', 'mes', 'estanteria', 'libro', 'animo', 'alimentacion'] as const) expect(p.llenas[id], id).toBeTruthy();
  });
  it('la copia, cuando se ha guardado una', () => {
    expect(con('copia', {}, { ajustes: { ultimaCopia: '2026-12-20T10:00:00.000Z' } })).toBe(1);
  });
  it('la de madrugada, solo si es de madrugada', () => {
    expect(alDia(NUEVO, de({}, { madrugada: true })).nuevas).toEqual(['luna']);
    expect(alDia(NUEVO, de({}, { madrugada: false })).nuevas).toEqual([]);
  });
});

describe('lo cocinado', () => {
  const menu = (cuales: Record<string, string[]>) => ({
    ...ejemploComida(HOY, ALIMENTOS),
    cocina: { menu: Object.fromEntries(Object.entries(cuales).map(([dia, l]) => [dia, l.map((receta) => ({ receta, personas: 2, hecho: 'cocinado', pedido: {} }))])), recetas: [], casa: {}, personas: 2 },
  });
  it('se acuerda de lo que el menú ya borró, y no lo cuenta dos veces', () => {
    const viejo = '2026-11-20';
    let p = alDia(NUEVO, de({ alimentacion: menu({ [viejo]: ['ajiaco'] }) }, { hoy: viejo }));
    p = alDia(p, de({ alimentacion: menu({ [HOY]: ['sudado'] }) }));
    p = alDia(p, de({ alimentacion: menu({ [HOY]: ['sudado'] }) }));
    expect(p.platos).toEqual([`${viejo} ajiaco`, `${HOY} sudado`]);
  });
  it('si se deshizo hace poco, deja de contar', () => {
    const p = alDia(NUEVO, de({ alimentacion: menu({ [HOY]: ['sudado'] }) }));
    expect(alDia(p, de({ alimentacion: menu({}) })).platos).toEqual([]);
  });
  it('diez platos llenan una, y siete veces el mismo, la secreta', () => {
    const varios = ['ajiaco', 'sudado', 'crema'];
    const diez = Object.fromEntries(dias(10).map((d, i) => [d, [varios[i % 3]]]));
    expect(llenas(alDia(NUEVO, de({ alimentacion: menu(diez) })))).toContain('platos');
    expect(alDia(NUEVO, de({ alimentacion: menu(diez) })).llenas.pez).toBeUndefined();
    const siete = Object.fromEntries(dias(7).map((d) => [d, ['mojarra']]));
    expect(alDia(NUEVO, de({ alimentacion: menu(siete) })).llenas.pez).toBe(HOY);
  });
});

describe('Casa, que está apagado', () => {
  it('la celda que ya estaba llena sigue guardada, y no se cuenta ni se anuncia', () => {
    const p = leerPanal({ version: 1, llenas: { casa: HOY, oficios: HOY, animo: HOY }, nuevas: ['casa', 'animo'] });
    expect([llenas(p), p.nuevas, cuantasLlenas(p)]).toEqual([['animo', 'casa', 'oficios'], ['animo'], 1]);
    expect(llenas(alDia(p, de()))).toEqual(['animo', 'casa', 'oficios']);
  });
});

describe('la que sigue', () => {
  it('es la más cercana, y nunca una secreta', () => {
    const p = { ...NUEVO, dias: { salud: dias(3), animo: dias(6) }, platos: dias(6, '2026-10-01').map((d) => `${d} mojarra`) };
    const lleva = loQueLleva(p, de());
    expect([lleva.pez, metaDe('pez')]).toEqual([6, HECHOS.pez.meta]);
    expect(laQueSigue(p, lleva)).toBe('animo');
  });
});

describe('guardado', () => {
  const lleno: DatosPanal = { version: 1, llenas: { casa: '2026-12-20', luna: '2026-12-21' }, nuevas: ['luna'], dias: { animo: ['2026-12-27', HOY] }, platos: ['2026-12-01 ajiaco'] };
  const TODO = ['ajustes', 'antes', 'mensajeria', 'panal', ...MODULOS.map((m) => m.id)];
  beforeEach(async () => {
    await cambiarVarios(TODO, () => ({ ...Object.fromEntries(TODO.map((c) => [c, undefined])), ajustes: { ...leerAjustes(null), modulos: ['finanzas'] }, finanzas: ejemploCompleto(HOY) }));
  });
  const copia = (p?: DatosPanal) => leerArchivo(JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), '2026-12-28T12:00:00.000Z', [], p)));

  it('lo que no sirve se descarta sin fallar', () => {
    for (const x of [null, 3, 'x', [], { llenas: 4, nuevas: {}, dias: [], platos: 'x' }]) expect(leerPanal(x)).toEqual(NUEVO);
    expect(leerPanal({ llenas: { mercado: HOY, otra: HOY, animo: 'ayer' }, nuevas: ['mercado', 'mercado', 'animo'], dias: { mercado: [HOY], salud: [HOY, HOY, 'x'], nada: [HOY] }, platos: [HOY, `${HOY} ajiaco`, 5] })).toEqual({
      version: 1, llenas: { mercado: HOY }, nuevas: ['mercado'], dias: { salud: [HOY] }, platos: [`${HOY} ajiaco`],
    });
    expect(() => leerPanal({ version: 2 })).toThrow();
    expect(leerPanal(JSON.parse(JSON.stringify(lleno)))).toEqual(lleno);
  });
  it('va en la copia, y al traerla se junta sin perder nada', async () => {
    await panal.cambiar(() => ({ ...NUEVO, llenas: { casa: '2026-12-25', meta: '2026-12-22' }, dias: { animo: ['2026-12-26'] } }));
    const antesDeTraer = panal.valor();
    for (const modo of ['juntar', 'reemplazar'] as const) {
      await traer(copia(lleno), modo);
      expect(panal.valor().llenas).toEqual({ casa: '2026-12-20', luna: '2026-12-21', meta: '2026-12-22' });
      expect(panal.valor().dias.animo).toEqual(['2026-12-26', '2026-12-27', HOY]);
      expect(panal.valor().platos).toEqual(lleno.platos);
      await devolver();
      expect(panal.valor()).toEqual(antesDeTraer);
    }
  });
  it('una copia de antes, sin panal, no toca el de aquí', async () => {
    await panal.cambiar(() => lleno);
    await traer(copia(), 'reemplazar');
    expect(panal.valor()).toEqual(lleno);
  });
  it('al borrar los datos de un módulo, su celda llena se queda', async () => {
    await panal.cambiar(() => lleno);
    await borrarDatos('casa');
    expect(panal.valor().llenas).toEqual(lleno.llenas);
    expect(sinLoDelModulo(lleno, 'animo').dias).toEqual({});
    expect(sinLoDelModulo(lleno, 'alimentacion').platos).toEqual([]);
  });
  it('juntar dos veces lo mismo da lo mismo', () => {
    expect(juntarPanal(lleno, lleno)).toEqual(lleno);
  });
});
