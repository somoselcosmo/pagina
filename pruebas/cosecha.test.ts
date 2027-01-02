import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ajustes, leerAjustes } from '../src/base/ajustes';
import { cambiarVarios } from '../src/base/cajon';
import { armarCopia, borrarDatos, datosDeAqui, devolver, leerArchivo, traer, type DatosModulos } from '../src/base/copia';
import { sumarDias, sumarMeses } from '../src/base/fechas';
import { azar } from '../src/base/azar';
import { corazonadaDe, diasDelPar, type Dia } from '../src/cosecha/corazonada';
import { conSuNombre, diasAnotados, losNumeros, mejorSemana, mejorSueno, mesesConFrasco, nombreDe, porAnunciar, porRecordar, resumir, type Fuente } from '../src/cosecha/cuentas';
import { conFrasco, cosecha, juntarCosecha, LARGO, leerCosecha, ponerCielo, sinLoDelModulo, type Corazonada, type DatosCosecha, type Foto } from '../src/cosecha/guardado';
import { delPlato, PLATOS } from '../src/cosecha/platos';
import { avanceDe, semillaPara, sugeridas } from '../src/cosecha/semillas';
import { MODULOS, type IdModulo } from '../src/modulos/catalogo';
import { NOMBRES } from '../src/modulos/alimentacion/cocina/nombres';
import { cosa, ejemploCasa, ejemploCompleto, ejemploEstanteria, ejemploHabitos, marcaDe } from './ejemplo.mjs';

const NADA = leerCosecha(undefined);
const HOY = '2027-02-01';
const MES = '2027-01';
const dia = (n: number, mes = MES) => `${mes}-${String(n).padStart(2, '0')}`;
const TODOS = MODULOS.map((m) => m.id);

function fuente(crudos: Partial<Record<IdModulo, unknown>> = {}, x: Partial<Fuente> = {}): Fuente {
  return {
    datos: Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.leer(crudos[m.id])])) as DatosModulos,
    modulos: TODOS, platos: [], empezo: '2026-12', hoy: HOY, ...x,
  };
}
const platos = (...l: [string, number[]][]) => l.flatMap(([id, dias]) => dias.map((n) => `${dia(n)} ${id}`)).sort();
const movs = (...l: [string, string][]) => ({ version: 1, movs: l.map(([fecha, que], i) => ({ id: `m${i}`, fecha, que, min: 30, intensidad: 'medio' })) });
const libros = (...l: [string, string, string][]) => ({ version: 1, cosas: l.map(([clase, titulo, fecha], i) => cosa(`x${i}`, clase, titulo, '', 200, ['azul', 'lomo', 'liso'], { en: 'repisa', finales: [{ id: `f${i}`, fecha, parecio: '', dejo: '' }] } as object)) });
const gasto = (fecha: string, monto = 1000, categoria = 'Mercado', tipo = 'gasto') => ({ id: `${fecha}${monto}${categoria}`, tipo, monto, categoria, fecha, nota: '' });

const unaFoto: Foto = {
  capas: [{ id: 'alimentacion', dias: 9 }, { id: 'animo', dias: 4 }],
  nombres: [{ nombre: 'El mes del ajiaco', de: 'alimentacion', porque: 'x' }, { nombre: 'El mes de la casa', de: 'casa', porque: 'y' }],
  distinto: [{ de: 'alimentacion', clase: 'plato', dibujo: 'plato:ajiaco', titulo: 'Lo que más cocinaste', dato: 'Ajiaco, 4 veces' }],
  tambien: [{ de: 'casa', dice: 'en la casa hiciste 6 cosas' }],
  cora: { par: 'cocina-cielo', es: 'pregunta', con: [10, 8], sin: [12, 4] },
};
const lleno: DatosCosecha = {
  version: 1, cielo: 'si',
  frascos: [
    { mes: '2026-12', guardado: '2027-01-02', nombre: 'El mes del ajiaco', frase: 'Llegó Lucas', semilla: { id: 'cocinar', texto: 'Cocinar más', meta: 12, antes: 8, fue: '' }, foto: unaFoto, revisto: false },
  ],
};

describe('qué meses tienen frasco', () => {
  it('con menos de cinco días anotados, no hay', () => {
    const cuatro = fuente({}, { platos: platos(['ajiaco', [2, 5, 9, 12]]) });
    expect([diasAnotados(cuatro, MES), mesesConFrasco(cuatro, NADA), porAnunciar(cuatro, NADA)]).toEqual([4, [], '']);
    const cinco = fuente({}, { platos: platos(['ajiaco', [2, 5, 9, 12, 20]]) });
    expect([mesesConFrasco(cinco, NADA), porAnunciar(cinco, NADA)]).toEqual([[MES], MES]);
  });
  it('se anuncia los primeros días, o hasta guardarlo', () => {
    const de = (hoy: string) => fuente({}, { platos: platos(['ajiaco', [2, 5, 9, 12, 20]]), hoy });
    expect([porAnunciar(de('2027-02-10'), NADA), porAnunciar(de('2027-02-11'), NADA)]).toEqual([MES, '']);
    expect(porAnunciar(de(HOY), conFrasco(NADA, MES, { frase: 'a medias' }))).toBe(MES);
    expect(porAnunciar(de(HOY), conFrasco(NADA, MES, { guardado: HOY, foto: unaFoto }))).toBe('');
  });
  it('lo de años atrás que se trajo en una copia no llena la repisa', () => {
    const finanzas = { ...ejemploCompleto(HOY), movimientos: ['2026-10', '2026-11', '2026-12', MES].flatMap((m) => [1, 2, 3, 4, 5].map((n) => gasto(dia(n, m)))) };
    expect(mesesConFrasco(fuente({ finanzas }), NADA)).toEqual(['2026-12', MES]);
    expect(mesesConFrasco(fuente({ finanzas }, { empezo: '2027-02' }), NADA)).toEqual([MES]);
  });
  it('lo de un módulo que no está descargado no cuenta', () => {
    expect(diasAnotados(fuente({ salud: movs([dia(3), 'bici']) }, { modulos: ['casa'] }), MES)).toBe(0);
  });
});

describe('el nombre y lo que lo hizo distinto', () => {
  it('cómo durmió: la mejor semana, las noches que alcanzó su meta y el promedio', () => {
    /** Cada noche del mes, lo que durmió ese día: se despierta a las 6. */
    const noches = (min: (n: number) => number, cuales = 31) => ({ version: 1, noches: Array.from({ length: cuales }, (_, i) => ({ id: dia(i + 1), fecha: dia(i + 1), dormi: 360 - min(i + 1), desperto: 360 })) });
    // Del lunes 11 al domingo 17 durmió ocho horas; las demás noches, siete.
    const bien = fuente({ salud: noches((n) => (n >= 11 && n <= 17 ? 480 : 420)) });
    expect(mejorSueno(bien, MES)).toEqual({ lunes: dia(11), min: 480 });
    const r = resumir(bien, NADA, MES);
    expect(r.nombres[0]).toMatchObject({ nombre: 'El mes de dormir bien', de: 'salud' });
    expect(r.distinto[0]).toMatchObject({ clase: 'dormir', titulo: 'Dormiste bien' });
    expect(losNumeros(bien, MES).cifras.find((x) => x.que === 'Cada noche dormiste')).toBeDefined();
    // Una sola semana buena se cuenta, pero no le da el nombre al mes.
    const una = resumir(fuente({ salud: noches((n) => (n >= 11 && n <= 17 ? 450 : 300)) }), NADA, MES);
    expect([una.distinto[0].titulo, una.nombres.some((x) => x.nombre === 'El mes de dormir bien')]).toEqual(['Tu mejor semana de sueño', false]);
    // Si durmió poco no se lo saca en cara, y con pocas noches no se inventa un promedio.
    const poco = fuente({ salud: noches(() => 300) });
    expect([mejorSueno(poco, MES), resumir(poco, NADA, MES).distinto.some((x) => x.clase.startsWith('dormir'))]).toEqual([null, false]);
    expect(losNumeros(fuente({ salud: noches(() => 480, 6) }), MES).cifras.some((x) => x.que === 'Cada noche dormiste')).toBe(false);
  });
  it('todos los platos de la app tienen cómo decirse, y su nombre cabe', () => {
    expect([...PLATOS].sort()).toEqual(Object.keys(NOMBRES).sort());
    for (const id of PLATOS) expect(`El mes ${delPlato(id, [])}`.length, id).toBeLessThanOrEqual(LARGO.nombre);
  });
  it('sale lo que más pesa, uno por módulo, y el nombre del primero', () => {
    const f = fuente(
      { estanteria: libros(['libro', 'La vorágine', dia(20)]), habitos: ejemploHabitos('2027-01-31'), casa: ejemploCasa(HOY) },
      { platos: [`2026-12-28 sudado`, ...platos(['ajiaco', [3, 10, 17, 24]], ['sudado', [5]])].sort() },
    );
    const r = resumir(f, NADA, MES);
    expect(r.distinto.map((x) => x.titulo)).toEqual(['Tu primer libro', 'Primera vez', 'Tu mejor semana']);
    expect(r.distinto[1]).toMatchObject({ dibujo: 'plato:ajiaco', dato: 'Hiciste ajiaco' });
    expect(r.nombres.slice(0, 2).map((x) => x.nombre)).toEqual(['El mes del primer libro', 'El mes del ajiaco']);
    expect(r.capas[0].dias).toBeGreaterThanOrEqual(r.capas.at(-1)!.dias);
  });
  it('«primera vez» solo si ya se venía anotando', () => {
    const p = platos(['ajiaco', [3, 10, 17, 24, 25]]);
    expect(resumir(fuente({}, { platos: p }), NADA, MES).distinto[0]).toMatchObject({ clase: 'plato', titulo: 'Lo que más cocinaste', dato: 'Ajiaco, 5 veces' });
    const salud = movs([dia(3), 'bici'], [dia(9), 'caminar']);
    expect(resumir(fuente({ salud }), NADA, MES).distinto.map((x) => x.clase)).toEqual(['anoto-salud']);
    expect(resumir(fuente({ salud: { ...salud, movs: [...salud.movs, { id: 'v', fecha: '2026-12-20', que: 'caminar', min: 10 }] } }), NADA, MES).distinto[0]).toMatchObject({ titulo: 'Primera vez', dato: 'Montaste en bici' });
  });
  it('un libro del que solo se sabe el año también es de antes', () => {
    const r = resumir(fuente({ estanteria: libros(['libro', 'Viejo', '2019'], ['libro', 'Delirio', dia(20)]) }), NADA, MES);
    expect(r.distinto[0]).toMatchObject({ titulo: 'Terminaste un libro', dato: 'Delirio' });
    expect(r.nombres[0].nombre).toBe('El mes de «Delirio»');
  });
  it('no repite un nombre de la repisa, y siempre propone alguno', () => {
    const f = fuente({}, { platos: platos(['ajiaco', [3, 10, 17, 24, 25]]) });
    expect(resumir(f, NADA, MES).nombres.map((x) => x.nombre)).toEqual(['El mes del ajiaco', 'El mes que empezó todo']);
    expect(resumir(f, lleno, MES).nombres.map((x) => x.nombre)).toEqual(['El mes de la colmena']);
  });
  it('lo mismo del mes pasado deja pasar a otra cosa', () => {
    const f = fuente({ casa: { version: 1, tareas: [{ id: 't', nombre: 'Lavar', cada: 30, veces: [3, 9, 12, 15, 20].map((n) => ({ id: `v${n}`, fecha: dia(n) })) }] } }, { platos: platos(['ajiaco', [3, 10, 17]]) });
    expect(resumir(f, NADA, MES).distinto[0].de).toBe('alimentacion');
    expect(resumir(f, lleno, MES).distinto[0].de).toBe('casa');
  });
  it('nunca sale de la plata, del ánimo, del peso ni de lo del médico', () => {
    const f = fuente({
      finanzas: { ...ejemploCompleto(HOY), movimientos: [1, 2, 3, 4, 5, 6].map((n) => gasto(dia(n), 9e6)) },
      animo: { version: 1, marcas: [1, 2, 3, 4, 5, 6, 7].map((n) => marcaDe(`a${n}`, dia(n), 'tormenta')) },
      salud: { version: 1, movs: [], tomas: [{ fecha: dia(4), cintura: 90 }] },
    });
    const r = resumir(f, NADA, MES);
    expect(r.nombres.every((x) => x.de === '')).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/9000000|\$|tormenta|cintura/i);
  });
  it('se lee bien junto al mes', () => {
    expect([conSuNombre(MES, 'El mes del ajiaco'), conSuNombre(MES, 'Vacaciones')]).toEqual(['Enero, el mes del ajiaco', 'Enero: Vacaciones']);
  });
});

describe('los números', () => {
  const con = (entro: number, salio: number) => fuente({ finanzas: { ...ejemploCompleto(HOY), movimientos: [gasto(dia(1), entro, 'Salario', 'ingreso'), gasto(dia(2), salio), gasto('2026-12-30', 777)] } });
  it('la plata va aparte, para poder taparla', () => {
    expect(losNumeros(con(5000, 3000), MES)).toMatchObject({ enRojo: 0, cifras: [{ que: 'Entró', dato: { plata: 5000 } }, { que: 'Salió', dato: { plata: 3000 } }, { que: 'Quedó', dato: { plata: 2000 } }, { que: 'Días con algo anotado', dato: '2 de 31' }] });
  });
  it('si salió más de lo que entró, lo dice', () => {
    const { cifras, enRojo } = losNumeros(con(3000, 5000), MES);
    expect([enRojo, cifras.some((c) => c.que === 'Quedó')]).toEqual([2000, false]);
  });
  it('la mejor semana es de lunes a domingo, entera en el mes', () => {
    const s = mejorSemana(fuente({ habitos: ejemploHabitos('2027-01-31') }), MES);
    expect(s && [s.lunes >= dia(4), s.lunes <= dia(25), s.hechos <= s.total]).toEqual([true, true, true]);
  });
});

// ---------- La corazonada ----------

/** Azar que siempre sale igual. */
function suerte(n: number) {
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}
/** Tres meses de alguien que se mueve y cocina. `ayuda`: cuánto más claro está el cielo si se movió. */
function vida(semilla: number, ayuda: number): Fuente {
  const a = suerte(semilla);
  const f = fuente({});
  const [animo, salud, cocina, comidas]: [unknown[], [string, string][], string[], unknown[]] = [[], [], [], []];
  for (let d = '2026-11-01'; d <= '2027-01-31'; d = sumarDias(d, 1)) {
    const [mueve, coc] = [a() < 0.45, a() < 0.45];
    if (mueve) salud.push([d, 'caminar']);
    if (coc) cocina.push(`${d} ajiaco`);
    if (a() < 0.3) comidas.push(gasto(d, 100, 'Restaurantes'));
    if (a() < 0.85) animo.push(marcaDe(d, d, a() < 0.42 + (mueve ? ayuda : 0) ? 'sol' : 'nublado'));
  }
  const leer = (id: IdModulo, x: unknown) => MODULOS.find((m) => m.id === id)!.cajon.leer(x);
  return { ...f, platos: cocina, datos: { ...f.datos, animo: leer('animo', { version: 1, marcas: animo }), salud: leer('salud', movs(...salud)), finanzas: leer('finanzas', { ...ejemploCompleto(HOY), movimientos: comidas }) } as DatosModulos };
}
/** Lo que habría dicho en cada uno de los tres meses, guardando los frascos. */
function tresMeses(f: Fuente): (Corazonada | null)[] {
  let d: DatosCosecha = { ...NADA, cielo: 'si' };
  return ['2026-11', '2026-12', '2027-01'].map((mes) => {
    const cora = corazonadaDe(f, d, mes);
    d = conFrasco(d, mes, { guardado: HOY, foto: { ...unaFoto, cora } });
    return cora;
  });
}
const deDias = (con: [number, number], sin: [number, number]): Dia[] =>
  // Todos entre semana: lunes a viernes de varias semanas.
  [...Array.from({ length: con[0] }, (_, i) => ({ hizo: true, paso: i < con[1] })), ...Array.from({ length: sin[0] }, (_, i) => ({ hizo: false, paso: i < sin[1] }))].map((x) => ({ ...x, fecha: '2027-01-06' }));

describe('la corazonada', () => {
  it('la cuenta es la prueba exacta de Fisher', () => {
    // Un ejemplo de los libros: 8 de 10 contra 1 de 6. De un lado, 0,0245.
    expect(azar(deDias([10, 8], [6, 1]))).toBeCloseTo(0.0245, 3);
    expect(azar(deDias([7, 0], [7, 0]))).toBeCloseTo(1, 6);
  });
  it('compara fin de semana con fin de semana', () => {
    // Todo lo claro es del fin de semana, y ahí es cuando se mueve: no dice nada de moverse.
    const dias = Array.from({ length: 28 }, (_, i) => dia(i + 1)).map((fecha) => {
      const finde = [0, 6].includes(new Date(`${fecha}T12:00:00`).getDay());
      return { fecha, hizo: finde, paso: finde };
    });
    expect(azar(dias)).toBeCloseTo(1, 6);
  });
  it('con meses al azar casi nunca confirma una falsa, y las de verdad sí', () => {
    const mirar = (N: number, ayuda: number) => {
      let [preguntas, confirmadas, contestadas] = [0, 0, 0];
      for (let i = 0; i < N; i++) {
        const [uno, dos, tres] = tresMeses(vida(i * 7919 + 1, ayuda));
        if (uno?.es !== 'pregunta') continue;
        preguntas++;
        const fin = dos?.es === 'espera' ? tres : dos;
        expect(dos?.par).toBe(uno.par);
        if (fin?.es === 'confirmada') confirmadas++;
        if (fin?.es === 'confirmada' || fin?.es === 'casualidad') contestadas++;
      }
      return { preguntas: preguntas / N, si: confirmadas / contestadas };
    };
    const [falsas, ciertas] = [mirar(1500, 0), mirar(300, 0.45)];
    expect(falsas.preguntas).toBeLessThan(0.2);
    expect(falsas.si).toBeLessThan(0.13);
    expect(ciertas.preguntas).toBeGreaterThan(0.5);
    expect(ciertas.si).toBeGreaterThan(0.8);
  }, 60_000);
  it('el cielo se mira, menos si la persona lo apagó', () => {
    const f = vida(3, 0.55);
    for (const cielo of ['', 'si'] as const) expect(corazonadaDe(f, { ...NADA, cielo }, MES)).toMatchObject({ par: 'mover-cielo', es: 'pregunta' });
    expect(corazonadaDe(f, { ...NADA, cielo: 'no' }, MES)?.par ?? '').not.toMatch(/cielo/);
  });
  it('con pocos días de un lado no dice nada, y de antes de empezar a anotar no supone', () => {
    const f = fuente({ salud: movs([dia(25), 'caminar'], [dia(27), 'caminar']), animo: { version: 1, marcas: Array.from({ length: 31 }, (_, i) => marcaDe(`a${i}`, dia(i + 1), 'sol')) } });
    expect(diasDelPar(f, 'mover-cielo', MES).map((x) => x.fecha)).toEqual([25, 26, 27, 28, 29, 30, 31].map((n) => dia(n)));
    expect(corazonadaDe(f, { ...NADA, cielo: 'si' }, MES)).toBeNull();
  });
});

describe('la semilla', () => {
  it('propone hasta tres, con una meta un poco más alta que lo de ahora', () => {
    const f = fuente({ salud: movs([dia(3), 'bici'], [dia(9), 'bici']), casa: ejemploCasa(HOY), estanteria: ejemploEstanteria(HOY) }, { platos: platos(['ajiaco', [1, 2, 3, 4, 5, 6, 7, 8, 9]]) });
    const l = sugeridas(f, MES);
    expect(l).toHaveLength(3);
    expect(l.find((s) => s.id === 'cocinar')).toMatchObject({ antes: 9, meta: 13 });
    expect(l.find((s) => s.id === 'moverme')).toMatchObject({ antes: 2, meta: 8 });
  });
  it('no propone lo de un módulo que no está, ni lo que ya no puede crecer', () => {
    expect(sugeridas(fuente({}, { modulos: [] }), MES)).toEqual([]);
    const f = fuente({}, { modulos: ['alimentacion'], platos: platos(['ajiaco', Array.from({ length: 25 }, (_, i) => i + 1)]) });
    expect(sugeridas(f, MES)).toEqual([]);
  });
  it('cuenta cómo le fue: da flor, crece o no se da', () => {
    const s = { id: 'cocinar', texto: 'Cocinar más', meta: 4, antes: 1, fue: '' } as const;
    const con = (n: number) => avanceDe(s, fuente({}, { platos: platos(['ajiaco', Array.from({ length: n }, (_, i) => i + 1)]) }), MES);
    expect([con(5), con(2), con(0)]).toEqual([{ lleva: 5, va: 'flor' }, { lleva: 2, va: 'crece' }, { lleva: 0, va: 'no' }]);
    // La de la persona la contesta ella.
    expect(avanceDe({ ...s, id: '' }, fuente(), MES).va).toBe('');
    expect(avanceDe({ ...s, id: '', fue: 'flor' }, fuente(), MES).va).toBe('flor');
  });
  it('es para el mes que sigue al frasco en que se sembró', () => {
    expect([semillaPara(lleno, MES)?.id, semillaPara(lleno, '2026-12'), semillaPara(NADA, MES)]).toEqual(['cocinar', null, null]);
  });
  it('si su módulo se apagó, la persona dice cómo le fue', () => {
    const de = { id: 'casa', texto: 'Hacer lo de la casa', meta: 5, antes: 3, fue: '' } as const;
    const s = semillaPara(conFrasco(lleno, '2026-12', { semilla: de }), MES)!;
    expect([s.id, s.texto, avanceDe(s, fuente(), MES).va]).toEqual(['', 'Hacer lo de la casa', '']);
  });
});

describe('al año', () => {
  it('vuelve el que tenga frase, desde la mitad del mes y una sola vez', () => {
    expect(['2027-12-14', '2027-12-15', '2027-12-31', '2028-01-15'].map((hoy) => porRecordar(hoy, lleno)?.mes)).toEqual([undefined, '2026-12', '2026-12', undefined]);
    expect(porRecordar('2027-12-15', conFrasco(lleno, '2026-12', { revisto: true }))).toBeUndefined();
    expect(porRecordar('2027-12-15', conFrasco(lleno, '2026-12', { frase: '' }))).toBeUndefined();
  });
});

describe('guardado', () => {
  const TODO = ['ajustes', 'antes', 'mensajeria', 'panal', 'cosecha', ...TODOS];
  beforeEach(async () => {
    await cambiarVarios(TODO, () => ({ ...Object.fromEntries(TODO.map((c) => [c, undefined])), ajustes: { ...leerAjustes(null), modulos: ['finanzas'] }, finanzas: ejemploCompleto(HOY) }));
  });
  const copia = (d?: DatosCosecha) => leerArchivo(JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), '2027-02-01T12:00:00.000Z', [], undefined, d)));

  it('lo que no sirve se descarta sin fallar', () => {
    for (const x of [null, 3, 'x', [], { frascos: 4 }, { frascos: [null, 7, { mes: '2027-13' }, { mes: 5 }], cielo: 'quizás' }]) expect(leerCosecha(x)).toEqual(NADA);
    expect(leerCosecha(JSON.parse(JSON.stringify(lleno)))).toEqual(lleno);
    // La corazonada que miró dos meses juntos trae más de 31 días.
    const dosMeses = conFrasco(NADA, MES, { guardado: HOY, foto: { ...unaFoto, cora: { par: 'mover-cielo', es: 'casualidad', con: [40, 33], sin: [21, 15] } } });
    expect(leerCosecha(JSON.parse(JSON.stringify(dosMeses)))).toEqual(dosMeses);
    // Un frasco dañado sigue con lo que se escribió, y se vuelve a calcular.
    expect(leerCosecha({ frascos: [{ mes: MES, guardado: HOY, foto: 3, frase: ' Hola ', semilla: { texto: '' } }] }).frascos).toEqual([{ mes: MES, guardado: '', nombre: '', frase: 'Hola', semilla: null, foto: null, revisto: false }]);
    expect(() => leerCosecha({ version: 2 })).toThrow();
  });
  it('va en la copia, y al traerla no se pierde ningún frasco', async () => {
    await cosecha.cambiar((d) => conFrasco(d, MES, { guardado: HOY, foto: unaFoto, nombre: 'Vacaciones' }));
    const antes = cosecha.valor();
    for (const modo of ['juntar', 'reemplazar'] as const) {
      await traer(copia(lleno), modo);
      expect(cosecha.valor().frascos.map((f) => [f.mes, nombreDe(f), f.frase])).toEqual([['2026-12', 'El mes del ajiaco', 'Llegó Lucas'], [MES, 'Vacaciones', '']]);
      await devolver();
      expect(cosecha.valor()).toEqual(antes);
    }
    await traer(copia(), 'reemplazar');
    expect(cosecha.valor()).toEqual(antes);
  });
  it('si el mes está en los dos lados, gana el guardado, y el de aquí', () => {
    const suelto = conFrasco(NADA, '2026-12', { frase: 'Otra', nombre: 'Navidad' });
    expect(juntarCosecha(suelto, lleno).frascos[0]).toMatchObject({ guardado: '2027-01-02', frase: 'Llegó Lucas' });
    expect(juntarCosecha(conFrasco(lleno, '2026-12', { frase: '' }), lleno).frascos[0].frase).toBe('Llegó Lucas');
    expect(juntarCosecha(lleno, lleno)).toEqual(lleno);
  });
  it('al borrar los datos de un módulo se va lo suyo, y mi frase se queda', async () => {
    await cosecha.cambiar(() => lleno);
    await borrarDatos('alimentacion');
    const [f] = cosecha.valor().frascos;
    expect([f.frase, nombreDe(f), f.foto!.distinto, f.foto!.cora, f.foto!.capas]).toEqual(['Llegó Lucas', 'El mes de la casa', [], null, [{ id: 'animo', dias: 4 }]]);
    expect(leerCosecha(JSON.parse(JSON.stringify(sinLoDelModulo(cosecha.valor(), 'animo')))).frascos[0].guardado).toBe('2027-01-02');
    // Si la persona lo había apagado, sigue apagado.
    expect(sinLoDelModulo({ ...lleno, cielo: 'no' }, 'animo').cielo).toBe('no');
  });
  it('si se deja de mirar el cielo, se olvida lo que se vio con él', () => {
    expect(ponerCielo(lleno, false)).toMatchObject({ cielo: 'no', frascos: [{ foto: { cora: null }, frase: 'Llegó Lucas' }] });
  });
  it('sumar meses y años va parejo', () => expect(sumarMeses('2028-01', -12)).toBe(MES));
});
