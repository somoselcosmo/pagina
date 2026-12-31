import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { yaHecho } from '../src/modulos/almanaque/textos';
import { agregarRemedio, anotar, arrancar, borrar, borrarCita, borrarMedida, cambiarRemedio, comprar, conGasto, conMeta, contarSemana, corregir, descartar, llevaHoy, loAnotado, medir, pausar, pedir, ponerCita, preguntar, quitarPregunta, seguir, sentir, terminar, tomar } from '../src/modulos/salud/cambios';
import { comparte } from '../src/modulos/salud/comparte';
import { compara, cuantoHace, deAntes, diaMes, enUnMes, laDeAntes, lasMedidas, loQueVa, lunesDe, minutos, porMedir, porPreguntar, proxima, pulsoDe, reloj, respuesta, semanas, tocaPulso, ultimasCuatro } from '../src/modulos/salud/cuentas';
import { comoSeToma, cuandoEs, debajo, enGrande, enLaLista, enMayuscula, enTexto, lasCitas, paraLlevar, pedida, porPagar, seAcaba } from '../src/modulos/salud/consulta';
import { sinCambio } from '../src/modulos/salud/deshacer';
import { juntar } from '../src/modulos/salud/juntar';
import { estaVacio, leerSalud, sinNada } from '../src/modulos/salud/leer';
import { enPartes, filasTotales, loQueHay } from '../src/modulos/salud/paraTraer';
import { recibe } from '../src/modulos/salud/recibe';
import { queQuiereDecir } from '../src/modulos/salud/textos';
import { LARGO, NADA, QUES, SIN_EMERGENCIA, type Cita, type DatosSalud, type Mov, type Remedio, type Toma } from '../src/modulos/salud/tipos';
import { ejemploSalud } from './ejemplo.mjs';

/** Es sábado: la semana empezó el lunes 21. */
const HOY = '2026-12-26';
const lleno = leerSalud(ejemploSalud(HOY)).datos;
const mov = (fecha: string, min = 30, x: Partial<Mov> = {}): Mov => ({ id: `${fecha}-${min}`, fecha, que: 'caminar', min, como: 'medio', ...x });
const toma = (fecha: string, x: Partial<Toma>): Toma => ({ id: fecha, fecha, ...x });
const datos = (x: Partial<DatosSalud> = {}): DatosSalud => ({ ...NADA, ...x });

describe('leer lo guardado', () => {
  it('lo del ejemplo sale igual', () => expect(leerSalud(ejemploSalud(HOY))).toEqual({ datos: ejemploSalud(HOY), descartados: { movs: 0, tomas: 0, noches: 0, cuerpo: 0, citas: 0, remedios: 0, senti: 0 } }));
  it('sin nada guardado, empieza vacío', () => {
    for (const x of [undefined, null, 'x', [], {}]) expect(leerSalud(x).datos).toEqual(NADA);
    expect(sinNada(NADA)).toBe(true);
  });
  it('si los guardó una versión más nueva, no los toca', () => expect(() => leerSalud({ version: 3 })).toThrow(DatosMasNuevos));
  it('lo que no se entiende se cuenta, y lo demás se arregla', () => {
    const { datos: d, descartados } = leerSalud({
      version: 1,
      movs: [mov('2026-12-20'), { fecha: '2026-02-31', que: 'caminar', min: 30 }, { fecha: '2026-12-19', que: 'volar', min: 45.4, como: 'durísimo' }, { fecha: '2026-12-18', que: 'correr', min: 0 }, { fecha: '2026-12-17', que: 'correr', min: 0, deHabito: true }, 7],
      tomas: [toma('2026-12-26', { pulso: 72.4, silla: -3 }), { fecha: '2026-12-26', cintura: 88.26 }, toma('2026-11-26', {}), toma('ayer', { pulso: 70 })],
      meta: 1, marcha: { que: 'correr', empezo: 5, desde: 9, lleva: -4, corre: true }, vacias: { '2026-12-14': 'quieto', '2026-12-07': 'x', nada: 'quieto' },
    });
    expect(d.movs.map((m) => [m.fecha, m.que, m.min, m.como, !!m.deHabito])).toEqual([['2026-12-17', 'correr', 0, 'medio', true], ['2026-12-19', 'otro', 45, 'medio', false], ['2026-12-20', 'caminar', 30, 'medio', false]]);
    expect(new Set(d.movs.map((m) => m.id)).size).toBe(3);
    expect(d.tomas).toEqual([toma('2026-12-26', { pulso: 72 })]);
    expect([d.meta, d.marcha, d.vacias]).toEqual([10, { que: 'correr', empezo: 5, desde: 9, lleva: 0, corre: true }, { '2026-12-14': 'quieto' }]);
    expect(descartados).toMatchObject({ movs: 3, tomas: 2 });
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
  it('si quedó a medias, faltan las que no alcanzó', () => {
    const [tres, dos] = [{ pulso: 71, silla: 14, plancha: 30 }, { silla: 14, plancha: 30 }];
    const en = (...tomas: Toma[]) => porMedir(tomas, HOY);
    // El pulso va aparte, al despertar: no pide las otras ni las otras lo piden.
    expect([en(), en(toma(HOY, tres)), en(toma(HOY, { pulso: 71 })), en(toma(HOY, dos))]).toEqual([[], [], [], []]);
    // La primera vez, las dos, aunque sea en dos días.
    expect([en(toma(HOY, { silla: 14 })), en(toma('2026-12-20', { silla: 14 }), toma(HOY, { plancha: 30 }))]).toEqual([['plancha'], []]);
    // Después, las que se midió la otra vez. Y si ya pasó mucho, no falta nada: toca empezar otra vez.
    expect(en(toma('2026-11-24', { silla: 14 }), toma(HOY, { silla: 15 }))).toEqual([]);
    expect(en(toma('2026-11-20', dos), toma(HOY, { plancha: 31 }))).toEqual(['silla']);
    expect([en(toma('2026-12-06', { silla: 14 })), en(toma('2026-12-07', { silla: 14 }))]).toEqual([[], ['plancha']]);
  });
  it('el pulso se toma tres mañanas, y vale el del medio', () => {
    const tres = [toma('2026-11-26', { pulso: 78 }), toma('2026-12-26', { pulso: 90 }), toma('2026-12-27', { pulso: 71 }), toma('2026-12-28', { pulso: 74 })];
    expect(lasMedidas(tres)).toEqual([{ id: 'pulso', ahora: 74, fecha: '2026-12-28', antes: 78, desde: '2026-11-26' }]);
    expect([proxima(tres), tres.length].join()).toBe('2027-01-26,4');
    const toca = (n: number, hoy: string) => tocaPulso(tres.slice(0, n), hoy);
    // Nunca, el mismo día, al mes, y las dos que siguen. La cuarta no se pide, ni se insiste más de dos semanas.
    expect([toca(0, HOY), toca(1, '2026-11-26'), toca(1, '2026-12-25'), toca(1, HOY), toca(2, '2026-12-27'), toca(3, '2026-12-28'), toca(4, '2026-12-29'), toca(1, '2027-01-20')]).toEqual([0, 0, 0, 1, 2, 3, 0, 0]);
    // Si solo se lo tomó una, vale esa.
    expect(lasMedidas(tres.slice(0, 2))[0].ahora).toBe(90);
  });
  it('un número dice qué es: la primera vez siempre, y después solo si el pulso se sale de lo normal', () => {
    expect([[71, true], [71, false], [60, false], [100, false]].map(([n, primera]) => queQuiereDecir('pulso', n as number, primera as boolean)?.slice(0, 23))).toEqual(['Son latidos por minuto.', undefined, undefined, undefined]);
    for (const n of [59, 101]) for (const primera of [true, false]) expect(queQuiereDecir('pulso', n, primera)).toMatch(/lo normal es de 60 a 100.*háblalo con el médico\.$/i);
    expect([queQuiereDecir('silla', 14, true), queQuiereDecir('silla', 14, false)]).toEqual([expect.stringMatching(/^Es tu punto de partida/), undefined]);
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
    expect([compara('pulso', 72, 78).queda, compara('pulso', 72, 68).queda]).toEqual(['peor', 'casi']);
    expect(compara('silla', 14, 15)).toEqual({ queda: 'casi', dice: '1 vez más en 30 segundos' });
    expect([compara('silla', 14, 16).queda, compara('silla', 14, 17).queda]).toEqual(['casi', 'mejor']);
    // La plancha, según cuánto aguantaba: cinco segundos no son lo mismo en 20 que en 120.
    expect([[20, 25], [20, 14], [120, 138], [120, 139]].map(([a, b]) => compara('plancha', a, b).queda)).toEqual(['casi', 'peor', 'casi', 'mejor']);
  });
  it.each([[30, 'un mes'], [21, 'un mes'], [61, 'dos meses'], [100, 'tres meses'], [365, 'un año'], [740, 'dos años']])('después de %i días es hace %s', (dias, dice) => expect(cuantoHace(sumarDias(HOY, -dias), HOY)).toBe(dice));
});

describe('la respuesta es honesta', () => {
  const antes = { pulso: 78, silla: 14, plancha: 35 };
  const dice = (tomas: Toma[], hoy = HOY) => respuesta(tomas, hoy).dice.join(' ');
  const con = (a: Partial<Toma>, b: Partial<Toma>) => dice([toma('2026-11-26', a), toma(HOY, b)]);
  it('con el ejemplo del boceto', () => expect(respuesta(lleno.tomas, HOY)).toEqual({ dice: ['Sí, en', 'las tres'], que: 'hace un mes', sabe: true }));
  it.each([
    [antes, { pulso: 70, silla: 18, plancha: 50 }, 'Sí, en las tres'],
    [antes, antes, 'Igual que hace un mes'],
    [antes, { pulso: 70, silla: 18, plancha: 20 }, 'Sí, en dos de tres'],
    [antes, { pulso: 70, silla: 10, plancha: 20 }, 'En una sí, en dos no'],
    [antes, { pulso: 85, silla: 14, plancha: 35 }, 'Esta vez no'],
    [antes, { pulso: 70 }, 'Sí, en el pulso'],
    [antes, { pulso: 70, silla: 18 }, 'Sí, en las dos'],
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
  it('con lo mismo no cambia nada', () => expect(juntar(lleno, lleno)).toEqual({ datos: lleno, nuevos: { movs: 0, tomas: 0, noches: 0, cuerpo: 0, citas: 0, remedios: 0, senti: 0, emergencia: 0 }, distintos: 0 }));
  it('agrega lo que falta, y lo de aquí manda', () => {
    const aqui = datos({ movs: [mov('2026-12-20', 30, { id: 'a' })], tomas: [toma(HOY, { pulso: 72 })], meta: 200, vacias: { '2026-12-07': 'quieto' } });
    const archivo = datos({ movs: [mov('2026-12-20', 45, { id: 'a' }), mov('2026-12-10', 25, { id: 'b' })], tomas: [toma('2026-11-26', { silla: 14 }), toma(HOY, { pulso: 80, silla: 17 })], vacias: { '2026-12-07': 'olvido', '2026-12-14': 'olvido' } });
    const { datos: d, nuevos, distintos } = juntar(aqui, archivo);
    expect(d.movs.map((m) => [m.id, m.min])).toEqual([['b', 25], ['a', 30]]);
    expect(d.tomas).toEqual([toma('2026-11-26', { silla: 14 }), toma(HOY, { pulso: 72, silla: 17 })]);
    expect([d.meta, d.vacias, distintos]).toEqual([200, { '2026-12-07': 'quieto', '2026-12-14': 'olvido' }, 2]);
    expect(nuevos).toMatchObject({ movs: 1, tomas: 2 });
  });
  it('dice qué hay', () => {
    expect(loQueHay(lleno)).toEqual(['19 veces que te moviste', '4 días con tus medidas', '42 noches', '4 días con el metro', '2 citas', '2 remedios', '2 cosas que sentiste', 'tus datos para una emergencia']);
    expect(enPartes({ movs: 1, tomas: 1, noches: 1, cuerpo: 1, citas: 1, remedios: 1, senti: 1 })).toEqual(['1 vez que te moviste', '1 día con tus medidas', '1 noche', '1 día con el metro', '1 cita', '1 remedio', '1 cosa que sentiste']);
    expect(filasTotales(lleno)).toEqual([['Veces que te moviste', '19'], ['Minutos en total', '670'], ['Días con tus medidas', '4'], ['Noches', '42'], ['Días con el metro', '4'], ['Citas', '2'], ['Remedios', '2'], ['Cosas que sentiste', '2']]);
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
    const tareas = (hoy: string) => comparte.tareas!({ ...lleno, citas: [] }, hoy).map((t) => [t.fecha, t.nombre]);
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

// ---------- Lo del médico ----------

const cita = (fecha: string, x: Partial<Cita> = {}): Cita => ({ id: `c ${fecha}`, que: 'Odontología', fecha, hora: '', donde: '', preguntas: [], ...x });
const remedio = (x: Partial<Remedio> = {}): Remedio => ({ id: 'r', nombre: 'Loratadina 10 mg', dice: '', alDia: 1, quedan: 8, trae: 30, fecha: '', veces: 0, pedido: '', ...x });
const NBSP = /\u00a0/g;

describe('leer lo del médico', () => {
  it('lo que no se entiende se cuenta, y lo demás se arregla', () => {
    const { datos: d, descartados } = leerSalud({
      version: 1,
      citas: [cita('2027-01-04', { hora: '25:00', gasto: 'g1' }), cita('2026-12-29', { que: '  Medicina   general ', hora: '15:00', preguntas: ['¿Y eso?', '', '¿Y eso? '] }), cita('2026-12-29', { hora: '08:00' }), { que: 'Sin día' }, { fecha: HOY }],
      remedios: [remedio({ quedan: 2000, alDia: 0, trae: 0, fecha: HOY, veces: 7 }), remedio({ quedan: undefined as unknown as null, pedido: HOY }), remedio({ fecha: 'ayer', veces: 1 }), { dice: 'Una en ayunas' }],
      senti: [{ fecha: HOY, que: 'Mareo' }, { fecha: '2026-12-01', que: 'x'.repeat(500) }, { fecha: HOY }],
      emergencia: { sangre: 'Z+', alergias: ' Penicilina ', avisar: null },
    });
    expect(d.citas.map((c) => [c.fecha, c.hora, c.que, c.preguntas, c.gasto])).toEqual([['2026-12-29', '08:00', 'Odontología', [], undefined], ['2026-12-29', '15:00', 'Medicina general', ['¿Y eso?'], undefined], ['2027-01-04', '', 'Odontología', [], 'g1']]);
    expect(d.remedios.map((r) => [r.quedan, r.alDia, r.trae, r.fecha, r.veces, r.pedido])).toEqual([[999, 1, 1, HOY, 1, ''], [null, 1, 30, '', 0, ''], [8, 1, 30, '', 0, '']]);
    expect([d.citas, d.remedios].map((l) => new Set(l.map((x) => x.id)).size)).toEqual([3, 3]);
    expect(d.senti.map((s) => s.que.length)).toEqual([LARGO.senti, 5]);
    expect(d.emergencia).toEqual({ ...SIN_EMERGENCIA, alergias: 'Penicilina' });
    expect(descartados).toEqual({ movs: 0, tomas: 0, noches: 0, cuerpo: 0, citas: 2, remedios: 1, senti: 1 });
  });
  it('con solo una cosa ya no está vacío', () => {
    for (const x of [{ citas: [cita(HOY)] }, { remedios: [remedio()] }, { senti: [{ id: 's', fecha: HOY, que: 'Mareo' }] }, { emergencia: { ...SIN_EMERGENCIA, sangre: 'O+' as const } }]) expect(estaVacio(datos(x))).toBe(false);
  });
});

describe('las citas', () => {
  const dice = (fecha: string, hora = '', hoy = HOY) => enGrande({ fecha, hora }, hoy).join(' | ').replace(NBSP, ' ');
  it('en grande cabe lo que importa: si es en estos días, la hora; si falta más, el mes', () => {
    expect([dice(HOY, '15:00'), dice('2026-12-27', '08:30'), dice('2026-12-29', '15:00'), dice('2026-12-30'), dice('2027-01-01', '12:00'), dice('2027-01-02', '15:00')]).toEqual([
      'Hoy, | 3:00 p. m.', 'Mañana, | 8:30 a. m.', 'Martes 29, | 3:00 p. m.', 'Miércoles 30', 'Viernes 1, | 12:00 m.', 'El 2 | de enero',
    ]);
  });
  it('debajo va lo que falta decir, sin dos puntos seguidos', () => {
    const abajo = (c: Cita) => debajo(c, HOY).replace(NBSP, ' ');
    expect(abajo(cita('2026-12-29', { hora: '15:00', donde: 'Consultorio 204' }))).toBe('Odontología, 29 de diciembre. Consultorio 204.');
    expect(abajo(cita('2027-01-12', { hora: '13:15', donde: '¿Sede norte?' }))).toBe('Odontología, martes a la 1:15 p. m. ¿Sede norte?');
    expect(abajo(cita('2027-01-12'))).toBe('Odontología, martes.');
    expect(cuandoEs(cita('2027-01-12', { hora: '13:15' }), HOY).replace(NBSP, ' ')).toBe('Martes 12 de enero de 2027, 1:15 p. m.');
  });
  it('la que sigue va de primera, y las de antes al revés', () => {
    const d = [cita('2027-02-01'), cita('2026-12-01'), cita(HOY, { id: 'tarde', hora: '16:00' }), cita(HOY, { id: 'temprano', hora: '07:00' }), cita('2026-10-01')].reduce((x, c) => ponerCita(x, c.id, c), NADA);
    const { vienen, pasaron } = lasCitas(d, HOY);
    expect([vienen, pasaron].map((l) => l.map((c) => c.id))).toEqual([['temprano', 'tarde', 'c 2027-02-01'], ['c 2026-12-01', 'c 2026-10-01']]);
  });
  it('al cambiarla se queda con sus preguntas', () => {
    const con = preguntar(preguntar(datos({ citas: [cita('2026-12-29'), cita('2027-01-04')] }), 'c 2026-12-29', '¿Puedo trotar?'), 'c 2026-12-29', '¿Puedo trotar?');
    expect(con.citas[0].preguntas).toEqual(['¿Puedo trotar?']);
    const despues = ponerCita(con, 'c 2026-12-29', { que: 'Ortopedia', fecha: '2027-01-08', hora: '10:00', donde: '' });
    expect(despues.citas.map((c) => [c.que, c.preguntas.length])).toEqual([['Odontología', 0], ['Ortopedia', 1]]);
    expect(quitarPregunta(despues, 'c 2026-12-29', '¿Puedo trotar?').citas[1].preguntas).toEqual([]);
    expect(borrarCita(despues, 'c 2026-12-29').citas).toHaveLength(1);
  });
  it('si costó algo se pregunta al salir y hasta dos días después, una sola vez', () => {
    const d = datos({ citas: [cita('2026-12-20'), cita('2026-12-24'), cita(HOY, { hora: '15:00' })] });
    expect([porPagar(d, HOY, '14:59')?.fecha, porPagar(d, HOY, '15:00')?.fecha]).toEqual(['2026-12-24', HOY]);
    expect(porPagar(conGasto(conGasto(d, `c ${HOY}`, 'g'), 'c 2026-12-24', 'g'), HOY, '18:00')).toBeUndefined();
    expect(porPagar(datos({ citas: [cita(HOY), cita('2026-12-23')] }), HOY, '23:00')).toBeUndefined();
  });
});

describe('lo que toma', () => {
  const d = datos({ remedios: [remedio({ alDia: 2, quedan: 3 })] });
  const va = (x: DatosSalud, hoy = HOY) => [llevaHoy(x.remedios[0], hoy), x.remedios[0].quedan];
  it('cada toque es una más, y con todas devuelve la última', () => {
    const [una, dos] = [tomar(d, 'r', HOY), tomar(tomar(d, 'r', HOY), 'r', HOY)];
    expect([va(una), va(dos), va(tomar(dos, 'r', HOY))]).toEqual([[1, 2], [2, 1], [1, 2]]);
    // Al otro día empieza de cero, con las que quedan.
    expect([va(dos, '2026-12-27'), va(tomar(dos, 'r', '2026-12-27'), '2026-12-27')]).toEqual([[0, 1], [1, 0]]);
    expect(tomar(datos({ remedios: [remedio()] }), 'r', HOY).remedios[0]).toMatchObject({ fecha: HOY, veces: 1, quedan: 7 });
    expect(tomar(tomar(datos({ remedios: [remedio()] }), 'r', HOY), 'r', HOY).remedios[0]).toEqual(remedio());
  });
  it('sin contarlas no se acaban, y nunca quedan menos de cero', () => {
    expect(va(tomar(datos({ remedios: [remedio({ quedan: null })] }), 'r', HOY))).toEqual([1, null]);
    expect(va(tomar(datos({ remedios: [remedio({ quedan: 0 })] }), 'r', HOY))).toEqual([1, 0]);
    expect([[5, 1], [6, 1], [15, 3], [16, 3], [null, 1]].map(([quedan, alDia]) => seAcaba({ quedan, alDia: alDia! }))).toEqual([true, false, true, false, false]);
  });
  it('agregar, cambiar y comprar más', () => {
    const [nuevo] = agregarRemedio(NADA, { nombre: 'Losartán', dice: '', alDia: 1, quedan: 60 }).remedios;
    expect(nuevo).toMatchObject({ nombre: 'Losartán', trae: 60, quedan: 60, fecha: '', veces: 0, pedido: '' });
    const pedido = pedir(tomar(tomar(d, 'r', HOY), 'r', HOY), 'r', HOY);
    expect(comprar(pedido, 'r', 20).remedios[0]).toMatchObject({ quedan: 21, trae: 20, pedido: '', veces: 2 });
    expect(comprar(pedido, 'r', 999).remedios[0].quedan).toBe(999);
    expect(cambiarRemedio(pedido, 'r', { nombre: 'Loratadina', dice: 'De noche', alDia: 1, quedan: null }).remedios[0]).toMatchObject({ nombre: 'Loratadina', veces: 1, quedan: null, pedido: '' });
  });
  it('cómo se toma, si no lo escribió', () => expect([comoSeToma(remedio()), comoSeToma(remedio({ alDia: 3 })), comoSeToma(remedio({ dice: 'Una en ayunas' }))]).toEqual(['Una al día', '3 al día', 'Una en ayunas']));
  it('sabe si ya se compró lo que pidió, sin confundir la sal con el salbutamol', () => {
    const compra = (nombre: string, fecha = HOY) => [{ id: 'x', fecha, nombre, compra: 'c', de: 'mercado' as const }];
    const r = (nombre: string) => ({ nombre, pedido: '2026-12-24' });
    expect(pedida(r('Loratadina 10 mg'), compra('Loratadina 10 mg'), HOY)).toBe('comprada');
    expect(pedida(r('Vitamina D 2000'), compra('vitamina d'), HOY)).toBe('comprada');
    expect(pedida(r('Loratadina 10 mg'), compra('Loratadina 10 mg', '2026-12-23'), HOY)).toBe('falta');
    expect([pedida(r('Salbutamol'), compra('Sal'), HOY), pedida(r('Salbutamol'), null, HOY)]).toEqual(['falta', 'falta']);
    expect([pedida(remedio(), compra('Loratadina 10 mg'), HOY), pedida(r('Loratadina'), [], '2027-01-24')]).toEqual(['no', 'no']);
    expect(enLaLista('Calcio + vitamina D3 (600 mg), masticable')).toBe('Calcio vitamina D3 600 mg masticable');
  });
});

describe('la hoja para llevar', () => {
  const deOtros = {
    peso: [{ id: 'p1', fecha: '2026-12-20', kg: 78.4, de: 'alimentacion' as const }, { id: 'p2', fecha: '2026-11-20', kg: 80, de: 'alimentacion' as const }],
    suplementos: [{ id: 'k', nombre: 'Creatina', cantidad: '5 g', de: 'alimentacion' as const }, { id: 'l', nombre: 'omeprazol 20 MG', cantidad: '', de: 'alimentacion' as const }],
  };
  it('se arma sola con lo anotado, y lo que está en los dos lados sale una vez', () => {
    const partes = paraLlevar(lleno, deOtros, HOY);
    expect(partes.map((p) => [p.titulo, ...p.filas.map((f) => [f.que, f.es, f.dice].filter(Boolean).join(' / '))])).toEqual([
      ['Lo que he sentido', 'Dolor en la espalda baja al levantarme / 22 de diciembre', 'Dolor de cabeza toda la tarde / 9 de diciembre'],
      ['Lo que tomo', 'Omeprazol 20 mg / Una en ayunas', 'Loratadina 10 mg / Una antes de dormir', 'Creatina / 5 g'],
      ['Mis alergias', 'Penicilina'],
      ['Cuánto me muevo', 'Estas cuatro semanas: 95, 140, 165 y 190 minutos'],
      ['Cuánto duermo', expect.stringMatching(/^En promedio, [67]\sh(\s\d\d)? por noche \/ Anoté 28 noches en cuatro semanas$/)],
      ['Mis medidas', 'Pulso en reposo / 72 por minuto / El 26 de diciembre. Un mes antes, 78', 'Pararme de una silla / 17 veces / El 26 de diciembre. Un mes antes, 14', 'Aguantar en plancha / 48 segundos / El 26 de diciembre. Un mes antes, 35', 'Cintura / 88 cm / El 26 de diciembre. Tres meses antes, 91', 'Peso / 78,4 kg / El 20 de diciembre'],
    ]);
  });
  it('lo que no hay no sale, y lo viejo tampoco', () => {
    expect(paraLlevar(NADA, { peso: null, suplementos: null }, HOY)).toEqual([]);
    const senti = (fecha: string) => paraLlevar(sentir(NADA, { fecha, que: 'Mareo' }), { peso: [], suplementos: [] }, HOY);
    expect([senti('2026-09-28').length, senti('2026-09-27').length]).toEqual([1, 0]);
  });
  it('en un mensaje va con sus preguntas', () => {
    const [, c] = lleno.citas;
    const texto = enTexto(c, paraLlevar({ ...lleno, movs: [], noches: [], tomas: lleno.tomas.slice(0, 1) }, { peso: null, suplementos: null }, HOY), HOY).replace(NBSP, ' ');
    expect(texto.split('\n\n').slice(0, 3)).toEqual([
      'Medicina general. Martes 29 de diciembre, 3:00 p. m.',
      'Lo que quiero preguntar\n- ¿Puedo seguir trotando?',
      'Lo que he sentido\n- Dolor en la espalda baja al levantarme. 22 de diciembre\n- Dolor de cabeza toda la tarde. 9 de diciembre',
    ]);
    expect(texto).toContain('Mis medidas\n- Pulso en reposo: 82 por minuto. El 26 de septiembre\n');
    expect(texto).not.toMatch(/undefined|\.\./);
  });
  it('la mayúscula va en la letra, aunque antes haya un signo', () => expect(['¿puedo trotar?', 'ñame', '3 veces', ''].map(enMayuscula)).toEqual(['¿Puedo trotar?', 'Ñame', '3 veces', '']));
});

describe('lo del médico, con los demás', () => {
  it('de una cita solo se sabe el día y la hora, y la que pasó ya no sale', () => {
    const d = datos({ citas: [cita('2026-12-25'), cita(HOY, { id: 'a', hora: '15:00', donde: 'Sede norte', preguntas: ['¿Y eso?'] }), cita('2027-01-04', { id: 'b' })] });
    expect(comparte.tareas!(d, HOY)).toEqual([
      { id: 'cita a', fecha: HOY, hora: '15:00', nombre: 'Tienes una cita', dato: '', en: 'medico', soloEseDia: true },
      { id: 'cita b', fecha: '2027-01-04', hora: '', nombre: 'Tienes una cita', dato: '', en: 'medico', soloEseDia: true },
    ]);
    const todo = Object.values(comparte).map((cuelga) => JSON.stringify(cuelga(lleno, HOY))).join();
    expect(todo).not.toMatch(/Medicina|Consultorio|Omeprazol|Dolor|Penicilina|Mamá|300 000/);
  });
  it('deshacer una cosa no se lleva lo que se anotó entretanto', () => {
    const con = sentir(lleno, { fecha: HOY, que: 'Mareo' });
    const despues = tomar(ponerCita(con, 'n', cita('2027-03-01')), 'r-2', HOY);
    const vuelve = sinCambio(despues, lleno, con);
    expect([vuelve.senti, vuelve.citas.length, llevaHoy(vuelve.remedios[1], HOY)]).toEqual([lleno.senti, 3, 1]);
    const emergencia = { ...SIN_EMERGENCIA, sangre: 'A+' as const };
    expect(sinCambio({ ...lleno, emergencia }, lleno, { ...lleno, emergencia }).emergencia).toBe(lleno.emergencia);
  });
  it('deshacer algo de una cosa que volvió a cambiar deja lo nuevo', () => {
    const base = preguntar(datos({ citas: [cita('2026-12-29', { id: 'a' })], remedios: [remedio({ alDia: 2 })] }), 'a', '¿Uno?');
    // Se borra una pregunta, se agrega otra y se deshace lo primero.
    const borrada = quitarPregunta(base, 'a', '¿Uno?');
    expect(sinCambio(preguntar(borrada, 'a', '¿Dos?'), base, borrada).citas[0].preguntas).toEqual(['¿Uno?', '¿Dos?']);
    // Se cambia el día, se dice cuánto costó y se deshace el cambio.
    const movida = ponerCita(base, 'a', { que: 'Odontología', fecha: '2027-01-08', hora: '', donde: '' });
    expect(sinCambio(conGasto(movida, 'a', 'g'), base, movida).citas[0]).toEqual({ ...base.citas[0], gasto: 'g' });
    expect(sinCambio(ponerCita(movida, 'b', cita('2026-12-31')), base, movida).citas.map((c) => c.id)).toEqual(['a', 'b']);
    // Se compran más, se toma una y se deshace la compra.
    const compro = comprar(base, 'r', 30);
    expect(sinCambio(tomar(compro, 'r', HOY), base, compro).remedios[0]).toEqual(remedio({ alDia: 2, quedan: 7, fecha: HOY, veces: 1 }));
    const sinContar = cambiarRemedio(base, 'r', { nombre: 'Loratadina', dice: '', alDia: 2, quedan: null });
    expect(sinCambio(tomar(sinContar, 'r', HOY), base, sinContar).remedios[0]).toEqual(remedio({ alDia: 2, fecha: HOY, veces: 1 }));
  });
  it('de un archivo llega lo que falta, y el teléfono no se cruza de persona', () => {
    const aqui = datos({ citas: [cita(HOY)], remedios: [remedio({ quedan: 2 })], emergencia: { ...SIN_EMERGENCIA, avisar: 'Ana' } });
    const archivo = datos({ citas: [cita(HOY, { que: 'Ortopedia' }), cita('2026-10-01')], remedios: [remedio({ quedan: 20 }), remedio({ id: 'otro' })], senti: lleno.senti, emergencia: { ...SIN_EMERGENCIA, sangre: 'O+', avisar: 'Luis', telefono: '300' } });
    const { datos: d, nuevos, distintos } = juntar(aqui, archivo);
    expect([d.citas.map((c) => c.que), d.remedios.map((r) => r.quedan), d.senti.length]).toEqual([['Odontología', 'Odontología'], [2, 8], 2]);
    expect(d.emergencia).toEqual({ ...SIN_EMERGENCIA, sangre: 'O+', avisar: 'Ana' });
    expect([nuevos, distintos]).toEqual([{ movs: 0, tomas: 0, noches: 0, cuerpo: 0, citas: 1, remedios: 1, senti: 2, emergencia: 1 }, 1]);
  });
});
