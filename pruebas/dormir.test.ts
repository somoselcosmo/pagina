import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { hoyISO, sumarDias } from '../src/base/fechas';
import { verCartelera } from '../src/modulos/cartelera';
import { alcanza, conHoras, deDormir, deDosHoras, enHorasDichas, loQuePide } from '../src/modulos/dormir';
import { cambiarHabito, marcar, nuevoHabito, sembrar, type LoSuyo } from '../src/modulos/habitos/cambios';
import { cumplido, delDia, noSeDevuelve, planActual, porMarcar } from '../src/modulos/habitos/cuentas';
import { habitos } from '../src/modulos/habitos/datos';
import { anotarNoche, conSuMeta, metaQueCambia } from '../src/modulos/habitos/enLosDos';
import { entender } from '../src/modulos/habitos/entender';
import { leerHabitos } from '../src/modulos/habitos/leer';
import { sugerencias } from '../src/modulos/habitos/sugerencias';
import { cuando, deUnirlo, notaDe } from '../src/modulos/habitos/textos';
import { conLoVisto, yaNoAlcanza } from '../src/modulos/habitos/vistos';
import { conSueno, ponerNoche } from '../src/modulos/salud/cambios';
import { metaYHabito } from '../src/modulos/salud/conOtros';
import { salud } from '../src/modulos/salud/datos';

/** Dormir es un hábito: se marca solo con las noches de Salud, y cuánto se quiere dormir es lo mismo en los dos. */

const HOY = hoyISO();
const dia = (n: number) => sumarDias(HOY, n);
const NBSP = /\u00a0/g;

describe('qué hábitos son de dormir', () => {
  it.each([
    ['Dormir 7 horas', { que: 'horas', min: 420 }], ['dormir ocho horas', { que: 'horas', min: 480 }], ['Dormir 7 horas y media', { que: 'horas', min: 450 }], ['Dormir 7:30 horas', { que: 'horas', min: 450 }], ['Dormir 7h', { que: 'horas', min: 420 }],
    ['Dormir al menos 7 horas', { que: 'horas', min: 420 }], ['Dormir de 7 a 8 horas', { que: 'horas', min: 420 }], ['Dormir más de 6 horas', { que: 'horas', min: 360 }], ['Dormir mejor', { que: 'horas', min: 0 }], ['Dormir bien', { que: 'horas', min: 0 }],
    ['Acostarme temprano', { que: 'temprano', antes: null }], ['Acostarme más temprano', { que: 'temprano', antes: null }], ['Irme a dormir temprano', { que: 'temprano', antes: null }],
    ['Dormirme antes de las 11', { que: 'temprano', antes: -60 }], ['Acostarme a las 10 y media', { que: 'temprano', antes: -90 }], ['Acostarme a las 10 pm', { que: 'temprano', antes: -120 }], ['Dormir a las 23:00', { que: 'temprano', antes: -60 }], ['Dormir antes de la una', { que: 'temprano', antes: 60 }], ['Irme a la cama a las 12', { que: 'temprano', antes: 0 }],
  ])('%s', (nombre, sale) => expect(deDormir(nombre)).toEqual(sale));
  it('y cuáles no, aunque lo parezcan', () => {
    for (const x of ['Leer antes de dormir', 'Dormir la siesta', 'Dormir a la bebé', 'Acostar a los niños temprano', 'Dormir con mi perro', 'No dormir tarde', 'Dormir 2 horas', 'Dormir 12 horas', 'Dormir sin celular', 'Meditar antes de ir a la cama', 'Dejar el celular a la hora de dormir', 'Estudiar 7 horas', 'Levantarme temprano', 'Apagar el celular a las 10 para dormir']) expect(deDormir(x), x).toBeNull();
  });
  it('al cambiar las horas, lo demás del nombre se queda', () => {
    expect(['Dormir 7 horas', 'Dormir siete horas y media entre semana', 'Dormir de 7 a 8 horas', 'Dormir mínimo 7h', 'Dormir más de 6 horas', 'Acostarme temprano'].map((x) => conHoras(x, 450))).toEqual(['Dormir 7 horas y media', 'Dormir 7 horas y media entre semana', 'Dormir 7 horas y media', 'Dormir mínimo 7 horas y media', 'Dormir más de 7 horas y media', 'Acostarme temprano']);
    for (let min = 300; min <= 600; min += 15) expect(deDormir(`Dormir ${enHorasDichas(min)}`)).toEqual({ que: 'horas', min });
  });
  it('lo que no dice el nombre sale de la meta de Salud', () => {
    const meta = { min: 450, antes: -90 };
    expect(['Dormir mejor', 'Dormir 7 horas', 'Acostarme temprano', 'Dormirme antes de las 12'].map((x) => loQuePide(x, meta))).toEqual([{ min: 450 }, { min: 420 }, { antes: -90 }, { antes: 0 }]);
    expect([alcanza({ min: 420, dormi: -60 }, { min: 420 }), alcanza({ min: 419, dormi: -60 }, { min: 420 }), alcanza({ min: 300, dormi: -90 }, { antes: -90 }), alcanza({ min: 500, dormi: -85 }, { antes: -90 })]).toEqual([true, false, true, false]);
  });
  it('dos horas del reloj son una noche, si caben en una', () => {
    expect([deDosHoras(1380, 360), deDosHoras(60, 540), deDosHoras(360, 360), deDosHoras(330, 360), deDosHoras(390, 360)]).toEqual([{ dormi: -60, desperto: 360 }, { dormi: 60, desperto: 540 }, null, null, null]);
  });
  it('al escribirlo ya queda listo para unirse, y de noche si es acostarse', () => {
    const e = (t: string) => [entender(t)!.solo, entender(t)!.rato];
    expect([e('dormir 7 horas'), e('acostarme a las 10'), e('leer antes de dormir')]).toEqual([['sueno', 'noche'], ['sueno', 'noche'], ['', 'noche']]);
    expect(cuando({ dias: [0, 1, 2, 3, 4, 5, 6], veces: 0 }, 'manana', 'sueno')).toBe('Todos los días, con lo de anoche');
  });
});

const suyo = (x: Partial<LoSuyo> = {}): LoSuyo => ({ nombre: 'Dormir 7 horas', rato: 'manana', forma: 'cinco', color: 'azul', solo: 'sueno', dias: [0, 1, 2, 3, 4, 5, 6], veces: 0, meta: 1, ...x });
const nuevo = (x: Partial<LoSuyo> = {}, id = 'dor') => ({ ...nuevoHabito(suyo(x), dia(-10)), id });
/** Como lo ve la pantalla: con lo que hay en Salud. */
const alDia = (hoy = HOY) => conLoVisto(habitos.valor(), { noches: verCartelera('noches'), metaDeSueno: verCartelera('metaDeSueno') }, hoy);
const h = (id = 'dor') => alDia().habitos.find((x) => x.id === id)!;
const noche = (fecha: string, min: number, desperto = 360) => salud.cambiar((d) => ponerNoche(d, { fecha, dormi: desperto - min, desperto }));
const cambiarMeta = (meta: number) => salud.cambiar((d) => conSueno(d, { ...d.sueno, meta }));
const nombres = () => habitos.valor().habitos.map((x) => [x.nombre, x.solo]);

beforeEach(async () => {
  vi.stubGlobal('document', new EventTarget());
  await cambiarVarios(['ajustes', 'habitos', 'salud'], () => ({ ajustes: undefined, habitos: undefined, salud: undefined }));
  await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'habitos'), 'salud'));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('se marca solo con las noches de Salud', () => {
  beforeEach(() => habitos.cambiar((d) => sembrar(d, nuevo())));
  /** Como la pantalla: lo que se ve se guarda. */
  const seVe = (hoy = HOY) => habitos.cambiar(() => alDia(hoy));

  it('la que alcanza lo cumple ese día; la corta no, y no se cobra', async () => {
    await seVe();
    await noche(HOY, 430);
    expect([cumplido(h(), HOY), noSeDevuelve(h(), HOY, false), porMarcar(alDia(), HOY)]).toEqual([true, true, '']);
    await noche(HOY, 300);
    const yaNo = yaNoAlcanza(alDia(), verCartelera('noches'), HOY);
    expect([cumplido(h(), HOY), [...yaNo], porMarcar(alDia(), HOY), porMarcar(alDia(), HOY, yaNo)]).toEqual([false, ['dor'], 'Solo te falta un hábito.', '']);
  });
  it('el de acostarse temprano mira a qué hora, y no cuánto', async () => {
    await habitos.cambiar((d) => sembrar(d, nuevo({ nombre: 'Acostarme temprano' }, 'tem')));
    await seVe();
    // La meta es de 7 horas, y se levanta a las 6: a las 11.
    await noche(HOY, 240, 180);
    expect([cumplido(h('tem'), HOY), cumplido(h(), HOY)]).toEqual([true, false]);
    await noche(HOY, 420, 400);
    expect([cumplido(h('tem'), HOY), cumplido(h(), HOY)]).toEqual([false, true]);
  });
  it('cada noche se mide con lo que se pedía entonces', async () => {
    await habitos.cambiar(() => ({ version: 1, habitos: [nuevo({ nombre: 'Dormir mejor' })], huecos: [] }));
    await seVe(dia(-3));
    await noche(dia(-2), 430);
    await seVe(dia(-2));
    await cambiarMeta(480);
    await seVe();
    await noche(HOY, 430);
    expect([h().planes.map((p) => p.pide), cumplido(h(), dia(-2)), cumplido(h(), HOY)]).toEqual([[undefined, { min: 420 }, { min: 480 }], true, false]);
  });
  it('sin Salud se marca a mano, y lo que ya se cumplió se queda', async () => {
    await seVe();
    await noche(HOY, 430);
    await seVe();
    await ajustes.cambiar((a) => quitarModulo(a, 'salud'));
    expect([verCartelera('noches'), cumplido(h(), HOY)]).toEqual([null, true]);
    await habitos.cambiar((d) => marcar(d, 'dor', dia(-1), 1));
    expect(cumplido(h(), dia(-1))).toBe(true);
  });
  it('se guarda y se vuelve a leer igual; lo dañado no', async () => {
    await seVe();
    await noche(HOY, 430);
    const d = alDia();
    expect(leerHabitos(structuredClone(d)).datos.habitos).toEqual(d.habitos);
    const roto = (pide: unknown) => leerHabitos({ version: 1, habitos: [{ ...nuevo(), planes: [{ ...planActual(nuevo()), pide }] }] }).datos.habitos[0].planes[0].pide;
    expect([roto({ min: 9999 }), roto({ antes: 'x' }), roto(7), roto({ antes: -60 })]).toEqual([{ min: 600 }, undefined, undefined, { antes: -60 }]);
  });
  it('si pasa a ser otro hábito, ya no pide una noche', async () => {
    await seVe();
    const d = cambiarHabito(alDia(), 'dor', suyo({ nombre: 'Leer', solo: '' }), HOY);
    expect(planActual(d.habitos[0]).pide).toBeUndefined();
  });
  it('dice cómo fue la noche, o que falta', () => {
    const fila = (x = nuevo()) => delDia({ version: 1, habitos: [x], huecos: [] }, HOY, HOY).filas[0];
    const n = (min: number, dormi: number) => ({ id: 'n', de: 'salud' as const, fecha: HOY, min, dormi });
    expect([notaDe(fila(), HOY, true, 0, null), notaDe(fila(), HOY, true, 0, n(435, -75)).replace(NBSP, ' '), notaDe(fila(nuevo({ nombre: 'Acostarme temprano' })), HOY, true, 0, n(435, -75)), notaDe(fila(), HOY, false, 0, null)]).toEqual(['Falta anotar la noche', 'Anoche, 7 h 15', 'Anoche te dormiste a las 10:45', 'Esa noche no está anotada']);
  });
});

describe('desde Hábitos', () => {
  it('la noche que falta se anota ahí y queda en Salud; Deshacer la quita', async () => {
    await habitos.cambiar((d) => sembrar(d, nuevo()));
    await habitos.cambiar(() => alDia());
    const alReves = await anotarNoche(HOY, { dormi: -60, desperto: 375 });
    expect([salud.valor().noches, cumplido(h(), HOY)]).toEqual([[{ id: HOY, fecha: HOY, dormi: -60, desperto: 375 }], true]);
    await alReves();
    expect([salud.valor().noches, cumplido(h(), HOY)]).toEqual([[], false]);
  });
  it('la meta es una sola: la de Salud queda con las horas del hábito', async () => {
    const ocho = { nombre: 'Dormir 8 horas', solo: 'sueno' as const };
    expect(metaQueCambia(ocho, verCartelera('metaDeSueno'))).toBe(480);
    expect(deUnirlo('sueno', ocho.nombre, { meta: { min: 420, antes: -60 }, cambia: 480 }).dice).toBe('Cuando anotas en Salud una noche de 8 horas o más. Tu meta de allá también queda en 8 horas');
    expect(deUnirlo('sueno', 'Acostarme temprano').dice).toBe('Cuando anotas en Salud que te dormiste antes de las 11');
    await conSuMeta(ocho);
    expect([salud.valor().sueno.meta, metaQueCambia(ocho, verCartelera('metaDeSueno'))]).toEqual([480, 0]);
    await conSuMeta({ nombre: 'Dormir 6 horas', solo: '' });
    await conSuMeta({ nombre: 'Acostarme temprano', solo: 'sueno' });
    expect(salud.valor().sueno.meta).toBe(480);
  });
  it('se propone con las horas que quiere dormir, si no lo tiene ya', () => {
    const textos = (l: ReturnType<typeof nuevo>[], duerme?: number) => sugerencias({ version: 1, habitos: l, huecos: [] }, [], 99, duerme).map((s) => s.texto).filter((x) => deDormir(x));
    expect([textos([]), textos([], 450)]).toEqual([['Dormir 7 horas', 'Acostarme temprano'], ['Dormir 7 horas y media', 'Acostarme temprano']]);
  });
});

describe('desde Dormir, en Salud', () => {
  const pedir = (min = 420) => metaYHabito((d) => conSueno(d, { ...d.sueno, meta: min }), min, HOY);
  it('si no hay hábito, se siembra; Deshacer lo quita', async () => {
    const alReves = await pedir(450);
    expect([nombres(), salud.valor().sueno.meta]).toEqual([[['Dormir 7 horas y media', 'sueno']], 450]);
    await alReves();
    expect([nombres(), salud.valor().sueno.meta]).toEqual([[], 420]);
  });
  it('si ya hay uno que se marca a mano, se une ese y no se siembra otro', async () => {
    await habitos.cambiar((d) => sembrar(sembrar(d, nuevo({ nombre: 'Leer', solo: '' }, 'leer')), nuevo({ nombre: 'Acostarme temprano', solo: '' })));
    expect(verCartelera('habitosDeSueno')!.map((x) => [x.nombre, x.unido])).toEqual([['Acostarme temprano', false]]);
    const alReves = await pedir();
    expect(nombres()).toEqual([['Leer', ''], ['Acostarme temprano', 'sueno']]);
    await alReves();
    expect(nombres()).toEqual([['Leer', ''], ['Acostarme temprano', '']]);
  });
  it('si cambia la meta, cambia el nombre del que dice cuántas horas', async () => {
    await habitos.cambiar((d) => sembrar(sembrar(d, nuevo()), nuevo({ nombre: 'Acostarme temprano' }, 'tem')));
    const alReves = await pedir(480);
    expect(nombres()).toEqual([['Dormir 8 horas', 'sueno'], ['Acostarme temprano', 'sueno']]);
    await habitos.cambiar((d) => marcar(d, 'tem', dia(-1), 1));
    await alReves();
    expect([nombres(), habitos.valor().habitos[1].hechos]).toEqual([[['Dormir 7 horas', 'sueno'], ['Acostarme temprano', 'sueno']], { [dia(-1)]: 1 }]);
  });
});
