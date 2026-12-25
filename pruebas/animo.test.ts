import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { correrCortina, guardarCosa, marcar, quitarMarca, sacarDelParaguas } from '../src/modulos/animo/cambios';
import { climaDe, CLIMAS, CLIMAS_IDS, colorDeArriba, esBueno, escena, esDuro, lanaDe, PUESTOS } from '../src/modulos/animo/climas';
import { climasDe, colaDe, contar, enElParaguas, HILERAS, hileras, losUltimos, ruanas, vanDuros } from '../src/modulos/animo/cuentas';
import { sinCambio } from '../src/modulos/animo/deshacer';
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
const datos = (marcas: Marca[] = [], x: Partial<DatosAnimo> = {}): DatosAnimo => ({ version: 1, marcas, cosas: [], cortina: false, ...x });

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
    expect([j.nuevos, j.distintos]).toEqual([{ marcas: 1, cosas: 1 }, 1]);
    expect(j.datos.marcas.map((m) => [m.id, climaDe(m)])).toEqual([['c', 'neblina'], ['a', 'sol'], ['b', 'sol']]);
    expect(j.datos.cortina).toBe(true);
    // Traerlo dos veces no agrega nada.
    const otra = juntar(j.datos, archivo);
    expect(otra.nuevos).toEqual({ marcas: 0, cosas: 0 });
    expect(otra.datos).toEqual(j.datos);
    expect(juntar(datos(), archivo).datos.marcas.map((m) => m.id)).toEqual(['c', 'a', 'b']);
  });
  it('lee lo que guardó, y lo dañado no tumba lo demás', () => {
    const d = ejemploAnimo(HOY);
    expect(leerAnimo(JSON.parse(JSON.stringify(d)))).toEqual({ datos: d, descartados: { marcas: 0, cosas: 0 } });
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
    expect(descartados).toEqual({ marcas: 4, cosas: 2 });
    expect(l.marcas).toEqual([
      { id: 'z', fecha: dic(2), hora: '09:00', viento: 0.512, altura: 0.5, que: [], texto: '' },
      { id: expect.any(String), fecha: dic(24), hora: '', viento: 1, altura: 0, que: ['trabajo', 'plata'], texto: 'Hola' },
    ]);
    expect([l.cosas.map((c) => c.texto), l.cortina]).toEqual([['Mi mamá'], false]);
    for (const nada of [null, undefined, 7, 'x', [], {}]) expect(leerAnimo(nada).datos).toEqual(datos());
    expect(() => leerAnimo({ version: 2 })).toThrow(DatosMasNuevos);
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
