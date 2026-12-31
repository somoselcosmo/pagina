import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { correrCortina, escribir, guardarCosa, marcar, quitarMarca, sacarDelParaguas } from '../src/modulos/animo/cambios';
import { climaDe, CLIMAS, CLIMAS_IDS, colorDeArriba, esBueno, escena, esDuro, lanaDe, PUESTOS } from '../src/modulos/animo/climas';
import { climasDe, colaDe, contar, enElParaguas, HILERAS, hileras, losUltimos, ruanas, vanDuros } from '../src/modulos/animo/cuentas';
import { alAzar, buscar, conMas, conPregunta, contestadas, enLimpio, enUno, frases, partes, porDia, porPreguntar, PREGUNTAS } from '../src/modulos/animo/delDiario';
import { sinCambio } from '../src/modulos/animo/deshacer';
import { columnaDe, conNoche, DIAS, elComun, respuesta } from '../src/modulos/animo/dormir';
import { comparte } from '../src/modulos/animo/comparte';
import { ficha } from '../src/modulos/animo/ficha';
import { juntar } from '../src/modulos/animo/juntar';
import { leerAnimo } from '../src/modulos/animo/leer';
import { aLas, comoEstuvo, cuandoFue, horaDe, loTrajo } from '../src/modulos/animo/textos';
import type { DatosAnimo, Marca } from '../src/modulos/animo/tipos';
import { CRUDA, type Clima } from '../src/modulos/dibujos/Cometa';
import { CIELOS, ejemploAnimo, marcaDe } from './ejemplo.mjs';

const HOY = '2026-12-25'; // viernes
const dic = (n: number) => `2026-12-${String(n).padStart(2, '0')}`;
const una = (id: string, dia: number | string, clima: Clima, x: Partial<Marca> = {}): Marca => marcaDe(id, typeof dia === 'string' ? dia : dic(dia), clima, x);
const datos = (marcas: Marca[] = [], x: Partial<DatosAnimo> = {}): DatosAnimo => ({ version: 1, marcas, cosas: [], escritos: [], cortina: false, ...x });

/** Todo el cielo, punto por punto. */
const CIELO = Array.from({ length: 21 * 21 }, (_, i) => ({ viento: (i % 21) / 20, altura: Math.floor(i / 21) / 20 }));
const luz = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** La luz de un color «oklab(l a b)». */
const luzLab = (css: string) => {
  const [l, a, b] = css.match(/-?[\d.]+/g)!.map(Number);
  const [x, y, z] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((n) => n ** 3);
  const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z].map((c) => Math.min(1, Math.max(0, c)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const contraste = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

describe('el cielo', () => {
  it('cada clima queda en su sitio, y cerca de él sigue siendo ese', () => {
    for (const c of CLIMAS_IDS) {
      expect(climaDe(CLIMAS[c])).toBe(c);
      expect(climaDe({ viento: CIELOS[c][0], altura: CIELOS[c][1] })).toBe(c);
    }
    expect(PUESTOS.filter((c) => c !== 'arriba' && c !== 'abajo')).toEqual(CLIMAS_IDS);
    // Arriba se está bien y abajo, mal: lo de la mitad no es ni lo uno ni lo otro.
    expect(CLIMAS_IDS.filter((c) => esBueno(CLIMAS[c]))).toEqual(['despejado', 'sol']);
    expect(CLIMAS_IDS.filter((c) => esDuro(CLIMAS[c]))).toEqual(['lluvia', 'tormenta']);
  });
  it('en cualquier punto del cielo lo que se escribe encima se lee, de día y de noche', () => {
    for (const p of CIELO) {
      for (const noche of [false, true]) {
        const e = escena(p, noche);
        // El título y los íconos, sobre lo de arriba; lo de respirar, sobre las montañas.
        expect(contraste(luz(colorDeArriba(p, noche)), luz(e['--tinta'])), `arriba, ${JSON.stringify(p)}, ${noche}`).toBeGreaterThanOrEqual(3);
        expect(contraste(luzLab(e['--c4']), luz(e['--tinta-abajo'])), `abajo, ${JSON.stringify(p)}, ${noche}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('nada llueve, sopla ni brilla más de la cuenta', () => {
    for (const p of CIELO) {
      for (const noche of [false, true]) {
        const e = escena(p, noche);
        for (const k of ['--sol', '--luna', '--estrellas', '--nubes', '--lluvia', '--sopla', '--rafagas', '--niebla', '--rayo']) {
          expect(Number(e[k]), k).toBeGreaterThanOrEqual(0);
          expect(Number(e[k]), k).toBeLessThanOrEqual(1);
        }
        // De día no hay luna ni estrellas.
        if (!noche) expect([e['--luna'], e['--estrellas']]).toEqual(['0.000', '0.000']);
      }
    }
    const [calma, furia] = [escena(CLIMAS.despejado, false), escena(CLIMAS.tormenta, false)];
    expect([calma['--rayo'], furia['--rayo']]).toEqual(['0', '1']);
    expect(Number(furia['--lluvia'])).toBeGreaterThan(0.95);
    expect(Number(calma['--lluvia'])).toBe(0);
  });
  it('cada clima tiene su lana', () => expect(new Set(CLIMAS_IDS.map((c) => lanaDe(CLIMAS[c]))).size).toBe(7));
});

describe('los días', () => {
  it('los últimos, del más nuevo al más viejo: lo que no se marcó también está', () => {
    const marcas = [una('a', 22, 'lluvia'), una('b', 24, 'sol')];
    // Hoy todavía no se ha marcado: su hilera se teje al marcar.
    expect(losUltimos(marcas, HOY, 4).map((d) => [d.fecha, d.marcas.length])).toEqual([[dic(24), 1], [dic(23), 0], [dic(22), 1], [dic(21), 0]]);
    const conHoy = [...marcas, una('c', HOY, 'neblina', { hora: '08:00' }), una('d', HOY, 'despejado', { hora: '18:00' })];
    expect(losUltimos(conHoy, HOY, 2).map((d) => d.marcas.length)).toEqual([2, 1]);
    // En la cola va cómo terminó cada día.
    expect(colaDe(conHoy, HOY)).toEqual([lanaDe(conHoy[3]), lanaDe(conHoy[1]), CRUDA, lanaDe(conHoy[0]), CRUDA, CRUDA, CRUDA]);
    expect(colaDe([], HOY)).toEqual(Array(7).fill(CRUDA));
  });
  it('cómo estuvo cada uno', () => {
    const dia = (...c: Clima[]) => ({ marcas: c.map((x, i) => una(String(i), HOY, x)) });
    expect(comoEstuvo(dia())).toBe('Sin marcar');
    expect(comoEstuvo(dia('sol'))).toBe('Sol con viento');
    expect(comoEstuvo(dia('neblina', 'neblina'))).toBe('Neblina');
    expect(comoEstuvo(dia('neblina', 'despejado'))).toBe('Neblina y después despejado');
    expect(comoEstuvo(dia('tormenta', 'nublado', 'tormenta', 'sol'))).toBe('Tormenta, nublado y sol con viento');
    expect(climasDe(dia('lluvia', 'sol', 'lluvia'))).toEqual(['lluvia', 'sol']);
  });
  it('las horas y lo que lo trajo', () => {
    const normal = (t: string) => t.replace(/\s/g, ' ');
    expect(['00:05', '07:40', '12:00', '13:05', '23:59'].map((h) => normal(horaDe(h)))).toEqual(['12:05 a. m.', '7:40 a. m.', '12:00 p. m.', '1:05 p. m.', '11:59 p. m.']);
    expect(['01:30', '13:05', '11:00', '21:00'].map((h) => normal(aLas(h)))).toEqual(['la 1:30 a. m.', 'la 1:05 p. m.', 'las 11:00 a. m.', 'las 9:00 p. m.']);
    expect(loTrajo(['trabajo'])).toBe('Trabajo');
    expect(loTrajo(['familia', 'plata', 'salud'])).toBe('Familia, plata y salud');
  });
});

describe('la ruana', () => {
  it('empieza el día de la primera marca y se termina en un año', () => {
    expect(ruanas([], HOY)).toEqual([]);
    const marcas = [una('a', '2026-03-10', 'sol'), una('b', '2026-03-12', 'lluvia')];
    const [r, ...mas] = ruanas(marcas, HOY);
    expect(mas).toEqual([]);
    expect(r).toEqual({ desde: '2026-03-10', termina: '2027-03-09' });
    const dias = hileras(marcas, r, HOY);
    // Hasta ayer: hoy no se ha marcado.
    expect([dias.length, dias[0].fecha, dias.at(-1)!.fecha]).toEqual([290, '2026-03-10', dic(24)]);
    expect(dias.filter((d) => d.marcas.length)).toHaveLength(2);
  });
  it('al otro año empieza otra, y la de antes queda completa', () => {
    const marcas = [una('a', '2025-12-25', 'sol'), una('b', '2026-12-24', 'lluvia')];
    // El último día de la primera es ayer: mientras hoy no se marque, sigue siendo una.
    expect(ruanas(marcas, HOY)).toHaveLength(1);
    expect(hileras(marcas, ruanas(marcas, HOY)[0], HOY)).toHaveLength(HILERAS);
    const conHoy = [...marcas, una('c', HOY, 'nublado')];
    const dos = ruanas(conHoy, HOY);
    expect(dos.map((r) => r.desde)).toEqual(['2025-12-25', HOY]);
    expect(dos.map((r) => hileras(conHoy, r, HOY).length)).toEqual([HILERAS, 1]);
    expect(ruanas([una('a', '2021-01-01', 'sol')], HOY)).toHaveLength(6);
  });
  it('si la fecha del celular se devolvió, no se teje al revés', () => expect(ruanas([una('a', '2027-02-01', 'sol')], HOY)).toEqual([]));
  it('cuenta los días de cada clima, del que más al que menos', () => {
    const marcas = [una('a', 20, 'sol'), una('b', 21, 'lluvia'), una('c', 21, 'sol'), una('d', 21, 'sol'), una('e', 23, 'sol')];
    const cuenta = contar(hileras(marcas, ruanas(marcas, HOY)[0], HOY));
    expect(cuenta.slice(0, 3)).toEqual([{ clima: 'sol', dias: 3 }, { clima: 'lluvia', dias: 1 }, { clima: 'despejado', dias: 0 }]);
  });
  it('con diez años de datos no se demora', () => {
    const marcas = Array.from({ length: 3650 }, (_, i) => una(`m${i}`, sumarDias(HOY, i - 3649), CLIMAS_IDS[i % 7]));
    const desde = performance.now();
    const todas = ruanas(marcas, HOY);
    expect(todas).toHaveLength(10);
    contar(hileras(marcas, todas[9], HOY));
    colaDe(marcas, HOY);
    expect(performance.now() - desde).toBeLessThan(400);
  });
});

describe('el paraguas', () => {
  const buena = una('a', 10, 'despejado', { texto: 'El mar' });
  const mala = una('b', 11, 'lluvia', { texto: 'No dormí' });
  const d = datos([buena, mala, una('c', 12, 'sol')], { cosas: [{ id: 'x', fecha: dic(9), texto: 'Mi mamá' }] });
  it('guarda lo que se escribió en los ratos buenos, y lo que se guardó ahí', () => {
    expect(enElParaguas(d)).toEqual([{ id: 'a', fecha: dic(10), texto: 'El mar', clima: 'despejado' }, { id: 'x', fecha: dic(9), texto: 'Mi mamá' }]);
    // Si se corrige y en realidad fue un mal rato, ya no va ahí.
    expect(enElParaguas(marcar(d, { ...buena, ...CLIMAS.tormenta })).map((g) => g.id)).toEqual(['x']);
    expect(enElParaguas(guardarCosa(d, { id: 'y', fecha: HOY, texto: '  Bailar ' })).at(-1)).toEqual({ id: 'y', fecha: HOY, texto: 'Bailar' });
  });
  it('lo que se saca no se borra del día en que se escribió', () => {
    const sin = sacarDelParaguas(sacarDelParaguas(d, 'a'), 'x');
    expect(enElParaguas(sin)).toEqual([]);
    expect(sin.marcas[0]).toEqual({ ...buena, fuera: true });
    expect(sin.cosas).toEqual([]);
  });
  it('cuándo fue', () => {
    expect(cuandoFue({ id: 'a', fecha: dic(10), texto: '', clima: 'sol' }, HOY)).toBe('10 de diciembre, un día de sol con viento');
    expect(cuandoFue({ id: 'a', fecha: '2025-10-18', texto: '', clima: 'despejado' }, HOY)).toBe('18 de octubre de 2025, un día despejado');
    expect(cuandoFue({ id: 'a', fecha: HOY, texto: '', clima: 'despejado' }, HOY)).toBe('Hoy, un día despejado');
    expect(cuandoFue({ id: 'x', fecha: dic(9), texto: '' }, HOY)).toBe('Lo guardaste el 9 de diciembre');
    expect(cuandoFue({ id: 'x', fecha: HOY, texto: '' }, HOY)).toBe('Lo guardaste hoy');
  });
  it('sugiere hablar con alguien solo si van varios días duros seguidos', () => {
    const duros = [21, 22, 23, 24, 25].map((n, i) => una(String(n), n, i % 2 ? 'lluvia' : 'tormenta'));
    expect(vanDuros(duros, HOY)).toBe(true);
    expect(vanDuros(duros.slice(1), HOY)).toBe(false);
    // Un rato bueno en la mitad, o días de hace más de una semana, no son una racha mala.
    expect(vanDuros([...duros, una('x', 23, 'sol', { hora: '20:00' })], HOY)).toBe(false);
    expect(vanDuros([10, 11, 12, 13, 14].map((n) => una(String(n), n, 'lluvia')), HOY)).toBe(false);
    // Un día sin marcar no la corta.
    expect(vanDuros([19, 20, 22, 23, 25].map((n) => una(String(n), n, 'lluvia')), HOY)).toBe(true);
    expect(vanDuros([], HOY)).toBe(false);
  });
});

describe('marcar, deshacer, juntar y leer', () => {
  it('se guardan en orden, y corregir no agrega otra', () => {
    let d = marcar(datos(), una('b', 24, 'sol', { hora: '18:00', viento: 0.94127, texto: '  Bien ' }));
    d = marcar(d, una('a', 24, 'lluvia', { hora: '' }));
    d = marcar(d, una('c', 20, 'nublado'));
    expect(d.marcas.map((m) => m.id)).toEqual(['c', 'a', 'b']);
    expect(d.marcas[2]).toMatchObject({ viento: 0.941, texto: 'Bien' });
    d = marcar(d, { ...d.marcas[0], ...CLIMAS.tormenta });
    expect(d.marcas.map((m) => climaDe(m))).toEqual(['tormenta', 'lluvia', 'sol']);
    expect(quitarMarca(d, 'a').marcas.map((m) => m.id)).toEqual(['c', 'b']);
  });
  it('deshacer deja lo que se marcó entretanto', () => {
    const antes = datos([una('a', 20, 'sol')]);
    const despues = quitarMarca(antes, 'a');
    const ahora = correrCortina(marcar(despues, una('b', 21, 'lluvia')), true);
    expect(sinCambio(ahora, antes, despues)).toEqual(datos([antes.marcas[0], una('b', 21, 'lluvia')], { cortina: true }));
    // Lo corregido vuelve a como estaba.
    const corregida = marcar(antes, { ...antes.marcas[0], texto: 'Otra cosa' });
    expect(sinCambio(corregida, antes, corregida)).toEqual(antes);
    expect(sinCambio(sacarDelParaguas(antes, 'a'), antes, sacarDelParaguas(antes, 'a'))).toEqual(antes);
  });
  it('juntar no duplica, lo de aquí manda, y si en un lado la cortina está cerrada, sigue cerrada', () => {
    const aqui = datos([una('a', 20, 'sol'), una('b', 21, 'sol')]);
    const archivo = datos([una('a', 20, 'sol'), una('b', 21, 'lluvia'), una('c', 19, 'neblina')], { cosas: [{ id: 'x', fecha: HOY, texto: 'Mi mamá' }], cortina: true });
    const j = juntar(aqui, archivo);
    expect([j.nuevos, j.distintos]).toEqual([{ marcas: 1, cosas: 1, escritos: 0 }, 1]);
    expect(j.datos.marcas.map((m) => [m.id, climaDe(m)])).toEqual([['c', 'neblina'], ['a', 'sol'], ['b', 'sol']]);
    expect(j.datos.cortina).toBe(true);
    // Traerlo dos veces no agrega nada.
    const otra = juntar(j.datos, archivo);
    expect(otra.nuevos).toEqual({ marcas: 0, cosas: 0, escritos: 0 });
    expect(otra.datos).toEqual(j.datos);
    expect(juntar(datos(), archivo).datos.marcas.map((m) => m.id)).toEqual(['c', 'a', 'b']);
  });
  it('lee lo que guardó, y lo dañado no tumba lo demás', () => {
    const d = ejemploAnimo(HOY);
    expect(leerAnimo(JSON.parse(JSON.stringify(d)))).toEqual({ datos: d, descartados: { marcas: 0, cosas: 0, escritos: 0 } });
    const { datos: l, descartados } = leerAnimo({
      version: 1,
      marcas: [
        { fecha: dic(24), hora: '25:00', viento: 7, altura: -1, que: ['plata', 'nada', 'trabajo', 'plata'], texto: ' Hola ' },
        { fecha: dic(24), viento: 0.5 },
        { fecha: '2026-02-31', viento: 0.5, altura: 0.5 },
        { fecha: dic(3), hora: '09:00', viento: 0.5, altura: '0.5' },
        'nada',
        { id: 'z', fecha: dic(2), hora: '09:00', viento: 0.51239, altura: 0.5, fuera: 'sí' },
      ],
      cosas: [{ fecha: HOY, texto: ' Mi mamá ' }, { fecha: HOY, texto: '  ' }, { texto: 'Sin fecha' }],
      cortina: 'sí',
    });
    expect(descartados).toEqual({ marcas: 4, cosas: 2, escritos: 0 });
    expect(l.marcas).toEqual([
      { id: 'z', fecha: dic(2), hora: '09:00', viento: 0.512, altura: 0.5, que: [], texto: '' },
      { id: expect.any(String), fecha: dic(24), hora: '', viento: 1, altura: 0, que: ['trabajo', 'plata'], texto: 'Hola' },
    ]);
    expect([l.cosas.map((c) => c.texto), l.cortina]).toEqual([['Mi mamá'], false]);
    for (const nada of [null, undefined, 7, 'x', [], {}]) expect(leerAnimo(nada).datos).toEqual(datos());
    expect(() => leerAnimo({ version: 3 })).toThrow(DatosMasNuevos);
  });
  it('su ficha', () => {
    const d = ejemploAnimo(HOY, { hace: 0 }) as DatosAnimo;
    expect(ficha.vacio(datos([], { cortina: true }))).toBe(true);
    expect(ficha.vacio(d)).toBe(false);
    expect(ficha.cuanto(d)).toBe('1 marca de ánimo');
    expect(ficha.enUnaLinea(ejemploAnimo(HOY) as DatosAnimo)).toMatch(/^\d+ marcas de ánimo y 1 cosa para el paraguas$/);
    expect(ficha.alBorrar(d, '').dice).toBe('Se borra de este celular: 1 marca de ánimo.');
    expect(ficha.alBorrar(datos(), '').hay).toEqual([]);
  });
});

describe('el diario', () => {
  const con = (...l: [number, string][]) => l.reduce((d, [dia, t]) => escribir(d, dic(dia), t), datos([una('a', 20, 'despejado', { texto: 'Caminé con Andrés' })]));
  it('una hoja por día, en orden y tal como se escribió. En blanco, se quita', () => {
    const d = con([24, 'Hola '], [22, 'Antes'], [24, 'Hola a todos ']);
    expect(d.escritos).toEqual([{ id: dic(22), texto: 'Antes' }, { id: dic(24), texto: 'Hola a todos ' }]);
    expect(escribir(d, dic(24), ' \n ').escritos.map((e) => e.id)).toEqual([dic(22)]);
    expect(d.marcas).toEqual(con().marcas);
  });
  it('con algo escrito, una app de antes del diario no toca los datos. Sin nada escrito, los abre como siempre', () => {
    expect([con().version, con([24, 'Hola']).version, con([24, 'Hola'], [24, '']).version]).toEqual([1, 2, 1]);
    const { escritos: _, ...deAntes } = con();
    expect(leerAnimo(deAntes)).toEqual({ datos: con(), descartados: { marcas: 0, cosas: 0, escritos: 0 } });
  });
  it('deshacer, juntar y leer', () => {
    const d = con([22, 'Antes'], [24, 'Hola']);
    const sin = escribir(d, dic(24), '');
    expect(sinCambio(escribir(sin, HOY, 'Nuevo'), d, sin)).toEqual(escribir(d, HOY, 'Nuevo'));
    // Al deshacer otra cosa, lo que se escribió entretanto se queda.
    const saco = sacarDelParaguas(d, 'a');
    expect(sinCambio(escribir(saco, dic(24), 'Hola, hola'), d, saco)).toEqual(escribir(d, dic(24), 'Hola, hola'));
    const j = juntar(d, con([23, 'Del otro'], [24, 'Distinto']));
    expect([j.nuevos.escritos, j.distintos, j.datos.version, j.datos.escritos.map((e) => e.texto)]).toEqual([1, 1, 2, ['Antes', 'Del otro', 'Hola']]);
    expect(juntar(datos(), d).datos).toEqual(d);
    expect(leerAnimo(JSON.parse(JSON.stringify(d))).datos).toEqual(d);
    const malo = leerAnimo({ version: 2, escritos: [{ id: dic(3), texto: 'Bien' }, { id: dic(3), texto: 'Repetido' }, { id: '2026-02-31', texto: 'x' }, { id: dic(4), texto: ' ' }, 7] });
    expect([malo.datos.escritos, malo.descartados.escritos]).toEqual([[{ id: dic(3), texto: 'Bien' }], 4]);
  });
  it('ningún otro módulo lo ve', () => {
    const d = con([24, 'Secreto']);
    for (const colgar of Object.values(comparte)) expect(JSON.stringify((colgar as (d: DatosAnimo, hoy: string) => unknown)(d, HOY))).not.toContain('Secreto');
  });
  it('su ficha lo cuenta', () => {
    const d = escribir(datos(), HOY, 'Hola');
    expect([ficha.vacio(d), ficha.cuanto(d), ficha.enUnaLinea(d)]).toEqual([false, '1 hoja del diario', '1 hoja del diario']);
  });
  it('busca sin fijarse en tildes ni mayúsculas, también en lo de la cometa, y marca justo eso', () => {
    const d = con([24, 'Canté en la\nfiesta de  Mañe 🎉 y bailé'], [22, `${'palabra '.repeat(30)}canción final`]);
    expect(buscar(d, 'cante').map((h) => [h.fecha, h.trozo[1]])).toEqual([[dic(24), 'Canté']]);
    expect(buscar(d, ' LA  FIESTA ')[0].trozo).toEqual(['Canté en ', 'la fiesta', ' de Mañe 🎉 y bailé']);
    expect(buscar(d, 'baile')[0].trozo[1]).toBe('bailé');
    expect(buscar(d, 'cancion')[0].trozo).toEqual([expect.stringMatching(/^…palabra .{10,30} $/), 'canción', ' final']);
    expect(buscar(d, 'andres').map((h) => h.fecha)).toEqual([dic(20)]);
    expect(buscar(d, 'an').map((h) => h.fecha)).toEqual([dic(24), dic(22), dic(20)]);
    expect([buscar(d, ''), buscar(d, '  '), buscar(d, 'nada')]).toEqual([[], [], []]);
    // Un texto con las tildes sueltas, como lo pegan algunos celulares.
    expect(buscar(con([24, 'Cante\u0301']), 'canté')[0].trozo[1]).toBe('Canté');
  });
  it('parte en frases', () => {
    expect(frases('Subimos despacio. ¿Y luego?\n\nMe alegré  por él…\nFin')).toEqual(['Subimos despacio.', '¿Y luego?', 'Me alegré por él…', 'Fin']);
    expect(frases('  ')).toEqual([]);
  });
  it('la pregunta se guarda con su respuesta, y lo demás sigue letra por letra', () => {
    const [q1, q2] = PREGUNTAS.normal;
    const hoja = `Suelto \n\n${q1}\nEl mar \n\nazul\n${q2}\nMi mamá`;
    expect(partes(hoja)).toEqual([{ pregunta: '', texto: 'Suelto \n' }, { pregunta: q1, texto: 'El mar \n\nazul' }, { pregunta: q2, texto: 'Mi mamá' }]);
    for (const t of [hoja, '', '\n', `${q1}\n`, `\n${q1}\nx\n`, `Hoy me dije ${q1}\n`]) expect(enUno(partes(t))).toBe(t);
    // Sin contestar no se guarda, ni deja una hoja con solo preguntas.
    expect([enLimpio(hoja), enLimpio(`${q1}\nEl mar\n${q2}\n `), enLimpio(`${q1}\n`), enLimpio(`\n${q1}\nx`)]).toEqual([hoja, `${q1}\nEl mar`, '', `${q1}\nx`]);
    expect(con([24, `${q1}\n`]).escritos).toEqual([]);
    const d = con([24, hoja]);
    expect(leerAnimo(JSON.parse(JSON.stringify(d))).datos).toEqual(d);
    // Se busca y se escogen frases en lo suyo, no en las preguntas.
    expect([buscar(d, 'recordar').length, buscar(d, 'mama').length, frases(hoja)]).toEqual([0, 1, ['Suelto', 'El mar', 'azul', 'Mi mamá']]);
    // Lo que llega de Mensajería no se mete en una respuesta.
    expect([conMas('Hola', 'Más'), conMas(`${q1}\nEl mar`, 'Más'), conMas(hoja, 'Más')]).toEqual(['Hola\n\nMás', `Más\n${q1}\nEl mar`, `Suelto \n\n\nMás\n${q1}\nEl mar \n\nazul\n${q2}\nMi mamá`]);
  });
  it('otra pregunta: cambia la que no se ha contestado, y no repite las contestadas', () => {
    const l = ['¿Con quién hablaste, y de qué?', '¿Qué dejaste para mañana?', '¿Qué parte ya pasó?'];
    expect([conPregunta('', l[0]), conPregunta(`${l[0]}\n`, l[1]), conPregunta('Hola', l[0])]).toEqual([`${l[0]}\n`, `${l[1]}\n`, `Hola\n${l[0]}\n`]);
    expect(conPregunta(`${l[1]}\nNada\n${l[0]}\n`, l[2])).toBe(`${l[1]}\nNada\n${l[2]}\n`);
    expect([porPreguntar('Hola', l), porPreguntar(`${l[0]}\n`, l), porPreguntar(`${l[1]}\nNada\n${l[0]}\n`, l)]).toEqual([l, [l[1], l[2]], [l[2]]]);
    // Contestadas todas, o si solo queda la que ya se ve, no hay otra.
    expect([porPreguntar(l.map((q) => `${q}\nSí`).join('\n'), l), porPreguntar(`${l[0]}\nSí\n${l[1]}\nSí\n${l[2]}\n`, l)]).toEqual([[], []]);
  });
  it('la pregunta sale al azar: primero las que no han salido y, si ya salieron todas, las de hace más tiempo', () => {
    const l = ['a', 'b', 'c', 'd'];
    const pueden = (salieron: string[]) => [...new Set(Array.from({ length: 40 }, (_, i) => alAzar(l, salieron, i / 40)))].sort();
    expect([pueden([]), pueden(['b', 'x']), pueden(['a', 'c', 'd']), pueden(['c', 'a', 'b', 'd', 'c'])]).toEqual([l, ['a', 'c', 'd'], ['b'], ['a', 'b']]);
    expect(alAzar(['a'], ['a'], 0.999)).toBe('a');
    // Un mes contestando una distinta cada día no repite ninguna.
    const salieron: string[] = [];
    for (let i = 0; i < PREGUNTAS.normal.length; i++) salieron.push(alAzar(PREGUNTAS.normal, salieron));
    expect([new Set(salieron).size, salieron.length >= 30]).toEqual([PREGUNTAS.normal.length, true]);
    const [q1, q2] = PREGUNTAS.normal;
    expect(contestadas(con([22, `${q2}\nSí`], [23, 'Suelto'], [24, `Algo\n${q1}\nNo\n${q2}\nTampoco`]).escritos)).toEqual([q2, q1, q2]);
  });
  it('las preguntas caben, son una sola línea y ninguna está repetida', () => {
    const todas = Object.values(PREGUNTAS).flat();
    expect(new Set(todas).size).toBe(todas.length);
    for (const q of todas) expect([q, q.trim() === q, q.includes('\n'), q.length <= 62, /^(¿|Si .*¿).*\?$/.test(q)]).toEqual([q, true, false, true, true]);
  });
  it('con diez años de datos no se demora', () => {
    const d = { ...datos(Array.from({ length: 3650 }, (_, i) => una(String(i), sumarDias(HOY, i - 3650), 'sol'))), escritos: Array.from({ length: 3650 }, (_, i) => ({ id: sumarDias(HOY, i - 3650), texto: 'Una hoja de tamaño normal, con sus cosas. '.repeat(10) })) };
    const desde = performance.now();
    expect(buscar(d, 'zzz')).toEqual([]);
    expect(porDia(d.marcas).size).toBe(3650);
    expect(performance.now() - desde).toBeLessThan(3000);
  });
});

describe('dormir y mi cielo', () => {
  const noche = (fecha: string, horas: number) => ({ fecha, min: horas * 60 });
  /** Siete semanas: la noche es larga o corta un día sí y otro no, y el cielo va con ella tantas veces como diga. */
  const vida = (vaConElla: (i: number) => boolean) => {
    const dias = Array.from({ length: 49 }, (_, i) => ({ fecha: sumarDias(HOY, -i), larga: i % 2 === 0, i }));
    return conNoche(dias.map((d) => una(d.fecha, d.fecha, d.larga === vaConElla(d.i) ? 'sol' : 'nublado')), dias.map((d) => noche(d.fecha, d.larga ? 8 : 5)), HOY);
  };
  it('junta la noche con el cielo del día en que se despertó, y solo si están las dos cosas', () => {
    const marcas = [una('a', 24, 'sol'), una('b', 25, 'despejado'), una('c', 25, 'tormenta'), una('v', sumarDias(HOY, -DIAS), 'sol')];
    const dias = conNoche(marcas, [noche(sumarDias(HOY, -DIAS), 8), noche(dic(23), 8), noche(dic(24), 6.5), noche(HOY, 7)], HOY);
    expect(dias.map((d) => [d.fecha, d.min, d.claro])).toEqual([[dic(24), 390, true], [HOY, 420, false]]);
    expect(dias[1].punto.altura).toBeCloseTo((CIELOS.despejado[1] + CIELOS.tormenta[1]) / 2);
  });
  it('cada noche va a su hora, y las muy cortas y las muy largas, a las orillas', () => expect([90, 299, 300, 419, 420, 540, 800].map(columnaDe)).toEqual([0, 0, 1, 2, 3, 5, 5]));
  it('dice el cielo que más se repite, no el promedio', () => {
    const dias = conNoche([una('a', 22, 'despejado'), una('b', 23, 'despejado'), una('c', 24, 'tormenta')], [22, 23, 24].map((n) => noche(dic(n), 7)), HOY);
    expect(elComun(dias)).toMatchObject({ clima: 'despejado', veces: 2 });
    expect(elComun([])).toBeUndefined();
  });
  it('solo dice que se nota si no parece casualidad', () => {
    expect(respuesta(vida(() => true), 420)).toMatchObject({ es: 'si', largas: { claros: 25 }, cortas: { claros: 0 } });
    expect(respuesta(vida((i) => i % 4 < 2), 420).es).toBe('no');
    // Al revés no lo celebra: durmiendo más, el cielo salió menos claro.
    expect(respuesta(vida(() => false), 420).es).toBe('no');
  });
  it('con menos de una semana de un lado, todavía no se sabe', () => {
    const dias = vida(() => true);
    expect(respuesta(dias.slice(0, 13), 420).es).toBe('falta');
    expect(respuesta(dias.slice(0, 14), 420).es).toBe('si');
    expect(respuesta(dias, 600).es).toBe('falta');
    expect(respuesta([], 420)).toEqual({ es: 'falta', largas: { dias: [], claros: 0 }, cortas: { dias: [], claros: 0 } });
  });
});
