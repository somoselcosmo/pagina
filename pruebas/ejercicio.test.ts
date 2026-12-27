import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ajustes, ponerModulo, quitarModulo } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { hoyISO, sumarDias } from '../src/base/fechas';
import { verCartelera } from '../src/modulos/cartelera';
import { cambiarHabito, marcar, nuevoHabito, quitarHabito, sembrar, tocar, type LoSuyo } from '../src/modulos/habitos/cambios';
import { cuantoLleva, cumplido, delDia, noSeDevuelve, noSeDevuelveElDia } from '../src/modulos/habitos/cuentas';
import { habitos } from '../src/modulos/habitos/datos';
import { deMoverse } from '../src/modulos/habitos/ejercicio';
import { anotarAlla } from '../src/modulos/habitos/enLosDos';
import { entender } from '../src/modulos/habitos/entender';
import { leerHabitos } from '../src/modulos/habitos/leer';
import { deUnirlo, notaDe } from '../src/modulos/habitos/textos';
import { conLoVisto } from '../src/modulos/habitos/vistos';
import { anotar, borrar, corregir } from '../src/modulos/salud/cambios';
import { ultimasCuatro } from '../src/modulos/salud/cuentas';
import { salud } from '../src/modulos/salud/datos';

/** El ejercicio es un hábito: se marca en Hábitos o en Salud, y es una sola cuenta. */

const HOY = hoyISO();
const dia = (n: number) => sumarDias(HOY, n);

describe('qué hábitos son de hacer ejercicio', () => {
  const de = (nombre: string) => {
    const e = deMoverse(nombre);
    return e && [e.que, e.min, ...(e.cualquiera ? ['cualquiera'] : [])];
  };
  it.each([
    ['Caminar 20 minutos', ['caminar', 20]], ['Salir a caminar media hora', ['caminar', 30]], ['Dar 10.000 pasos', ['caminar', 0]], ['Sacar a mi perro', null], ['Pasear al perro', ['caminar', 0]],
    ['Trotar 5 km', ['correr', 0]], ['Correr una hora', ['correr', 60]], ['Montar en bicicleta hora y media', ['bici', 90]], ['Montar cicla', ['bici', 0]],
    ['Ir al gimnasio', ['gimnasio', 0]], ['Ir al GYM 45 min', ['gimnasio', 45]], ['Hacer ejercicio en casa', ['casa', 0]], ['50 sentadillas', ['casa', 0]],
    ['Jugar fútbol', ['futbol', 0]], ['Clase de zumba', ['bailar', 0]], ['Natación', ['nadar', 0]], ['Hacer yoga quince minutos', ['otro', 15]],
    ['Hacer ejercicio', ['otro', 0, 'cualquiera']], ['Entrenar 2 horas', ['otro', 120, 'cualquiera']], ['Moverme un rato', ['otro', 0, 'cualquiera']], ['Mover el cuerpo', ['otro', 0, 'cualquiera']], ['Ejercicios de fuerza', ['otro', 0, 'cualquiera']],
  ])('%s', (nombre, sale) => expect(de(nombre)).toEqual(sale));
  it('y cuáles no, aunque lo parezcan', () => {
    for (const x of ['Leer', 'Ver fútbol', 'Lavar la bici', 'Ejercicios de inglés', 'Ejercicio de matemáticas', 'No correr con las comidas', 'Estirar al levantarme', 'Mover el carro', 'Tender la cama', 'Planchar', 'Concierto', 'Limpiar los tenis']) expect(de(x), x).toBeNull();
  });
  it('al escribirlo ya queda listo para unirse, si es una sola vez al día', () => {
    const solo = (t: string) => entender(t)!.solo;
    expect([solo('caminar 20 minutos por la mañana'), solo('hacer ejercicio 3 veces por semana'), solo('caminar 2 veces al día'), solo('tomar agua'), solo('leer de noche')]).toEqual(['ejercicio', 'ejercicio', '', 'agua', '']);
  });
  it('dice qué pasa si se une con Salud', () => {
    const dice = (nombre: string) => deUnirlo('ejercicio', nombre).dice;
    expect(dice('Caminar 20 minutos')).toBe('Allá queda anotado. Y si allá anotas que caminaste, aquí se marca');
    expect(dice('Hacer ejercicio')).toBe('Allá queda anotado. Y si allá anotas cualquier ejercicio, aquí se marca');
    expect(dice('Hacer yoga')).toBe('Allá queda anotado que hiciste ejercicio');
  });
});

const suyo = (x: Partial<LoSuyo> = {}): LoSuyo => ({ nombre: 'Caminar 20 minutos', rato: 'dia', forma: 'cinco', color: 'azul', solo: 'ejercicio', dias: [0, 1, 2, 3, 4, 5, 6], veces: 0, meta: 1, ...x });
const nuevo = (x: Partial<LoSuyo> = {}, id = 'cam') => ({ ...nuevoHabito(suyo(x), dia(-10)), id });
const alTocar = (fecha = HOY, id = 'cam') => anotarAlla(id, fecha, (d) => tocar(d, id, fecha));
/** Como lo ve la pantalla: con lo que hay en Salud. */
const alDia = () => conLoVisto(habitos.valor(), { agua: null, ejercicio: verCartelera('ejercicio'), movimientos: null }, HOY);
const h = (id = 'cam') => alDia().habitos.find((x) => x.id === id)!;
const enSalud = () => salud.valor().movs.map(({ id, fecha, que, min, deHabito }) => [id, fecha, que, min, !!deHabito]);
const allaAnotan = (que: 'caminar' | 'nadar' | 'otro', min = 40, fecha = HOY) => salud.cambiar((d) => anotar(d, { fecha, que, min, como: 'medio' }));

beforeEach(async () => {
  vi.stubGlobal('document', new EventTarget());
  await cambiarVarios(['ajustes', 'habitos', 'salud'], () => ({ ajustes: undefined, habitos: undefined, salud: undefined }));
  await ajustes.cambiar((a) => ponerModulo(ponerModulo(a, 'habitos'), 'salud'));
  await habitos.cambiar((d) => sembrar(d, nuevo()));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('marcarlo en Hábitos', () => {
  it('queda anotado en Salud con lo que dice su nombre, y otro toque lo quita', async () => {
    await alTocar();
    expect(enSalud()).toEqual([[`cam ${HOY}`, HOY, 'caminar', 20, true]]);
    expect([cuantoLleva(h(), HOY), h().hechos, noSeDevuelve(h(), HOY, true)]).toEqual([1, {}, false]);
    await alTocar();
    expect([enSalud(), cumplido(h(), HOY)]).toEqual([[], false]);
  });
  it('dos toques seguidos son poner y quitar', async () => {
    await Promise.all([alTocar(), alTocar(), alTocar()]);
    expect([enSalud().length, cumplido(h(), HOY)]).toEqual([1, true]);
  });
  it('un día de antes también, y ese día cuenta para la meta de comida', async () => {
    await anotarAlla('cam', dia(-7), (d) => marcar(d, 'cam', dia(-7), 1));
    expect(enSalud()).toEqual([[`cam ${dia(-7)}`, dia(-7), 'caminar', 20, true]]);
    expect(noSeDevuelveElDia(h(), dia(-7), true)).toBe(false);
  });
  it('si no dice cuántos minutos, queda por completar, y el día cuenta', async () => {
    await habitos.cambiar((d) => sembrar(d, { ...nuevoHabito(suyo({ nombre: 'Hacer ejercicio' }), dia(-40)), id: 'eje' }));
    for (let n = 40; n > 0; n--) await anotarAlla('eje', dia(-n), (d) => marcar(d, 'eje', dia(-n), 1));
    expect(enSalud()[0]).toEqual([`eje ${dia(-40)}`, dia(-40), 'otro', 0, true]);
    expect(ultimasCuatro(salud.valor(), HOY).map((s) => s.dias)).toEqual([7, 7, 7, 7]);
  });
  it('lo que se había marcado antes de tener Salud se puede devolver', async () => {
    await habitos.cambiar((d) => marcar(d, 'cam', HOY, 1));
    expect(noSeDevuelve(h(), HOY, true)).toBe(false);
    await alTocar();
    expect([enSalud(), cumplido(h(), HOY)]).toEqual([[], false]);
  });
});

describe('anotarlo en Salud', () => {
  it('marca el que es, y el de cualquier ejercicio; no los otros', async () => {
    await habitos.cambiar((d) => [nuevo({ nombre: 'Hacer ejercicio' }, 'eje'), nuevo({ nombre: 'Hacer yoga' }, 'yoga'), nuevo({ nombre: 'Trotar' }, 'tro'), nuevo({ solo: '' }, 'solo-aqui')].reduce(sembrar, d));
    await allaAnotan('caminar');
    expect(['cam', 'eje', 'yoga', 'tro', 'solo-aqui'].map((id) => cumplido(h(id), HOY))).toEqual([true, true, false, false, false]);
    expect(notaDe(delDia(alDia(), HOY, HOY).filas[0], HOY, true, 0)).toBe('Lo anotaste en Salud');
  });
  it('lo que se anotó allá, aquí no se quita: ni con un toque que llegó tarde', async () => {
    await allaAnotan('caminar');
    expect([noSeDevuelve(h(), HOY, true), noSeDevuelveElDia(h(), HOY, true)]).toEqual([true, true]);
    await alTocar();
    expect([enSalud().length, cumplido(h(), HOY)]).toEqual([1, true]);
  });
  it('si allá se corrige lo que marcó el hábito, ya es de allá; y si se borra, aquí se desmarca', async () => {
    await alTocar();
    await salud.cambiar((d) => corregir(d, `cam ${HOY}`, { fecha: HOY, que: 'caminar', min: 50, como: 'medio' }));
    expect([cuantoLleva(h(), HOY), noSeDevuelve(h(), HOY, true)]).toEqual([2, true]);
    await salud.cambiar((d) => borrar(d, `cam ${HOY}`));
    expect(cumplido(h(), HOY)).toBe(false);
  });
  it('si se le cambia el día, el de antes queda libre para volver a marcarlo', async () => {
    await alTocar();
    await salud.cambiar((d) => corregir(d, `cam ${HOY}`, { fecha: dia(-1), que: 'caminar', min: 20, como: 'medio' }));
    expect([cumplido(h(), HOY), cumplido(h(), dia(-1))]).toEqual([false, true]);
    await alTocar();
    expect([enSalud().length, cuantoLleva(h(), HOY)]).toEqual([2, 1]);
  });
  it('uno que Salud no conoce, como el yoga, sigue marcado aunque allá se le pongan los minutos', async () => {
    await habitos.cambiar((d) => sembrar(d, nuevo({ nombre: 'Hacer yoga' }, 'yoga')));
    await alTocar(HOY, 'yoga');
    await salud.cambiar((d) => corregir(d, `yoga ${HOY}`, { fecha: HOY, que: 'otro', min: 35, como: 'suave' }));
    expect([cumplido(h('yoga'), HOY), noSeDevuelve(h('yoga'), HOY, true)]).toEqual([true, true]);
  });
  it('si se quita Salud, lo cumplido se queda, y se marca aquí como cualquiera', async () => {
    await allaAnotan('caminar', 30, dia(-1));
    await habitos.cambiar(() => alDia());
    await ajustes.cambiar((a) => quitarModulo(a, 'salud'));
    expect([cumplido(h(), dia(-1)), noSeDevuelve(h(), dia(-1), false)]).toEqual([true, true]);
  });
});

describe('cambiarlo', () => {
  it('si pasa a ser de otro ejercicio, lo que ya se cumplió no se pierde', async () => {
    await allaAnotan('caminar', 30, dia(-1));
    await habitos.cambiar(() => cambiarHabito(alDia(), 'cam', suyo({ nombre: 'Nadar' }), HOY));
    expect([cumplido(h(), dia(-1)), cumplido(h(), HOY)]).toEqual([true, false]);
    await allaAnotan('nadar');
    expect(cumplido(h(), HOY)).toBe(true);
  });
  it('si va varias veces al día, se marca solo aquí', async () => {
    await habitos.cambiar((d) => cambiarHabito(d, 'cam', suyo({ meta: 2 }), HOY));
    expect(habitos.valor().habitos[0].solo).toBe('');
    expect(nuevoHabito(suyo({ meta: 3 }), HOY).solo).toBe('');
  });
  it('al quitarlo, lo de Salud se queda allá', async () => {
    await alTocar();
    await habitos.cambiar((d) => quitarHabito(d, 'cam', HOY));
    expect(enSalud()).toHaveLength(1);
  });
  it('se guarda y se vuelve a leer igual', () => expect(leerHabitos({ version: 1, habitos: [nuevo()] }).datos.habitos).toEqual([nuevo()]));
});
