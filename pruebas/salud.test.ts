import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { yaHecho } from '../src/modulos/almanaque/textos';
import { anotar, arrancar, borrar, borrarMedida, conMeta, contarSemana, corregir, descartar, loAnotado, medir, pausar, seguir, terminar } from '../src/modulos/salud/cambios';
import { comparte } from '../src/modulos/salud/comparte';
import { compara, cuantoHace, deAntes, diaMes, enUnMes, laDeAntes, lasMedidas, loQueVa, lunesDe, minutos, porPreguntar, proxima, pulsoDe, reloj, respuesta, semanas, ultimasCuatro } from '../src/modulos/salud/cuentas';
import { sinCambio } from '../src/modulos/salud/deshacer';
import { juntar } from '../src/modulos/salud/juntar';
import { estaVacio, leerSalud, sinNada } from '../src/modulos/salud/leer';
import { enPartes, filasTotales, loQueHay } from '../src/modulos/salud/paraTraer';
import { recibe } from '../src/modulos/salud/recibe';
import { NADA, QUES, type DatosSalud, type Mov, type Toma } from '../src/modulos/salud/tipos';
import { ejemploSalud } from './ejemplo.mjs';

/** Es sábado: la semana empezó el lunes 21. */
const HOY = '2026-12-26';
const lleno = leerSalud(ejemploSalud(HOY)).datos;
const mov = (fecha: string, min = 30, x: Partial<Mov> = {}): Mov => ({ id: `${fecha}-${min}`, fecha, que: 'caminar', min, como: 'medio', ...x });
const toma = (fecha: string, x: Partial<Toma>): Toma => ({ id: fecha, fecha, ...x });
const datos = (x: Partial<DatosSalud> = {}): DatosSalud => ({ ...NADA, ...x });

describe('leer lo guardado', () => {
  it('lo del ejemplo sale igual', () => expect(leerSalud(ejemploSalud(HOY))).toEqual({ datos: ejemploSalud(HOY), descartados: { movs: 0, tomas: 0 } }));
  it('sin nada guardado, empieza vacío', () => {
    for (const x of [undefined, null, 'x', [], {}]) expect(leerSalud(x).datos).toEqual(NADA);
    expect(sinNada(NADA)).toBe(true);
  });
  it('si los guardó una versión más nueva, no los toca', () => expect(() => leerSalud({ version: 2 })).toThrow(DatosMasNuevos));
  it('lo que no se entiende se cuenta, y lo demás se arregla', () => {
    const { datos: d, descartados } = leerSalud({
      version: 1,
      movs: [mov('2026-12-20'), { fecha: '2026-02-31', que: 'caminar', min: 30 }, { fecha: '2026-12-19', que: 'volar', min: 45.4, como: 'durísimo' }, { fecha: '2026-12-18', que: 'correr', min: 0 }, { fecha: '2026-12-17', que: 'correr', min: 0, deHabito: true }, 7],
      tomas: [toma('2026-12-26', { pulso: 72.4, silla: -3 }), toma('2026-12-26', { cintura: 88.26 }), toma('2026-11-26', {}), toma('ayer', { pulso: 70 })],
      meta: 1, marcha: { que: 'correr', empezo: 5, desde: 9, lleva: -4, corre: true }, vacias: { '2026-12-14': 'quieto', '2026-12-07': 'x', nada: 'quieto' },
    });
    expect(d.movs.map((m) => [m.fecha, m.que, m.min, m.como, !!m.deHabito])).toEqual([['2026-12-17', 'correr', 0, 'medio', true], ['2026-12-19', 'otro', 45, 'medio', false], ['2026-12-20', 'caminar', 30, 'medio', false]]);
    expect(new Set(d.movs.map((m) => m.id)).size).toBe(3);
    expect(d.tomas).toEqual([toma('2026-12-26', { pulso: 72, cintura: 88.5 })]);
    expect([d.meta, d.marcha, d.vacias]).toEqual([10, { que: 'correr', empezo: 5, desde: 9, lleva: 0, corre: true }, { '2026-12-14': 'quieto' }]);
    expect(descartados).toEqual({ movs: 3, tomas: 2 });
  });
  it('un cronómetro a medias que no se entiende se quita', () => {
    for (const marcha of [{ que: 'volar', empezo: 5, desde: 9 }, { que: 'correr', empezo: 5 }, 'x']) expect(leerSalud({ version: 1, marcha }).datos.marcha).toBeNull();
  });
});

describe('las semanas', () => {
  it('las del ejemplo dan lo que dice el boceto', () => {
    const l = semanas(lleno.movs, HOY);
    expect(l.map((s) => s.lunes)).toEqual(['2026-11-23', '2026-11-30', '2026-12-07', '2026-12-14', '2026-12-21']);
    expect(l.map((s) => minutos(s.dias))).toEqual([60, 95, 140, 165, 190]);
    expect(l.map((s) => s.dias.filter((d) => d.min).length)).toEqual([2, 3, 4, 4, 5]);
    expect(l.map((s) => s.dias.length)).toEqual([7, 7, 7, 7, 6]);
    // Se corre hasta el mismo día: la de hace un mes, solo hasta el sábado.
    expect(laDeAntes(l, HOY)).toEqual({ dias: l[0].dias.slice(0, 6), dice: 'Hace un mes, hasta el sábado' });
    expect(laDeAntes(semanas(lleno.movs, '2026-12-27'), '2026-12-27')).toEqual({ dias: l[0].dias, dice: 'Hace un mes' });
  });
  it('el lunes de un domingo es el de esa semana', () => expect(['2026-12-27', '2026-12-28'].map(lunesDe)).toEqual(['2026-12-21', '2026-12-28']));
  it('antes de lo primero que se anotó no hay semanas', () => {
    expect(semanas([], HOY).map((s) => s.lunes)).toEqual(['2026-12-21']);
    expect(laDeAntes(semanas([mov('2026-12-22')], HOY), HOY)).toBeUndefined();
    const dos = semanas([mov('2026-12-17')], HOY);
    expect(dos.map((s) => s.lunes)).toEqual(['2026-12-14', '2026-12-21']);
    expect(laDeAntes(dos, HOY)?.dice).toBe('La semana pasada, hasta el sábado');
    // Un celular con la fecha adelantada no la daña.
    expect(semanas([mov('2027-02-01')], HOY)).toHaveLength(1);
  });
  it('si un día hizo dos cosas, se suman y corre como en la más larga', () => expect(semanas([mov(HOY, 10), mov(HOY, 30, { id: 'b', que: 'correr' })], HOY)[0].dias.at(-1)).toEqual({ min: 40, brio: 2 }));
});

describe('los días que cuentan para la comida', () => {
  it('cuenta con veinte minutos o si lo marcó un hábito, y esta semana todavía no', () => {
    const movs = [mov('2026-11-30', 60), mov('2026-12-07', 19), mov('2026-12-08', 20), mov('2026-12-10', 10), mov('2026-12-10', 11), mov('2026-12-16', 0, { deHabito: true }), mov('2026-12-22')];
    expect(ultimasCuatro({ movs, vacias: {} }, HOY)).toEqual([{ lunes: '2026-11-30', dias: 1 }, { lunes: '2026-12-07', dias: 2 }, { lunes: '2026-12-14', dias: 1 }]);
  });
  it('una semana vacía no es lo mismo que no moverse: se pregunta', () => {
    const movs = [mov('2026-11-23'), mov('2026-12-02')];
    const con = (vacias: DatosSalud['vacias']) => ({ dias: ultimasCuatro({ movs, vacias }, HOY).map((s) => s.dias), pregunta: porPreguntar({ movs, vacias }, HOY) });
    expect(con({})).toEqual({ dias: [1, 1, null, null], pregunta: '2026-12-07' });
    expect(con({ '2026-12-07': 'quieto' })).toEqual({ dias: [1, 1, 0, null], pregunta: '2026-12-14' });
    expect(con({ '2026-12-07': 'quieto', '2026-12-14': 'olvido' })).toEqual({ dias: [1, 1, 0, null], pregunta: undefined });
  });
  it('sin nada anotado no pregunta', () => expect([ultimasCuatro(NADA, HOY), porPreguntar(NADA, HOY)]).toEqual([[], undefined]));
});

describe('el cronómetro', () => {
  const T = Date.parse('2026-12-26T17:00:00Z');
  const MIN = 60_000;
  it('sigue contando aunque la app esté cerrada, y en pausa no', () => {
    const d = arrancar(NADA, 'correr', T);
    expect(loQueVa(d.marcha!, T + 40 * MIN)).toBe(40 * MIN);
    const quieto = pausar(d, T + 10 * MIN);
    expect(loQueVa(quieto.marcha!, T + 40 * MIN)).toBe(10 * MIN);
    const otraVez = seguir(quieto, T + 40 * MIN);
    expect(loQueVa(otraVez.marcha!, T + 45 * MIN)).toBe(15 * MIN);
    expect([pausar(quieto, T + 50 * MIN), seguir(otraVez, T + 50 * MIN), pausar(NADA, T)]).toEqual([quieto, otraVez, NADA]);
    // Si el celular corre la hora para atrás, no resta.
    expect(loQueVa(d.marcha!, T - MIN)).toBe(0);
    expect(descartar(d)).toEqual(NADA);
  });
  it('al terminar queda en el día en que empezó, y se puede deshacer', () => {
    const antes = arrancar(datos({ movs: lleno.movs }), 'correr', T);
    const suyo = loAnotado(antes, T + 31.6 * MIN)!;
    expect(suyo).toEqual({ fecha: HOY, que: 'correr', min: 32, como: 'fuerte' });
    const despues = terminar(antes, suyo);
    expect([despues.marcha, despues.movs.length]).toEqual([null, lleno.movs.length + 1]);
    expect(sinCambio(despues, antes, despues)).toEqual(antes);
    expect(loAnotado(NADA, T)).toBeUndefined();
  });
  it.each([[0, '0:00'], [65_400, '1:05'], [3_599_999, '59:59'], [3_845_000, '1:04:05']])('%i milisegundos se leen %s', (ms, dice) => expect(reloj(ms)).toBe(dice));
});

describe('anotar, corregir y borrar', () => {
  const suyo = { fecha: '2026-12-23', que: 'nadar', min: 50, como: 'medio' } as const;
  it('queda en su día', () => {
    const d = anotar(lleno, suyo);
    expect(d.movs.slice(-4).map((m) => m.fecha)).toEqual(['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26']);
    expect(sinCambio(d, lleno, d)).toEqual(lleno);
  });
  it('corregir cambia ese y ya; borrar lo quita', () => {
    const d = corregir(lleno, 'm-0', suyo);
    expect(d.movs).toHaveLength(lleno.movs.length);
    expect(d.movs.find((m) => m.id === 'm-0')).toEqual({ id: 'm-0', ...suyo });
    expect(borrar(lleno, 'm-0').movs.map((m) => m.id)).not.toContain('m-0');
    expect(sinCambio(borrar(lleno, 'm-8'), lleno, borrar(lleno, 'm-8'))).toEqual(lleno);
  });
  it('lo que marcó un hábito, al corregirlo pasa a ser de aquí', () => {
    const d = corregir(datos({ movs: [mov(HOY, 0, { id: 'h1 2026-12-26', deHabito: true })] }), 'h1 2026-12-26', suyo);
    expect(d.movs).toEqual([{ id: expect.not.stringContaining('h1'), ...suyo }]);
  });
  it('deshacer no se lleva lo que se anotó después', () => {
    const uno = anotar(lleno, suyo);
    const dos = conMeta(anotar(uno, { ...suyo, que: 'bici' }), 200);
    const queda = sinCambio(dos, lleno, uno);
    expect([queda.meta, queda.movs.filter((m) => m.fecha === suyo.fecha).map((m) => m.que)]).toEqual([200, ['bici']]);
    const contada = contarSemana(uno, '2026-12-07', 'quieto');
    expect(sinCambio(contada, uno, contada).vacias).toEqual({});
  });
});

describe('medirse', () => {
  it('lo de un mismo día se junta, y borrar la única quita el día', () => {
    const d = medir(medir(NADA, HOY, { pulso: 72 }), HOY, { silla: 17 });
    expect(d.tomas).toEqual([toma(HOY, { pulso: 72, silla: 17 })]);
    const sola = borrarMedida(d, HOY, 'pulso');
    expect(sola.tomas).toEqual([toma(HOY, { silla: 17 })]);
    expect(borrarMedida(sola, HOY, 'silla').tomas).toEqual([]);
    expect(borrarMedida(NADA, HOY, 'silla')).toEqual(NADA);
  });
  it('la próxima cae un mes después, y una suelta no la corre', () => {
    expect([enUnMes('2026-12-26'), enUnMes('2027-01-31'), diaMes('2027-01-26')]).toEqual(['2027-01-26', '2027-02-28', '26 de enero']);
    const completa = toma('2026-12-01', { pulso: 70, silla: 15 });
    expect(proxima([])).toBe('');
    expect(proxima([completa, toma('2026-12-20', { pulso: 71 })])).toBe('2027-01-01');
    // Pero si la completa ya quedó muy atrás, cuenta la suelta.
    expect(proxima([completa, toma('2027-02-20', { pulso: 71 })])).toBe('2027-03-20');
  });
  it('cada medida se compara con la suya de un mes antes', () => {
    const tomas = [toma('2026-10-20', { pulso: 80 }), toma('2026-11-24', { pulso: 78, silla: 14 }), toma('2026-12-10', { pulso: 75 }), toma(HOY, { pulso: 72 })];
    expect(deAntes(tomas, 'pulso', HOY)?.fecha).toBe('2026-11-24');
    expect(lasMedidas(tomas)).toEqual([
      { id: 'pulso', ahora: 72, fecha: HOY, antes: 78, desde: '2026-11-24' },
      { id: 'silla', ahora: 14, fecha: '2026-11-24', antes: undefined, desde: '' },
    ]);
  });
  it('mejor, igual, casi igual y peor', () => {
    expect(compara('pulso', 78, 72)).toEqual({ queda: 'mejor', dice: '6 latidos menos por minuto' });
    expect([compara('pulso', 72, 78).queda, compara('pulso', 72, 70).queda]).toEqual(['peor', 'casi']);
    expect(compara('silla', 14, 15)).toEqual({ queda: 'casi', dice: '1 vez más en 30 segundos' });
    expect([compara('silla', 14, 16).queda, compara('plancha', 35, 30).queda]).toEqual(['mejor', 'peor']);
    expect(compara('cintura', 88, 86.5)).toEqual({ queda: 'mejor', dice: '1,5 centímetros menos' });
    expect(compara('cintura', 88.5, 88.5).dice).toBe('Los mismos 88,5 centímetros');
  });
  it.each([[30, 'un mes'], [21, 'un mes'], [61, 'dos meses'], [100, 'tres meses'], [365, 'un año'], [740, 'dos años']])('después de %i días es hace %s', (dias, dice) => expect(cuantoHace(sumarDias(HOY, -dias), HOY)).toBe(dice));
});

describe('la respuesta es honesta', () => {
  const antes = { pulso: 78, silla: 14, plancha: 35, cintura: 88 };
  const dice = (tomas: Toma[], hoy = HOY) => respuesta(tomas, hoy).dice.join(' ');
  const con = (a: Partial<Toma>, b: Partial<Toma>) => dice([toma('2026-11-26', a), toma(HOY, b)]);
  it('con el ejemplo del boceto', () => expect(respuesta(lleno.tomas, HOY)).toEqual({ dice: ['Sí, en tres', 'de cuatro'], que: 'hace un mes', sabe: true }));
  it.each([
    [antes, { pulso: 70, silla: 18, plancha: 50, cintura: 85 }, 'Sí, en las cuatro'],
    [antes, antes, 'Igual que hace un mes'],
    [antes, { pulso: 70, silla: 18, plancha: 20, cintura: 92 }, 'En dos sí, en dos no'],
    [antes, { pulso: 70, silla: 10, plancha: 20, cintura: 88 }, 'En una sí, en dos no'],
    [antes, { pulso: 85, silla: 14, plancha: 35, cintura: 88 }, 'Esta vez no'],
    [antes, { pulso: 70 }, 'Sí, en el pulso'],
    [antes, { pulso: 70, cintura: 85 }, 'Sí, en las dos'],
  ])('de %o a %o', (a, b, da) => expect(con(a, b)).toBe(da));
  it('sin con qué comparar no inventa', () => {
    expect(dice([])).toBe('Todavía no sé');
    expect(dice([toma(HOY, antes)])).toBe('En un mes te cuento');
    expect(dice([toma('2026-12-10', antes)])).toBe('En 15 días te cuento');
    expect(dice([toma('2026-11-27', antes)])).toBe('Mañana te cuento');
    expect(dice([toma('2026-11-26', antes)])).toBe('Mídete y te cuento');
    // Medidas distintas no se comparan entre ellas.
    expect(con({ silla: 14 }, { pulso: 70 })).toBe('En un mes te cuento');
  });
  it('si hace mucho no se mide, las de antes ya no contestan', () => expect(dice(lleno.tomas, sumarDias(HOY, 46))).toBe('Mídete y te cuento'));
  it('si pasó más de un mes, lo dice', () => {
    expect(respuesta([toma('2026-10-26', antes), toma(HOY, antes)], HOY)).toMatchObject({ dice: ['Igual que', 'hace dos meses'], que: 'hace dos meses' });
    expect(respuesta([toma('2026-10-26', { pulso: 78 }), toma('2026-11-26', { silla: 14 }), toma(HOY, { pulso: 70, silla: 18 })], HOY)).toMatchObject({ dice: ['Sí, en', 'las dos'], que: 'antes' });
  });
});

describe('el pulso', () => {
  const cada = (bpm: number, tiembla = 0) => Array.from({ length: Math.floor(bpm / 2) }, (_, i) => 0.4 + (i * 60) / bpm + tiembla * Math.sin(i * 7.3));
  it.each([45, 60, 72, 88, 120, 160])('a %i por minuto aguanta un latido que se pasó', (bpm) => {
    const bien = cada(bpm);
    expect([bien, bien.filter((_, i) => i !== 9), bien.filter((_, i) => i !== 5 && i !== 14), bien.slice(0, 13)].map(pulsoDe)).toEqual([bpm, bpm, bpm, bpm]);
    expect(Math.abs(pulsoDe(cada(bpm, 0.04))! - bpm)).toBeLessThanOrEqual(1);
  });
  it('aguanta un toque doble, y con pocos no contesta', () => {
    const doble = cada(72);
    doble.splice(10, 0, doble[9] + 0.27);
    expect([pulsoDe(doble), pulsoDe([]), pulsoDe(cada(72).slice(0, 11))]).toEqual([72, undefined, undefined]);
  });
});

describe('juntar con lo que trae un archivo', () => {
  it('con lo mismo no cambia nada', () => expect(juntar(lleno, lleno)).toEqual({ datos: lleno, nuevos: { movs: 0, tomas: 0 }, distintos: 0 }));
  it('agrega lo que falta, y lo de aquí manda', () => {
    const aqui = datos({ movs: [mov('2026-12-20', 30, { id: 'a' })], tomas: [toma(HOY, { pulso: 72 })], meta: 200, vacias: { '2026-12-07': 'quieto' } });
    const archivo = datos({ movs: [mov('2026-12-20', 45, { id: 'a' }), mov('2026-12-10', 25, { id: 'b' })], tomas: [toma('2026-11-26', { silla: 14 }), toma(HOY, { pulso: 80, silla: 17 })], vacias: { '2026-12-07': 'olvido', '2026-12-14': 'olvido' } });
    const { datos: d, nuevos, distintos } = juntar(aqui, archivo);
    expect(d.movs.map((m) => [m.id, m.min])).toEqual([['b', 25], ['a', 30]]);
    expect(d.tomas).toEqual([toma('2026-11-26', { silla: 14 }), toma(HOY, { pulso: 72, silla: 17 })]);
    expect([d.meta, d.vacias, nuevos, distintos]).toEqual([200, { '2026-12-07': 'quieto', '2026-12-14': 'olvido' }, { movs: 1, tomas: 2 }, 2]);
  });
  it('dice qué hay', () => {
    expect(loQueHay(lleno)).toEqual(['19 veces que te moviste', '4 días con tus medidas']);
    expect(enPartes({ movs: 1, tomas: 1 })).toEqual(['1 vez que te moviste', '1 día con tus medidas']);
    expect(filasTotales(lleno)).toEqual([['Veces que te moviste', '19'], ['Minutos en total', '670'], ['Días con tus medidas', '4']]);
    expect([estaVacio(NADA), estaVacio(lleno), loQueHay(NADA)]).toEqual([true, false, []]);
  });
});

describe('lo que Salud les cuenta a los demás', () => {
  it('el ejercicio, sin decir lo que se midió', () => {
    const d = datos({ movs: [mov('2026-12-25', 0, { id: 'h 2026-12-25', que: 'bici', deHabito: true }), mov(HOY, 40, { id: 'b', que: 'correr' })], tomas: [toma('2026-11-26', { pulso: 78 }), toma(HOY, { pulso: 72 })] });
    expect(comparte.ejercicio!(d, HOY)).toEqual([{ id: 'h 2026-12-25', fecha: '2026-12-25', que: 'bici', min: 0, deHabito: true }, { id: 'b', fecha: HOY, que: 'correr', min: 40, deHabito: false }]);
    const hechos = comparte.hechos!(d, HOY);
    expect(hechos.map((h) => [h.fecha, h.nombre])).toEqual([['2026-12-25', 'Montar en bici'], [HOY, 'Trotar 40 minutos'], ['2026-11-26', 'Medirme por primera vez'], [HOY, 'Medirme otra vez']]);
    expect(JSON.stringify(hechos)).not.toMatch(/72|78/);
    expect(new Set(hechos.map((h) => h.id)).size).toBe(4);
  });
  it('en pasado suena bien', () => {
    const d = datos({ movs: QUES.map((que, i) => mov(HOY, 30, { id: String(i), que })), tomas: [toma('2026-11-26', { pulso: 78 }), toma(HOY, { pulso: 72 })] });
    expect(comparte.hechos!(d, HOY).map((h) => yaHecho(h.nombre))).toEqual([
      'Caminaste 30 minutos', 'Trotaste 30 minutos', 'Montaste en bici 30 minutos', 'Bailaste 30 minutos', 'Jugaste fútbol 30 minutos', 'Fuiste al gimnasio 30 minutos',
      'Hiciste ejercicio en casa 30 minutos', 'Nadaste 30 minutos', 'Hiciste ejercicio 30 minutos', 'Te mediste por primera vez', 'Te mediste otra vez',
    ]);
  });
  it('cuándo toca medirse, y a las dos semanas se calla', () => {
    const tareas = (hoy: string) => comparte.tareas!(lleno, hoy).map((t) => [t.fecha, t.nombre]);
    expect(tareas(HOY)).toEqual([['2027-01-26', 'Medirme otra vez']]);
    expect([tareas('2027-02-09').length, tareas('2027-02-10').length, comparte.tareas!(NADA, HOY).length]).toEqual([1, 0, 0]);
  });
  it('de las semanas, solo las que se saben', () => {
    expect(comparte.movidos!(lleno, HOY)).toEqual([['2026-11-23', 2], ['2026-11-30', 3], ['2026-12-07', 4], ['2026-12-14', 4]].map(([semana, dias]) => ({ id: semana, semana, dias })));
    expect(comparte.movidos!(datos({ movs: [mov('2026-12-01'), mov(HOY)] }), HOY)).toEqual([]);
  });
});

describe('el hábito de hacer ejercicio', () => {
  const pide = (hecho: boolean, x = {}) => ({ id: `h1 ${HOY}`, fecha: HOY, que: 'correr', min: 20, hecho, ...x }) as const;
  const { anotar: pon, quitar } = recibe.ejercicio!;
  it('al marcarlo queda anotado, y al devolverlo se quita', () => {
    const marcado = pon(lleno, pide(true));
    expect(marcado.movs.at(-1)).toEqual({ id: `h1 ${HOY}`, fecha: HOY, que: 'correr', min: 20, como: 'fuerte', deHabito: true });
    expect(pon(marcado, pide(true))).toBe(marcado);
    expect(pon(marcado, pide(false))).toEqual(lleno);
    expect(pon(lleno, pide(false))).toBe(lleno);
  });
  it('lo que se corrigió en Salud ya no lo quita el hábito', () => {
    const suyo = corregir(pon(NADA, pide(true)), `h1 ${HOY}`, { fecha: HOY, que: 'correr', min: 45, como: 'fuerte' });
    expect(pon(suyo, pide(false))).toBe(suyo);
  });
  it('se puede deshacer sin llevarse lo demás', () => {
    const marcado = pon(lleno, pide(true));
    const conOtro = anotar(marcado, { fecha: HOY, que: 'nadar', min: 30, como: 'medio' });
    expect(quitar(conOtro, pide(true), lleno, marcado).movs.map((m) => m.que).slice(-2)).toEqual(['correr', 'nadar']);
    expect(quitar(conOtro, pide(true), lleno, marcado).movs).toHaveLength(lleno.movs.length + 1);
  });
});
