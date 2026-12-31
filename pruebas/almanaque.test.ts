import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { entender, esFiesta } from '../src/base/entender';
import { diasEntre, sumarDias } from '../src/base/fechas';
import { porHacer } from '../src/modulos/almanaque/aviso';
import { DIAS, diaSemana, enRojo, festivos, hojasQueQuedan, proximoFestivo, puente } from '../src/modulos/almanaque/calendario';
import { arrancar, corregir, hastaAhi, nuevaNota, pasarA, ponerNota, ponerSello, quitarNota, quitarVez, tachar } from '../src/modulos/almanaque/cambios';
import { alPie, caraDe, conSello, deLaHoja, esPesado, laDeEncima, laDelDia, laSemana, loQuePasa, loQueSigue, loQueViene, NADIE, paraInicio, pone, porDetras, type DeOtros } from '../src/modulos/almanaque/cuentas';
import { sinCambio } from '../src/modulos/almanaque/deshacer';
import { juntar } from '../src/modulos/almanaque/juntar';
import { estaVacio, leerAlmanaque } from '../src/modulos/almanaque/leer';
import { luna } from '../src/modulos/almanaque/luna';
import { aLaHora, cadaCuanto, deDonde, elDia, laHora, yaHecho } from '../src/modulos/almanaque/textos';
import type { DatosAlmanaque, Nota } from '../src/modulos/almanaque/tipos';
import { laQueSigue, leToca, tachadaEn } from '../src/modulos/almanaque/veces';
import { MODULOS } from '../src/modulos/catalogo';
import { ejemploAlmanaque, nota as deEjemplo } from './ejemplo.mjs';

const HOY = '2026-12-25'; // viernes y Navidad
const dia = (n: number) => sumarDias(HOY, n);
const nota = (id: string, fecha = HOY, x: Partial<Nota> = {}): Nota => deEjemplo(id, `Cosa ${id}`, fecha, x) as Nota;
const datos = (notas: Nota[] = [], x: Partial<DatosAlmanaque> = {}): DatosAlmanaque => ({ version: 1, notas, pegada: HOY, sellos: {}, ...x });
const otros = (x: Partial<DeOtros>): DeOtros => ({ ...NADIE, ...x });
/** Lo que sale en una hoja: lo tachado, con una x, y de dónde viene. */
const enLaHoja = (d: DatosAlmanaque, hoja = HOY, o = NADIE, hoy = HOY) => deLaHoja(d, o, hoja, hoy).map((c) => `${c.hecha ? 'x ' : ''}${c.que.replace('Cosa ', '')}${c.viene && ` ${c.viene.slice(5)}`}`);

describe('los festivos y los puentes', () => {
  // Las reglas son las de la Ley 51 de 1983 y la Ley 2578 de 2026. Los días de estos dos años se sacaron a mano.
  it.each([
    [2026, '01-01 01-12 03-23 04-02 04-03 05-01 05-18 06-08 06-15 06-29 07-13 07-20 08-07 08-17 10-12 11-02 11-16 12-08 12-25'],
    [2027, '01-01 01-11 03-22 03-25 03-26 05-01 05-10 05-31 06-07 07-05 07-12 07-20 08-07 08-16 10-18 11-01 11-15 12-08 12-25'],
  ])('los de %i', (ano, dias) => expect([...festivos(ano).keys()].sort().map((f) => f.slice(5)).join(' ')).toBe(dias));

  it('el de la Virgen de Chiquinquirá empezó en 2026, y si caen dos el mismo día van los dos', () => {
    expect([festivos(2024).size, festivos(2026).size]).toEqual([18, 19]);
    expect([festivos(2025).size, festivos(2025).get('2025-06-30')]).toEqual([17, 'Sagrado Corazón y San Pedro y San Pablo']);
    const dobles = [2030, 2033, 2038, 2041, 2045].flatMap((a) => [...festivos(a).values()]).filter((n) => n.includes(' y ') && !n.startsWith('San Pedro'));
    expect(dobles.length).toBeGreaterThan(0);
    for (let a = 2020; a < 2060; a++) for (const [f, n] of festivos(a)) if (/Reyes|José|Corpus|Asunción|Raza|Santos$/.test(n)) expect(DIAS[diaSemana(f)], `${f} ${n}`).toBe('lunes');
  });

  it('va en rojo el domingo y el festivo, y un puente son tres días o más', () => {
    expect([HOY, dia(1), dia(2), dia(3)].map(enRojo)).toEqual([true, false, true, false]);
    expect([dia(1), dia(7), '2027-01-11', dia(4), '2026-12-19'].map(puente)).toEqual([['2026-12-25', '2026-12-27'], ['2027-01-01', '2027-01-03'], ['2027-01-09', '2027-01-11'], undefined, undefined]);
    expect([proximoFestivo(HOY), proximoFestivo('2026-12-08')]).toEqual([{ fecha: '2027-01-01', nombre: 'Año Nuevo' }, { fecha: HOY, nombre: 'Navidad' }]);
    expect([HOY, '2026-12-31', '2027-01-01', '2028-01-01'].map(hojasQueQuedan)).toEqual([6, 0, 364, 365]);
  });
});

describe('la luna', () => {
  it.each([['2026-12-08', 'Luna nueva'], ['2026-12-17', 'Cuarto creciente'], ['2026-12-23', 'Luna llena'], ['2026-12-30', 'Cuarto menguante'], ['2027-01-07', 'Luna nueva'], [HOY, 'Menguante'], ['2026-12-20', 'Creciente']])('el %s, %s', (f, nombre) => expect(luna(f).nombre).toBe(nombre));
  it('da la vuelta en 29 o 30 días, y llena se ve entera', () => {
    const nuevas = Array.from({ length: 800 }, (_, i) => dia(i)).filter((f) => luna(f).nombre === 'Luna nueva');
    const entre = nuevas.slice(1).map((f, i) => diasEntre(nuevas[i], f));
    expect([Math.min(...entre), Math.max(...entre), nuevas.length]).toEqual([29, 30, 27]);
    expect(luna('2026-12-23').luz).toBeGreaterThan(0.98);
    expect(luna('2026-12-08').luz).toBeLessThan(0.02);
    expect([luna('2026-12-17').crece, luna('2026-12-30').crece]).toEqual([true, false]);
  });
});

describe('entender lo que se escribe', () => {
  it.each([
    ['Odontólogo el jueves a las 3', 'Odontólogo|2026-12-31|15:00|'],
    ['llamar al banco mañana', 'Llamar al banco|2026-12-26||'],
    ['Cumpleaños de Laura el 16 de enero', 'Cumpleaños de Laura|2027-01-16||ano'],
    ['ciclovía el domingo a las 8 de la mañana', 'Ciclovía|2026-12-27|08:00|'],
    ['Clase de inglés cada martes a las 6 y media', 'Clase de inglés|2026-12-29|18:30|semana 1'],
    ['Inglés los martes y jueves a las 6 y cuarto', 'Inglés|2026-12-29|18:15|semana 1,3'],
    ['Gimnasio lunes, miércoles y viernes a las 6 a. m.', 'Gimnasio|2026-12-25|06:00|semana 0,2,4'],
    ['Viaje sábado y domingo', 'Viaje sábado y domingo|2026-12-26||'],
    ['Reunión el lunes, llevar el informe', 'Reunión, llevar el informe|2026-12-28||'],
    ['Gimnasio los lunes, miércoles y viernes a las 5 a. m.', 'Gimnasio|2026-12-25|05:00|semana 0,2,4'],
    ['Sacar al perro de lunes a viernes', 'Sacar al perro|2026-12-25||semana 0,1,2,3,4'],
    ['Futbol todos los fines de semana', 'Futbol|2026-12-26||semana 5,6'],
    ['reunión 3:30 pm en 5 días', 'Reunión|2026-12-30|15:30|'],
    ['Pagar el arriendo el 5', 'Pagar el arriendo|2027-01-05||'],
    ['Pagar el arriendo el 5 de cada mes', 'Pagar el arriendo|2027-01-05||mes'],
    ['Revisar el filtro el 31', 'Revisar el filtro|2026-12-31||'],
    ['Almuerzo con mamá al mediodía pasado mañana', 'Almuerzo con mamá|2026-12-27|12:00|'],
    ['Comprar 12 uvas', 'Comprar 12 uvas|||'],
    ['Recoger las 2 cajas', 'Recoger las 2 cajas|||'],
    ['Fin de año donde la tía el 31 de diciembre a las 7 de la noche', 'Fin de año donde la tía|2026-12-31|19:00|'],
    ['Matrimonio de Nubia marzo 6 de 2027', 'Matrimonio de Nubia de 2027|2027-03-06||'],
    ['Matrimonio de Nubia el 6 de marzo de 2028', 'Matrimonio de Nubia|2028-03-06||'],
    ['Cita el jueves 7 a las 10:20', 'Cita|2027-01-07|10:20|'],
    ['Llevar el carro en dos semanas', 'Llevar el carro|2027-01-08||'],
    ['Volver al médico en ocho días', 'Volver al médico|2027-01-01||'],
    ['Volver al médico dentro de quince días', 'Volver al médico|2027-01-08||'],
    ['Cortar el pasto cada 15 días', 'Cortar el pasto|||dos'],
    ['Lavar el baño cada ocho días', 'Lavar el baño|||semana'],
    ['Renovar la cédula el próximo mes', 'Renovar la cédula|2027-01-01||'],
    ['Llamar a Pablo la próxima semana', 'Llamar a Pablo|2026-12-28||'],
    ['Cita el otro lunes', 'Cita|2027-01-04||'],
    ['Ver la película este fin de semana', 'Ver la película|2026-12-26||'],
    ['cine viernes 8 p. m.', 'Cine|2027-01-01|20:00|'],
    ['Ver el partido esta noche', 'Ver el partido esta noche|2026-12-25||'],
    ['Vacuna 15/02', 'Vacuna|2027-02-15||'],
    ['Trotar mañana por la mañana', 'Trotar por la mañana|2026-12-26||'],
    ['Pastilla todos los días a las 9 pm', 'Pastilla||21:00|dia'],
    ['Aniversario de mis papás 29 de febrero', 'Aniversario de mis papás|2028-02-29||ano'],
    ['Almuerzo a la 1', 'Almuerzo||13:00|'],
    ['Clase tipo 7', 'Clase||07:00|'],
    ['  ', '|||'],
    ['mañana', '|2026-12-26||'],
    ['El 32 de enero', 'El 32 de enero|||'],
    ['Llegar a las 25', 'Llegar a las 25|||'],
  ])('«%s»', (escrito, esperado) => {
    const { que, fecha = '', hora = '', repite = '', dias } = entender(escrito, HOY);
    expect(`${que}|${fecha}|${hora}|${repite}${dias ? ` ${dias}` : ''}`).toBe(esperado);
  });

  it('lo que empieza hoy, empieza hoy; y «el viernes», en viernes, es el otro', () => {
    expect([entender('Bailar los viernes', HOY).fecha, entender('Bailar el viernes', HOY).fecha]).toEqual([HOY, dia(7)]);
  });
  it('un cumpleaños sale todos los años', () => {
    expect(['Cumpleaños de Laura', 'Laura cumple años', 'cumple de Mota', 'Aniversario', 'Ver si cumple', 'Cumplir la tarea'].map(esFiesta)).toEqual([true, true, true, true, false, false]);
  });
});

describe('lo que se repite', () => {
  const cae = (x: Partial<Nota>, fecha = HOY, hasta = 500) => Array.from({ length: hasta }, (_, i) => dia(i)).filter((f) => leToca(nota('a', fecha, x), f)).map((f) => f.slice(2));
  it('cae en sus días', () => {
    expect(cae({ repite: 'dia' }, dia(3), 6)).toEqual(['26-12-28', '26-12-29', '26-12-30']);
    expect(cae({ repite: 'semana', dias: [4] }, HOY, 20)).toEqual(['26-12-25', '27-01-01', '27-01-08']);
    expect(cae({ repite: 'semana', dias: [1, 3] }, HOY, 15)).toEqual(['26-12-29', '26-12-31', '27-01-05', '27-01-07']);
    expect(cae({ repite: 'dos' }, dia(-10), 40)).toEqual(['26-12-29', '27-01-12', '27-01-26']);
    expect(cae({ repite: 'mes' }, '2026-10-31', 190)).toEqual(['26-12-31', '27-01-31', '27-02-28', '27-03-31', '27-04-30', '27-05-31', '27-06-30']);
    expect(cae({ repite: 'ano' }, '2024-02-29')).toEqual(['27-02-28', '28-02-29']);
    expect(cae({ repite: 'semana', dias: [4], menos: ['2027-01-01'], hasta: '2027-01-15' }, HOY, 60)).toEqual(['26-12-25', '27-01-08', '27-01-15']);
  });

  it('la que sigue es la primera de las que caen después', () => {
    const casos: Partial<Nota>[] = [{ repite: 'dia' }, { repite: 'semana', dias: [4] }, { repite: 'semana', dias: [0, 2] }, { repite: 'dos' }, { repite: 'mes' }, { repite: 'ano' }, { repite: 'mes', menos: ['2027-01-30'], hasta: '2027-04-01' }];
    for (const x of casos) {
      for (const fecha of ['2026-01-31', '2026-11-30', HOY, dia(9)]) {
        const n = nota('a', fecha, x);
        for (const desde of [dia(-3), HOY, dia(5), dia(40)]) {
          const a_mano = Array.from({ length: 800 }, (_, i) => sumarDias(desde, i + 1)).find((f) => leToca(n, f));
          expect(laQueSigue(n, desde), `${JSON.stringify(x)} ${fecha} ${desde}`).toBe(a_mano);
        }
      }
    }
  });

  it('se puede tachar hasta la víspera de la que sigue', () => {
    const n = nota('a', HOY, { repite: 'semana', dias: [4], hechas: [dia(6), dia(7)] });
    expect([tachadaEn(n, HOY), tachadaEn(n, dia(7)), tachadaEn(n, dia(14))]).toEqual([dia(6), dia(7), undefined]);
  });
});

describe('qué va en cada hoja', () => {
  it('lo de su día, y lo que no se tachó pasa a la de hoy', () => {
    const d = datos([nota('ayer', dia(-1)), nota('hoy'), nota('mañana', dia(1)), nota('vieja', dia(-22))]);
    expect([enLaHoja(d), enLaHoja(d, dia(1))]).toEqual([['ayer 12-24', 'hoy', 'vieja 12-03'], ['mañana']]);
  });

  it('lo que tenía hora, lo de cada día y las fiestas no pasan', () => {
    const d = datos([nota('cita', dia(-1), { hora: '10:00' }), nota('pastilla', dia(-9), { repite: 'dia' }), nota('fiesta', dia(-1), { que: 'Cumpleaños de Laura', repite: 'ano' }), nota('aseo', dia(-9), { repite: 'semana', dias: [2] })]);
    expect(enLaHoja(d)).toEqual(['pastilla', 'aseo 12-23']);
  });

  it('tachado queda en la hoja donde se tachó', () => {
    let d = tachar(datos([nota('ayer', dia(-1)), nota('hoy')]), 'ayer', HOY);
    expect(enLaHoja(d)).toEqual(['x ayer 12-24', 'hoy']);
    d = arrancar(tachar(d, 'hoy', HOY), dia(1));
    expect([enLaHoja(d, dia(1)), porDetras(d, NADIE, HOY).map((l) => l.dice), porDetras(d, NADIE, dia(-1))]).toEqual([[], ['Cosa ayer', 'Cosa hoy'], []]);
    d = tachar(d, 'hoy', HOY);
    expect(enLaHoja(d, dia(1))).toEqual(['hoy 12-25']);
  });

  it('de lo que se repite, lo pendiente es solo lo último, y tacharlo no toca lo que sigue', () => {
    const d = datos([nota('riego', dia(-24), { repite: 'semana', dias: [1] })]);
    expect(enLaHoja(d)).toEqual(['riego 12-22']);
    const hecho = tachar(d, 'riego', HOY);
    expect([enLaHoja(hecho), enLaHoja(hecho, dia(4)), enLaHoja(arrancar(hecho, dia(1)), dia(1))]).toEqual([['x riego 12-22'], ['riego'], []]);
    expect(tachar(hecho, 'riego', HOY)).toEqual(d);
  });

  it('primero lo que tiene hora, después lo mío y después los sellos', () => {
    const o = otros({
      pagos: [{ id: 'p', fecha: HOY, nombre: 'Cine', tipo: 'gasto', monto: 44900, de: 'finanzas' }, { id: 'viejo', fecha: dia(-4), nombre: 'Luz', tipo: 'gasto', monto: 84000, de: 'finanzas' }, { id: 'q', fecha: dia(5), nombre: 'Quincena', tipo: 'ingreso', monto: 9e5, de: 'finanzas' }],
      tareas: [{ id: 't', fecha: dia(-8), nombre: 'Lavar el tanque', dato: '', de: 'casa' }, { id: 'mercado', fecha: '', nombre: 'Hacer mercado', dato: '12 cosas', de: 'mercado' }],
      hechos: [{ id: 'v', fecha: HOY, nombre: 'Limpiar la nevera', de: 'casa' }],
    });
    const d = datos([nota('suelta'), nota('tarde', HOY, { hora: '15:00' }), nota('temprano', HOY, { hora: '08:00' })]);
    expect(enLaHoja(d, HOY, o)).toEqual(['temprano', 'tarde', 'suelta', 'Cine', 'Luz 12-21', 'Lavar el tanque 12-17', 'Hacer mercado', 'x Limpiar la nevera']);
    expect(deLaHoja(d, o, dia(5), HOY).map((c) => [c.que, c.cuanto, c.entra])).toEqual([['Quincena', 9e5, true]]);
    expect(enLaHoja({ ...d, sellos: { finanzas: false } }, HOY, o)).toEqual(['temprano', 'tarde', 'suelta', 'Lavar el tanque 12-17', 'Hacer mercado', 'x Limpiar la nevera']);
    // Lo que no tiene día sale en la hoja del día, y en ninguna otra.
    expect([enLaHoja(d, dia(1), o), enLaHoja(arrancar(d, dia(1)), dia(1), o).slice(-2)]).toEqual([[], ['Lavar el tanque 12-17', 'Hacer mercado']]);
    // No se repite ningún id, aunque dos módulos usen el mismo.
    const ids = deLaHoja(d, o, HOY, HOY).map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('lo que solo se hace en su día', () => {
  const o = otros({
    tareas: [{ id: 'a', fecha: HOY, nombre: 'Cocinar ajiaco', dato: 'para 3', en: 'cocina', soloEseDia: true, de: 'alimentacion' }, { id: 'b', fecha: dia(2), nombre: 'Cocinar mojarra', dato: '', en: 'cocina', soloEseDia: true, de: 'alimentacion' }],
    hechos: [{ id: 'c', fecha: dia(-1), nombre: 'Cocinar sancocho', en: 'cocina', de: 'alimentacion' }],
  });
  it('no pasa a la hoja que sigue, y dice en qué vista de su módulo está', () => {
    expect(deLaHoja(datos(), o, HOY, HOY).map((c) => [c.que, c.en, c.viene])).toEqual([['Cocinar ajiaco', 'cocina', '']]);
    expect(enLaHoja(arrancar(datos(), dia(1)), dia(1), o)).toEqual([]);
    expect(porDetras(datos(), o, dia(-1)).map((l) => [l.dice, l.en])).toEqual([['Cocinaste sancocho', 'cocina']]);
  });
  it('si trae hora, va en su puesto entre lo que tiene hora, y al pasar ya no sale en Inicio', () => {
    const cita = otros({ tareas: [{ id: 'cita', fecha: HOY, hora: '15:00', nombre: 'Tienes una cita', dato: '', en: 'medico', soloEseDia: true, de: 'salud' }] });
    const d = datos([nota('suelta'), nota('tarde', HOY, { hora: '16:00' }), nota('temprano', HOY, { hora: '08:00' })]);
    expect(enLaHoja(d, HOY, cita)).toEqual(['temprano', 'Tienes una cita', 'tarde', 'suelta']);
    const l = deLaHoja(d, cita, HOY, HOY);
    expect(['14:59', '15:01'].map((ahora) => paraInicio(l, ahora).map((c) => c.que))).toEqual([['Tienes una cita', 'Cosa tarde', 'Cosa suelta'], ['Cosa tarde', 'Cosa suelta']]);
  });
  it('en el aviso sale solo el día que toca', () => {
    const dias = porHacer(datos(), o, HOY);
    expect(Object.entries(dias).map(([f, l]) => [f, l.map((x) => x.dice)])).toEqual([[HOY, ['Cocinar ajiaco']], [dia(2), ['Cocinar mojarra']]]);
  });
});

describe('arrancar las hojas', () => {
  it('encima está la primera que no se ha arrancado', () => {
    expect(['', HOY, dia(-3), dia(1), dia(400)].map((pegada) => [laDeEncima(datos([], { pegada }), HOY), laDelDia(datos([], { pegada }), HOY)])).toEqual([[HOY, HOY], [HOY, HOY], [dia(-3), HOY], [dia(1), dia(1)], [HOY, HOY]]);
  });

  it('una sola jalada arranca todas las viejas, y lo que no se tachó llega a hoy', () => {
    const d = datos([nota('a', dia(-3)), nota('b', dia(-2)), nota('c', dia(-3), { hora: '10:00' })], { pegada: dia(-3) });
    expect([enLaHoja(d, dia(-3)), enLaHoja(d, dia(-2)), enLaHoja(d)]).toEqual([['c', 'a'], ['b'], ['a 12-22', 'b 12-23']]);
    const nueva = arrancar(d, HOY);
    expect([loQuePasa(deLaHoja(nueva, NADIE, HOY, HOY), HOY, HOY), nueva.notas]).toEqual(['Pasan 2 cosas a hoy', d.notas]);
  });

  it('dice cuántas pasan', () => {
    const pasan = (n: number) => loQuePasa(deLaHoja(datos(Array.from({ length: n }, (_, i) => nota(`${i}`)), { pegada: dia(1) }), NADIE, dia(1), HOY), dia(1), HOY);
    expect([pasan(0), pasan(1), pasan(3)]).toEqual(['Hoja arrancada', 'Pasa una cosa al sábado', 'Pasan 3 cosas al sábado']);
  });
});

describe('lo que viene', () => {
  const d = datos([nota('diaria', HOY, { repite: 'dia' }), nota('hecha', dia(1), { hechas: [HOY] }), nota('lunes', dia(-4), { repite: 'semana', dias: [0] }), nota('b', dia(6), { hora: '19:00' }), nota('a', dia(6), { hora: '15:00' })]);
  it('la esquina doblada es lo próximo escrito a lápiz, sin lo de cada día', () => {
    expect([loQueSigue(d.notas, HOY), loQueSigue(d.notas, dia(3)), loQueSigue(datos().notas, HOY)]).toEqual([dia(3), dia(6), undefined]);
    expect(loQueViene(d.notas, HOY).map((x) => [x.nota.id, x.fecha])).toEqual([['lunes', dia(3)], ['a', dia(6)], ['b', dia(6)]]);
  });
  it('la semana empieza en la hoja del día, y con más de tres el día viene pesado', () => {
    const con = datos(Array.from({ length: 4 }, (_, i) => nota(`${i}`, dia(6))));
    const s = laSemana(con, NADIE, HOY);
    expect([s.length, s[0].fecha, s[6].cosas.length, esPesado(s[6].cosas), esPesado(s[6].cosas.slice(1))]).toEqual([7, HOY, 4, true, false]);
    expect(laSemana(arrancar(con, dia(1)), NADIE, HOY)[0].fecha).toBe(dia(1));
    expect([caraDe(s[6].cosas, dia(6)), caraDe([], dia(6)), caraDe([], HOY), caraDe(tachar(con, '0', dia(6)).notas.slice(0, 1).map((nota) => ({ id: '0', de: 'yo', que: '', hora: '', hecha: true, viene: '', nota })), dia(6))]).toEqual(['pesado', 'bien', 'feliz', 'feliz']);
  });
  it('en Inicio no sale lo que ya pasó', () => {
    const cosas = deLaHoja(datos([nota('mañana', HOY, { hora: '08:00' }), nota('tarde', HOY, { hora: '15:00' }), nota('suelta'), nota('hecha', HOY, { hechas: [HOY] })]), NADIE, HOY, HOY);
    expect(paraInicio(cosas, '12:30').map((c) => c.que)).toEqual(['Cosa tarde', 'Cosa suelta']);
  });
});

const CIELOS = Array.from({ length: 8 }, (_, i) => [
  { id: `v${i}`, fecha: dia(-7 * (i + 1)), hora: '09:00', clima: 'sol' as const, de: 'animo' as const },
  { id: `l${i}`, fecha: dia(-7 * (i + 1) + 3), hora: '09:00', clima: 'nublado' as const, de: 'animo' as const },
]).flat();
const DE_ANIMO = otros({ cielos: [...CIELOS, { id: 'hoy', fecha: HOY, hora: '08:00', clima: 'lluvia', de: 'animo' }, { id: 'tarde', fecha: HOY, hora: '17:00', clima: 'despejado', de: 'animo' }], recuerdos: [{ id: 'r', fecha: dia(-1), texto: 'la novena en la cuadra', de: 'animo' }] });

describe('por detrás', () => {
  const o = otros({
    ...DE_ANIMO,
    movimientos: [32000, 60000, 4000].map((monto, i) => ({ id: `${i}`, fecha: HOY, tipo: 'gasto', monto, categoria: 'Mercado', nota: '', cuenta: '', de: 'finanzas' })),
    cumplidos: [{ id: HOY, fecha: HOY, hechos: 3, total: 5, de: 'habitos' }, { id: dia(-1), fecha: dia(-1), hechos: 5, total: 5, de: 'habitos' }, { id: dia(-2), fecha: dia(-2), hechos: 0, total: 5, de: 'habitos' }],
    agua: [{ id: HOY, fecha: HOY, ml: 1900, de: 'alimentacion' }, { id: dia(-1), fecha: dia(-1), ml: 100, de: 'alimentacion' }],
    comidas: [{ id: '1', fecha: HOY, comida: 'cena', nombre: 'Arroz', gramos: 1, kcal: 1, de: 'alimentacion' }, { id: '2', fecha: HOY, comida: 'desayuno', nombre: 'Pan', gramos: 1, kcal: 1, de: 'alimentacion' }],
    hechos: [{ id: 'v', fecha: HOY, nombre: 'Limpiar la lavadora por dentro', de: 'casa' }, { id: 'p', fecha: HOY, nombre: 'Cine', de: 'finanzas' }],
  });
  const lineas = (hoja: string, sellos = {}) => porDetras(datos([nota('cita', HOY, { hora: '12:00' }), nota('a', dia(-1), { hechas: [HOY] }), nota('b')], { sellos }), o, hoja).map((l) => l.dice);
  it('cuenta lo que pasó, y no regaña por lo que no', () => {
    const espacio = (t: string) => t.replace(/\s/g, ' ');
    expect(porDetras(datos(), o, HOY, () => '$ ••••')[1].dice).toBe('Gastaste $ •••• en 3 cosas');
    expect(lineas(HOY).map(espacio)).toEqual(['Llovió y después estuvo despejado', 'Gastaste $ 96.000 en 3 cosas', 'Cumpliste 3 de 5 hábitos', 'Tomaste 7 vasos de agua', 'Anotaste el desayuno y la cena', 'Limpiaste la lavadora por dentro', 'Cosa cita', 'Cosa a']);
    expect([lineas(dia(-1)), lineas(dia(-2)), lineas(dia(-3))]).toEqual([['Cumpliste tus 5 hábitos', 'Guardaste en el paraguas «la novena en la cuadra»'], [], []]);
  });
  it('lo de Ánimo sale como lo de los demás, y se puede apagar', () => {
    expect([{}, { animo: true }, { finanzas: false }, { animo: false }].map((s) => pone(s, 'animo'))).toEqual([true, true, true, false]);
    for (const sellos of [{}, { animo: true }]) {
      expect(lineas(HOY, sellos)[0]).toBe('Llovió y después estuvo despejado');
      expect(lineas(dia(-1), sellos).at(-1)).toBe('Guardaste en el paraguas «la novena en la cuadra»');
    }
    for (const sellos of [{ animo: false }]) {
      const visto = conSello(DE_ANIMO, sellos);
      expect([visto.cielos, visto.recuerdos]).toEqual([[], []]);
      for (let i = -9; i < 9; i++) {
        const d = datos([], { sellos });
        expect(JSON.stringify([deLaHoja(d, DE_ANIMO, dia(i), HOY), porDetras(d, DE_ANIMO, dia(i))]), dia(i)).toBe('[[],[]]');
        expect(alPie(d, DE_ANIMO, dia(i), HOY)).toBe(alPie(d, NADIE, dia(i), HOY));
      }
    }
  });
});

describe('lo que dice al pie', () => {
  const pie = (hoja: string, d = datos(), o = NADIE) => alPie(d, o, hoja, HOY);
  it('una sola cosa: la que más importa', () => {
    expect(pie('2026-12-31')).toBe('Mañana empieza otro taco: 365 hojas nuevas');
    expect(alPie(datos(), NADIE, '2027-12-31', HOY)).toBe('Mañana empieza otro taco: 366 hojas nuevas');
    expect([pie(dia(-1), datos([], { pegada: dia(-1) })), pie(dia(-4), datos([], { pegada: dia(-4) }))]).toEqual(['Esta es la de ayer. Arráncala y sale la de hoy', 'Hay 4 hojas viejas. De una jalada se van todas']);
    const laura = datos([nota('l', '2020-12-26', { que: 'Cumpleaños de Laura', repite: 'ano' })]);
    expect([pie(HOY, laura), pie(dia(-2), laura), pie(HOY, datos([nota('l', '2020-12-28', { que: 'Pablo cumple años', repite: 'ano' })]))]).toEqual(['Mañana es el cumpleaños de Laura', 'En 3 días es el cumpleaños de Laura', 'En 3 días: Pablo cumple años']);
    expect([pie('2027-01-08'), pie('2026-12-07'), pie(dia(3))]).toEqual(['Mañana empieza puente, hasta el lunes', 'Mañana es festivo: Inmaculada Concepción', 'El próximo festivo es el viernes: Año Nuevo']);
    expect(pie(HOY)).toBe('El próximo festivo es el viernes 1 de enero de 2027: Año Nuevo');
  });
  it('con Ánimo, cómo suele ser ese día', () => {
    const d = datos();
    const con = { ...DE_ANIMO, recuerdos: [] };
    expect([alPie(d, con, HOY, HOY), alPie(d, con, dia(3), HOY), alPie(d, con, dia(10), HOY)]).toEqual(['Los viernes suele hacerte sol', 'Los lunes se te suelen nublar. Déjalo liviano', 'El próximo festivo es el lunes 11: Reyes Magos']);
    // Lo guardado hace menos de una semana todavía no es un recuerdo.
    const viejo = { ...DE_ANIMO, recuerdos: [{ id: 'r', fecha: dia(-30), texto: 'el atardecer en el mirador', de: 'animo' as const }] };
    expect([alPie(d, DE_ANIMO, dia(1), HOY), alPie(d, viejo, dia(1), HOY)]).toEqual(['El próximo festivo es el viernes: Año Nuevo', 'En el paraguas guardaste «el atardecer en el mirador»']);
  });
});

describe('cómo se dice', () => {
  const sinEspacios = (t: string) => t.replace(/\s/g, ' ');
  it('las horas y los días', () => {
    expect(['00:00', '08:05', '12:00', '12:30', '13:00', '23:59'].map((h) => sinEspacios(laHora(h)))).toEqual(['12:00 a. m.', '8:05 a. m.', '12:00 m.', '12:30 p. m.', '1:00 p. m.', '11:59 p. m.']);
    expect(['13:00', '15:00'].map((h) => sinEspacios(aLaHora(h)))).toEqual(['a la 1:00 p. m.', 'a las 3:00 p. m.']);
    expect([0, 1, -1, 3, 6, 7, -5].map((n) => elDia(dia(n), HOY))).toEqual(['hoy', 'mañana', 'ayer', 'el lunes', 'el jueves', 'el viernes 1 de enero de 2027', 'el domingo 20']);
  });
  it('de dónde viene cada cosa', () => {
    expect([[dia(-1), HOY], [dia(-4), HOY], [dia(-22), HOY], [HOY, dia(1)], [dia(-1), dia(1)]].map(([v, h]) => [deDonde(v, h, true, HOY), deDonde(v, h, false, HOY)])).toEqual([
      ['Viene de ayer', 'Tocaba ayer'], ['Viene del lunes', 'Tocaba el lunes'], ['Viene del 3 de diciembre', 'Tocaba el 3 de diciembre'], ['Viene de hoy', 'Tocaba hoy'], ['Viene de ayer', 'Tocaba ayer'],
    ]);
  });
  it('cada cuánto', () => {
    expect([{ repite: '' as const, dias: [] }, { repite: 'dia' as const, dias: [] }, { repite: 'semana' as const, dias: [1, 3] }, { repite: 'semana' as const, dias: [0, 1, 2, 3, 4] }, { repite: 'dos' as const, dias: [] }, { repite: 'ano' as const, dias: [] }].map(cadaCuanto)).toEqual(['', 'cada día', 'cada martes y jueves', 'de lunes a viernes', 'cada dos semanas', 'cada año']);
  });
  it.each([
    ['Lavar el tanque', 'Lavaste el tanque'], ['Limpiar la lavadora por dentro', 'Limpiaste la lavadora por dentro'], ['Barrer', 'Barriste'], ['Abrir la llave', 'Abriste la llave'], ['Hacer mercado en D1', 'Hiciste mercado en D1'], ['Mantener la bomba', 'Mantuviste la bomba'], ['Reponer el bombillo', 'Repusiste el bombillo'],
    ['Leer el contador', 'Leíste el contador'], ['Ir a la notaría', 'Fuiste a la notaría'], ['Cortarme el pelo', 'Te cortaste el pelo'], ['Cambiarlo', 'Lo cambiaste'],
    ['Revisión del gas', 'Hecho: revisión del gas'], ['Vacunas de la mascota', 'Hecho: vacunas de la mascota'], ['Collar de Mota', 'Hecho: collar de Mota'], ['SOAT', 'Hecho: SOAT'],
  ])('«%s», ya hecho: «%s»', (que, dice) => expect(yaHecho(que)).toBe(dice));
});

describe('cambiar lo escrito', () => {
  const semanal = nota('s', dia(-21), { repite: 'semana', dias: [4], hechas: [dia(-21), dia(-14), HOY] });
  const escrita = { que: ' Otra   cosa ', fecha: HOY, hora: '10:00', repite: '' as const, dias: [] };

  it('lo de una sola vez se cambia ahí mismo', () => {
    const d = corregir(datos([nota('a')]), 'a', { ...escrita, repite: 'semana', dias: [4] }, HOY, false);
    expect(d.notas).toEqual([{ ...nota('a'), que: 'Otra cosa', hora: '10:00', repite: 'semana', dias: [4] }]);
    expect(corregir(d, 'no está', escrita, HOY, false)).toBe(d);
  });

  it('de lo que se repite, solo esa vez', () => {
    const d = corregir(datos([semanal]), 's', escrita, HOY, true);
    expect(d.notas).toEqual([{ ...semanal, menos: [HOY] }, { ...nuevaNota({ ...escrita, que: 'Otra cosa' }), id: d.notas[1].id }]);
    expect(enLaHoja(d)).toEqual(['Otra cosa']);
  });

  it('o de ahí en adelante, sin tocar lo que ya pasó', () => {
    const d = corregir(datos([semanal]), 's', { ...escrita, repite: 'semana', dias: [4] }, HOY, false);
    expect(d.notas.map((n) => [n.que, n.fecha, n.hasta, n.hechas])).toEqual([['Cosa s', dia(-21), dia(-1), [dia(-21), dia(-14)]], ['Otra cosa', HOY, '', [HOY]]]);
    expect([porDetras(d, NADIE, dia(-14)).map((l) => l.dice), porDetras(d, NADIE, dia(-7)), enLaHoja(d), enLaHoja(d, dia(7))]).toEqual([['Cosa s'], [], ['x Otra cosa'], ['Otra cosa']]);
    const corrida = corregir(datos([semanal]), 's', { ...escrita, repite: 'semana', dias: [5], fecha: dia(1) }, HOY, false);
    expect([enLaHoja(corrida, dia(1)), enLaHoja(corrida, dia(7)), enLaHoja(corrida, dia(8))]).toEqual([['Otra cosa'], [], ['Otra cosa']]);
    // Desde la primera vez no hay nada que partir.
    expect(corregir(datos([semanal]), 's', { ...escrita, fecha: dia(-21), repite: 'dos' }, dia(-21), false).notas).toEqual([{ ...semanal, que: 'Otra cosa', hora: '10:00', repite: 'dos', dias: [] }]);
  });

  it('lo que es los 31 sigue siendo los 31, aunque se cambie en febrero', () => {
    const cambiada = (fecha: string, repite: 'mes' | 'ano', vez: string) => corregir(datos([nota('m', fecha, { repite })]), 'm', { ...escrita, fecha: vez, repite }, vez, false).notas;
    const salen = (n: Nota, cuantos: number) => Array.from({ length: cuantos }, (_, i) => sumarDias('2027-01-01', i)).filter((f) => leToca(n, f)).map((f) => f.slice(5));
    const [vieja, nueva] = cambiada('2026-08-31', 'mes', '2027-02-28');
    expect([salen(vieja, 200), salen(nueva, 200)]).toEqual([['01-31'], ['02-28', '03-31', '04-30', '05-31', '06-30']]);
    const [, bisiesta] = cambiada('2024-02-29', 'ano', '2027-02-28');
    expect(salen(bisiesta, 500)).toEqual(['02-28', '02-29']);
  });

  it('lo de cada semana empieza en el primero de sus días, y si algo cambia de día vuelve a estar por hacer', () => {
    expect([nuevaNota({ ...escrita, repite: 'semana', dias: [0, 2] }).fecha, nuevaNota({ ...escrita, repite: 'semana' }).dias]).toEqual([dia(3), [4]]);
    const hecha = datos([nota('a', HOY, { hechas: [HOY] })]);
    expect([dia(2), HOY].map((fecha) => corregir(hecha, 'a', { ...escrita, fecha }, HOY, false).notas[0].hechas)).toEqual([[], [HOY]]);
  });

  it('se quita una vez, o de un día en adelante', () => {
    expect(enLaHoja(quitarVez(datos([semanal]), 's', dia(7)), dia(7))).toEqual([]);
    expect(enLaHoja(quitarVez(datos([semanal]), 's', dia(7)), dia(14))).toEqual(['s']);
    // Quitar la de hoy no trae de vuelta la que se quedó sin hacer la semana pasada.
    expect(enLaHoja(quitarVez(datos([semanal]), 's', HOY))).toEqual([]);
    expect(hastaAhi(datos([semanal]), 's', HOY).notas).toEqual([{ ...semanal, hasta: dia(-1), hechas: [dia(-21), dia(-14)] }]);
    expect([hastaAhi(datos([semanal]), 's', dia(-21)).notas, quitarNota(datos([semanal]), 's').notas]).toEqual([[], []]);
  });

  it('pasar algo a otro día', () => {
    expect(pasarA(datos([nota('a', dia(-1))]), 'a', dia(-1), dia(3)).notas).toEqual([nota('a', dia(3))]);
    const d = pasarA(datos([semanal]), 's', dia(7), dia(8));
    expect([enLaHoja(d, dia(7)), enLaHoja(d, dia(8)), enLaHoja(d, dia(14))]).toEqual([[], ['s'], ['s']]);
  });

  it('deshacer devuelve solo lo que cambió', () => {
    const antes = datos([nota('a'), nota('b')], { sellos: { animo: true } });
    const despues = ponerSello(arrancar(quitarNota(tachar(antes, 'a', HOY), 'b'), dia(1)), 'animo', false);
    const ahora = ponerNota(despues, nota('c'));
    expect(sinCambio(ahora, antes, despues)).toEqual({ ...antes, notas: [nota('a'), nota('b'), nota('c')] });
    expect(sinCambio(arrancar(antes, dia(1)), antes, antes).pegada).toBe(dia(1));
  });
});

describe('leer y juntar', () => {
  it('lo que guarda, lo vuelve a leer igual', () => {
    const d = ejemploAlmanaque(HOY);
    expect(leerAlmanaque(JSON.parse(JSON.stringify(d)))).toEqual({ datos: d, descartados: { notas: 0 } });
    expect(MODULOS.find((m) => m.id === 'almanaque')!.vacio(d)).toBe(false);
  });

  it('lo dañado se descarta o se arregla, y una versión más nueva no se abre', () => {
    const { datos: d, descartados } = leerAlmanaque({
      notas: [{ que: '' }, { que: 'x', fecha: '2026-02-31' }, null, { que: 'a', fecha: HOY, hora: '25:00', repite: 'nunca', dias: [1], hechas: [HOY, 'ayer', dia(1)], menos: [HOY], hasta: HOY }, { id: 'b', que: 'b', fecha: HOY, repite: 'semana', dias: [9, 'x'] }],
      pegada: 'hoy', sellos: { animo: 'sí', casa: false },
    });
    expect(descartados).toEqual({ notas: 3 });
    expect(d).toEqual({ version: 1, notas: [{ ...nota('a'), id: `sin-id-${HOY}-a`, que: 'a', hechas: [HOY] }, { ...nota('b'), que: 'b', repite: 'semana', dias: [4] }], pegada: '', sellos: { casa: false } });
    expect(() => leerAlmanaque({ version: 2 })).toThrow(DatosMasNuevos);
    expect([undefined, null, 'x', {}].every((x) => estaVacio(leerAlmanaque(x).datos))).toBe(true);
  });

  it('juntar no duplica, y lo de aquí manda', () => {
    const [aqui, alla] = [datos([nota('a'), nota('s', HOY, { repite: 'dia', hechas: [HOY] })], { sellos: { casa: false } }), datos([nota('a', HOY, { que: 'Otra' }), nota('s', HOY, { repite: 'dia', hechas: [dia(-1)] }), nota('c')], { pegada: dia(-9), sellos: { casa: true, animo: true } })];
    const j = juntar(aqui, alla);
    expect(j).toEqual({ datos: datos([nota('a'), nota('s', HOY, { repite: 'dia', hechas: [dia(-1), HOY] }), nota('c')], { sellos: { casa: false, animo: true } }), nuevos: { notas: 1 }, distintos: 1 });
    expect(juntar(j.datos, alla).nuevos).toEqual({ notas: 0 });
  });
});

afterEach(() => void vi.useRealTimers());
