import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { hoyISO, sumarDias } from '../src/base/fechas';
import { alimentacion } from '../src/modulos/alimentacion/datos';
import { metaDelHabito } from '../src/modulos/alimentacion/metaDeAgua';
import { recibe } from '../src/modulos/alimentacion/recibe';
import { verCartelera } from '../src/modulos/cartelera';
import { cambiarHabito, marcar, nuevoHabito, pausar, quitarHabito, sembrar, sumar, tocar, type LoSuyo } from '../src/modulos/habitos/cambios';
import { cuantoLleva, noSeDevuelve, noSeDevuelveElDia } from '../src/modulos/habitos/cuentas';
import { habitos } from '../src/modulos/habitos/datos';
import { anotarAlla } from '../src/modulos/habitos/enLosDos';

/** El agua es un hábito: sale en Alimentación solo si se sembró, y los vasos son una sola cuenta. */

const HOY = hoyISO();
const dia = (n: number) => sumarDias(HOY, n);
const suyo = (x: Partial<LoSuyo> = {}): LoSuyo => ({ nombre: 'Tomar agua', rato: 'dia', forma: 'cinco', color: 'azul', solo: 'agua', dias: [0, 1, 2, 3, 4, 5, 6], veces: 0, meta: 8, ...x });
const nuevo = (desde = dia(-5), x: Partial<LoSuyo> = {}) => ({ ...nuevoHabito(suyo(x), desde), id: 'agua' });
const meta = (fecha = HOY) => metaDelHabito(verCartelera('vasos'), fecha) / 250;

beforeEach(async () => {
  vi.stubGlobal('document', new EventTarget());
  await cambiarVarios(['ajustes', 'habitos', 'alimentacion'], () => ({ ajustes: undefined, habitos: undefined, alimentacion: undefined }));
  await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'habitos'), 'alimentacion'));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('si el agua sale en Alimentación, y con qué meta', () => {
  it('solo si se sembró, desde ese día', async () => {
    expect(meta()).toBe(0);
    await habitos.cambiar((d) => sembrar(d, nuevo()));
    expect([meta(dia(-6)), meta(dia(-5)), meta()]).toEqual([0, 8, 8]);
  });
  it('uno que no es de agua, o que no la comparte, no cuenta', async () => {
    await habitos.cambiar((d) => sembrar(sembrar(d, { ...nuevo(), solo: '' }), { ...nuevo(), id: 'g', solo: 'gastos' }));
    expect(meta()).toBe(0);
  });
  it('en pausa, si se quita o si se quita Hábitos, deja de salir', async () => {
    await habitos.cambiar((d) => pausar(sembrar(d, nuevo()), 'agua', HOY, true));
    expect([meta(dia(-1)), meta()]).toEqual([8, 0]);
    await habitos.cambiar((d) => pausar(d, 'agua', HOY, false));
    expect(meta()).toBe(8);
    await ajustes.cambiar((a) => quitarModulo(a, 'habitos'));
    expect(meta()).toBe(0);
    await ajustes.cambiar((a) => ponerModulo(a, 'habitos'));
    await habitos.cambiar((d) => quitarHabito(d, 'agua', HOY));
    expect(meta()).toBe(0);
  });
  it('al cambiar la meta, los días de antes siguen con la suya; con dos, manda la mayor', async () => {
    await habitos.cambiar((d) => cambiarHabito(sembrar(d, nuevo()), 'agua', suyo({ meta: 10 }), HOY));
    expect([meta(dia(-1)), meta()]).toEqual([8, 10]);
    await habitos.cambiar((d) => sembrar(d, { ...nuevo(dia(-5), { meta: 1 }), id: 'limon' }));
    expect(meta()).toBe(10);
  });
  it('si se sembró con la fecha adelantada, sale desde hoy', async () => {
    await habitos.cambiar((d) => sembrar(d, nuevo(dia(3))));
    expect(meta()).toBe(8);
  });
});

describe('marcar el agua desde Hábitos', () => {
  const lleva = (fecha = HOY) => cuantoLleva(habitos.valor().habitos[0], fecha);
  const ml = (fecha = HOY) => alimentacion.valor().agua[fecha];
  beforeEach(async () => {
    await habitos.cambiar((d) => sembrar(d, nuevo()));
  });

  it('queda en Alimentación, y se suma a lo que ya había allá', async () => {
    await alimentacion.cambiar((d) => ({ ...d, agua: { [HOY]: 750, [dia(-1)]: 500 } }));
    await anotarAlla('agua', HOY, (d) => tocar(d, 'agua', HOY));
    expect([ml(), ml(dia(-1)), lleva(), habitos.valor().habitos[0].hechos]).toEqual([1000, 500, 4, {}]);
  });
  it('cada toque cuenta, por seguidos que vayan, y también se devuelven', async () => {
    await Promise.all([1, 1, 1, -1, 1].map((n) => anotarAlla('agua', HOY, (d) => sumar(d, 'agua', HOY, n as 1 | -1))));
    expect([ml(), lleva()]).toEqual([750, 3]);
    await Promise.all([1, 2, 3, 4].map(() => anotarAlla('agua', HOY, (d) => sumar(d, 'agua', HOY, -1))));
    expect([alimentacion.valor().agua, lleva()]).toEqual([{}, 0]);
  });
  it('lo que se había marcado solo aquí pasa allá con el primer toque', async () => {
    await habitos.cambiar((d) => marcar(d, 'agua', HOY, 3));
    await anotarAlla('agua', HOY, (d) => sumar(d, 'agua', HOY, 1));
    expect([ml(), lleva()]).toEqual([1000, 4]);
  });
  it('un día completo se pone y se quita', async () => {
    await anotarAlla('agua', dia(-2), (d) => marcar(d, 'agua', dia(-2), 8));
    expect([ml(dia(-2)), lleva(dia(-2))]).toEqual([2000, 8]);
    await anotarAlla('agua', dia(-2), (d) => marcar(d, 'agua', dia(-2), 0));
    expect([ml(dia(-2)), lleva(dia(-2))]).toEqual([undefined, 0]);
  });
  it('si un toque falla, el siguiente sí se guarda', async () => {
    await expect(anotarAlla('agua', HOY, () => { throw new Error('a propósito'); })).rejects.toThrow('a propósito');
    await anotarAlla('agua', HOY, (d) => sumar(d, 'agua', HOY, 1));
    expect(ml()).toBe(250);
  });
});

it('qué se puede devolver con un toque en Hábitos', () => {
  const con = (pide: number, van: number) => ({ ...nuevo(dia(-5), { meta: pide }), vistos: { [HOY]: van } });
  const no = (pide: number, van: number, juntos: boolean) => [noSeDevuelve(con(pide, van), HOY, juntos), noSeDevuelveElDia(con(pide, van), HOY, juntos)];
  expect([no(8, 8, false), no(8, 8, true), no(8, 9, true), no(1, 1, true), no(1, 5, true), no(8, 3, false)]).toEqual([[true, true], [false, false], [false, true], [false, false], [true, true], [false, false]]);
});

it('al deshacer el encargo vuelve lo que había, si después no se anotó más', () => {
  const { anotar, quitar } = recibe.agua!;
  const antes = { ...alimentacion.valor(), agua: { [HOY]: 500 } };
  const x = { id: HOY, fecha: HOY, vasos: 5 };
  const despues = anotar(antes, x);
  expect(despues.agua).toEqual({ [HOY]: 1250 });
  expect(quitar(despues, x, antes, despues).agua).toEqual({ [HOY]: 500 });
  const luego = { ...despues, agua: { [HOY]: 1500 } };
  expect(quitar(luego, x, antes, despues)).toBe(luego);
});
