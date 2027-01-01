import { describe, expect, it } from 'vitest';
import { anotarTodo, borrar, corregir } from '../src/modulos/salud/cambios';
import { comparte } from '../src/modulos/salud/comparte';
import { diasDeEsta } from '../src/modulos/salud/cuentas';
import { entender, yaDiceCuanto } from '../src/modulos/salud/entender';
import { ARTICULOS, elArticulo, TEMAS } from '../src/modulos/salud/info/articulos';
import { juntar } from '../src/modulos/salud/juntar';
import { leerSalud } from '../src/modulos/salud/leer';
import { LARGO, NADA } from '../src/modulos/salud/tipos';

/** Registros e Info, sin pantalla. Es viernes. */
const HOY = '2027-01-01';
/** Lo que entendió, en corto: [qué, nombre, minutos, lo demás, día] o [zona, cm, día] */
const corto = (t: string) => entender(t, HOY).map((d) => (d.es === 'medida' ? [d.zona, d.cm, d.fecha.slice(5)] : [d.que, d.nombre ?? '', d.min, (d.detalle ?? '').replace(/\u00a0/g, ' '), d.fecha.slice(5)]));

describe('entender lo que se escribe', () => {
  it.each([
    ['Caminé 40 minutos', [['caminar', '', 40, '', '01-01']]],
    ['Hice yoga treinta y cinco minutos', [['otro', 'Yoga', 35, '', '01-01']]],
    ['Bici 30', [['bici', '', 30, '', '01-01']]],
    ['Entrené hora y media', [['otro', '', 90, '', '01-01']]],
    ['tenis con mi hermano 1h 30', [['otro', 'Tenis con mi hermano', 90, '', '01-01']]],
    ['Flexiones 20', [['casa', 'Flexiones', 0, '20 veces', '01-01']]],
    ['3 series de 12 sentadillas', [['casa', 'Sentadillas', 0, '3 series de 12', '01-01']]],
    ['Curl de bíceps 3x12 con 7,5 kilos', [['gimnasio', 'Curl de bíceps', 0, '3 series de 12 · 7,5 kg', '01-01']]],
    ['Peso muerto 4x8 80kg', [['gimnasio', 'Peso muerto', 0, '4 series de 8 · 80 kg', '01-01']]],
    ['Plancha 3 series de 45 segundos', [['casa', 'Plancha', 0, '3 series de 45 segundos', '01-01']]],
    ['Corrí 5 km en 30 minutos', [['correr', '', 30, '5 km', '01-01']]],
    ['12 mil pasos', [['caminar', '', 120, '12.000 pasos', '01-01']]],
    ['Jugué un partido de fútbol de 90 minutos', [['futbol', 'Partido de fútbol', 90, '', '01-01']]],
  ])('%s', (t, sale) => expect(corto(t)).toEqual(sale));
  it('varias cosas de una vez', () => {
    expect(corto('Caminé 1 hora y 20 minutos y troté 10')).toEqual([['caminar', '', 80, '', '01-01'], ['correr', '', 10, '', '01-01']]);
    expect(corto('Hoy caminé una hora y 20 y ayer nadé una hora y media')).toEqual([['caminar', '', 80, '', '01-01'], ['nadar', '', 90, '', '12-31']]);
    expect(corto('Hice 50 abdominales y 20 flexiones')).toEqual([['casa', 'Abdominales', 0, '50 veces', '01-01'], ['casa', 'Flexiones', 0, '20 veces', '01-01']]);
    expect(corto('Pierna: sentadilla 4x10 60kg, prensa 4x12 100kg').map((x) => x[1])).toEqual(['Sentadilla', 'Prensa']);
  });
  it('el día: de todo si va al final, y de lo que sigue si va al comienzo', () => {
    expect(corto('Troté 20 minutos y bailé media hora ayer').map((x) => x.at(-1))).toEqual(['12-31', '12-31']);
    expect(corto('Ayer: caminé 40, bici 30').map((x) => x.at(-1))).toEqual(['12-31', '12-31']);
    expect(corto('Zumba 1 hora el martes y pilates 40 min el jueves').map((x) => x.at(-1))).toEqual(['12-29', '12-31']);
    for (const [t, f] of [['El 28 de diciembre', '12-28'], ['Hace 3 días', '12-29'], ['El lunes', '12-28'], ['El 28', '12-28']]) expect(corto(`${t} caminé 40 minutos`)).toEqual([['caminar', '', 40, '', f]]);
  });
  it('las medidas del cuerpo', () => expect(corto('cintura 87,5, brazo 31 y muslo 54')).toEqual([['cintura', 87.5, '01-01'], ['brazo', 31, '01-01'], ['muslo', 54, '01-01']]));
  it('lo que no dice cuánto falta decirlo, y lo que no se entiende no sale', () => {
    expect(entender('Caminé', HOY).map(yaDiceCuanto)).toEqual([false]);
    for (const t of ['', 'hola', 'No hice nada', 'Peso 70 kg', 'Mi peso 70', '40 minutos', '...', '🙂']) expect(entender(t, HOY), t).toEqual([]);
  });
  it('nada queda más largo ni más tarde de lo que se puede guardar', () => {
    for (const d of entender(`${'pilates muy largo '.repeat(20)} 9999 minutos, el 31 de diciembre de 2099 caminé 20 minutos`, HOY)) {
      expect(d.fecha <= HOY).toBe(true);
      if (d.es === 'ejercicio') expect([d.min <= 1440, (d.nombre ?? '').length <= LARGO.ejercicio]).toEqual([true, true]);
    }
  });
});

describe('cómo se guarda', () => {
  const con = (t: string) => anotarTodo(NADA, entender(t, HOY));
  it('con nombre o con series pasa a la versión 3, y al quitarlo vuelve', () => {
    expect(con('caminé 40 minutos').version).toBe(1);
    const d = con('sentadillas 3 de 12, pilates 40 minutos, cintura 80');
    expect([d.version, d.movs.length, d.cuerpo.length]).toEqual([3, 2, 1]);
    expect(leerSalud(JSON.parse(JSON.stringify(d)))).toMatchObject({ datos: d, descartados: { movs: 0 } });
    expect(d.movs.reduce((va, m) => borrar(va, m.id), d).version).toBe(2);
  });
  it('las series sin minutos cuentan como un día, y salen en los otros módulos con su nombre', () => {
    const d = con('sentadillas 3 de 12, pilates 40 minutos ayer');
    expect(diasDeEsta(d.movs, HOY)).toBe(1);
    expect(diasDeEsta(con('sentadillas 3 de 12').movs, HOY)).toBe(1);
    expect(comparte.hechos!(con('sentadillas 3 de 12, pilates 40 minutos, remar 20 minutos'), { hoy: HOY } as never).map((h) => h.nombre).toSorted()).toEqual(['Hacer pilates 40 minutos', 'Hacer sentadillas, 3 series de 12', 'Remar 20 minutos']);
  });
  it('al corregir se conserva el nombre, y de un archivo no llega repetido', () => {
    const d = con('sentadillas 3 de 12');
    const { id, ...suyo } = d.movs[0];
    expect(corregir(d, id, { ...suyo, min: 15 }).movs).toEqual([{ ...d.movs[0], min: 15 }]);
    expect(juntar(d, d)).toMatchObject({ datos: d, distintos: 0 });
    expect(juntar(d, { ...d, movs: [{ ...d.movs[0], detalle: '4 series de 12' }] })).toMatchObject({ datos: d, distintos: 1 });
    expect(juntar(NADA, d).datos.version).toBe(3);
  });
});

describe('los artículos', () => {
  it('cada uno tiene tema, fuentes y enlaces que existen', () => {
    expect(new Set(ARTICULOS.map((a) => a.id)).size).toBe(ARTICULOS.length);
    for (const a of ARTICULOS) {
      const todo = [a.empieza, ...a.partes.flatMap((p) => p.textos)].join(' ');
      expect(TEMAS).toContain(a.tema);
      for (const [, id] of todo.matchAll(/\[\[(.+?)\|/g)) expect(elArticulo(id), `${a.id} → ${id}`).toBeTruthy();
      const citas = [...todo.matchAll(/\{(\d)\}/g)].map((m) => Number(m[1]));
      // Todas las fuentes se usan, y ninguna cita se queda sin la suya.
      expect([...new Set(citas)].toSorted()).toEqual(a.fuentes.map((_, i) => i + 1));
      for (const [, donde] of a.fuentes) expect(donde).toMatch(/^https:\/\//);
    }
  });
});
