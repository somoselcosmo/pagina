import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { sumarDias } from '../src/base/fechas';
import { caer, cambiarHabito, corregirHueco, dejar, marcar, nuevoHabito, nuevoHueco, pausar, quitarHabito, quitarHueco, sembrar, tocar, volverADejar, yaLoDeje, type LoSuyo } from '../src/modulos/habitos/cambios';
import { comparte } from '../src/modulos/habitos/comparte';
import { crece, cuantoLleva, delDia, delMes, estadoEn, materaDelMes, rachaDe, repisa, seMarcoSolo, todoListo } from '../src/modulos/habitos/cuentas';
import { sinCambio } from '../src/modulos/habitos/deshacer';
import { entender } from '../src/modulos/habitos/entender';
import { ficha } from '../src/modulos/habitos/ficha';
import { floresLibres, laMasAlta, materaDe, materaPasada, pinturaDe } from '../src/modulos/habitos/flores';
import { cualIcono, DIBUJOS } from '../src/modulos/habitos/iconos';
import { juntar } from '../src/modulos/habitos/juntar';
import { leerHabitos } from '../src/modulos/habitos/leer';
import { activos, elMasLargo, enMes, grietasDe, grietasDelMes, losDelDia, nombreDelHueco, notaDelHueco, PARA_DEJAR, pareceDejar, sellado, seRego, sinCaer } from '../src/modulos/habitos/losHuecos';
import { algunos, cadaCuanto, cuando, deCuantas, notaDe } from '../src/modulos/habitos/textos';
import type { DatosHabitos, Habito, Hueco, Plan } from '../src/modulos/habitos/tipos';
import { conLoVisto } from '../src/modulos/habitos/vistos';
import { ejemploHabitos, ejemploHuecos } from './ejemplo.mjs';

const HOY = '2026-12-25'; // viernes
const TODOS = [0, 1, 2, 3, 4, 5, 6];

/** Un hábito sembrado hace tiempo. `hechos` son días de diciembre, o fechas completas. */
const uno = (hechos: readonly (number | string)[] = [], plan: Partial<Plan> = {}, x: Partial<Habito> = {}): Habito => ({
  id: 'h', nombre: 'Leer', rato: 'noche', forma: 'corazon', color: 'rosado', solo: '',
  planes: [{ desde: '2026-12-01', dias: plan.veces ? [] : TODOS, veces: 0, meta: 1, ...plan }],
  hasta: '', hechos: Object.fromEntries(hechos.map((d) => [typeof d === 'string' ? d : `2026-12-${String(d).padStart(2, '0')}`, plan.meta ?? 1])), vistos: {}, ...x,
});
const datos = (...habitos: Habito[]): DatosHabitos => ({ version: 1, habitos, huecos: [] });
const del = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const suyo = (x: Partial<LoSuyo> = {}): LoSuyo => ({ nombre: 'Leer', rato: 'noche', forma: 'corazon', color: 'rosado', solo: '', dias: TODOS, veces: 0, meta: 1, ...x });

/** «Leer 20 minutos. Todos los días, de noche»: lo que se entendió, en un renglón. */
const enCorto = (t: string) => {
  const e = entender(t);
  return e && `${e.nombre}. ${cuando(e, e.rato)}${e.meta > 1 ? `. ${deCuantas(e, e.meta)}` : ''}`;
};

describe('entender lo que se escribe', () => {
  it.each([
    ['leer 20 minutos de noche', 'Leer 20 minutos. Todos los días, de noche'],
    ['Leer 20 minutos', 'Leer 20 minutos. Todos los días'],
    ['caminar por la mañana', 'Caminar. Todos los días, por la mañana'],
    ['caminar en las mañanas', 'Caminar. Todos los días, por la mañana'],
    ['todas las noches leer un cuento', 'Leer un cuento. Todos los días, de noche'],
    ['ir al gimnasio 3 veces por semana', 'Ir al gimnasio. 3 veces por semana'],
    ['ir al gimnasio tres veces a la semana', 'Ir al gimnasio. 3 veces por semana'],
    ['gimnasio una vez por semana', 'Gimnasio. Una vez por semana'],
    ['trotar día de por medio', 'Trotar. 3 veces por semana'],
    ['llamar a mi mamá los domingos', 'Llamar a mi mamá. Los domingos'],
    ['llamar a mamá los domingos por la tarde', 'Llamar a mamá. Los domingos'],
    ['clase de inglés los lunes y miércoles', 'Clase de inglés. Lunes y miércoles'],
    ['clase de inglés lunes, miércoles y viernes', 'Clase de inglés. Lunes, miércoles y viernes'],
    ['trotar de lunes a viernes', 'Trotar. De lunes a viernes'],
    ['trotar de lunes a sábado en la mañana', 'Trotar. De lunes a sábado, por la mañana'],
    ['trotar entre semana', 'Trotar. De lunes a viernes'],
    ['montar en bici los fines de semana', 'Montar en bici. Los fines de semana'],
    ['montar en bici el fin de semana', 'Montar en bici. Los fines de semana'],
    ['tomar agua', 'Tomar agua. Todos los días. 8 vasos'],
    ['agua', 'Tomar agua. Todos los días. 8 vasos'],
    ['8 vasos de agua', 'Tomar agua. Todos los días. 8 vasos'],
    ['tomar 6 vasos de agua al día', 'Tomar agua. Todos los días. 6 vasos'],
    ['tomar dos litros de agua', 'Tomar agua. Todos los días. 8 vasos'],
    ['tomar litro y medio de agua', 'Tomar agua. Todos los días. 6 vasos'],
    ['agua con limón en ayunas', 'Agua con limón en ayunas. Todos los días, por la mañana'],
    ['cepillarme los dientes 3 veces al día', 'Cepillarme los dientes. Todos los días. 3 veces'],
    ['tomarme la pastilla a las 8 de la noche', 'Tomarme la pastilla a las 8 de la noche. Todos los días, de noche'],
    ['tomarme la pastilla a las 7 am', 'Tomarme la pastilla a las 7 am. Todos los días, por la mañana'],
    ['tomarme la pastilla a las 2 de la tarde', 'Tomarme la pastilla a las 2 de la tarde. Todos los días'],
    ['estirar al levantarme', 'Estirar al levantarme. Todos los días, por la mañana'],
    ['leer antes de dormir', 'Leer antes de dormir. Todos los días, de noche'],
    ['tender la cama', 'Tender la cama. Todos los días, por la mañana'],
    ['acostarme temprano', 'Acostarme temprano. Todos los días, de noche'],
    ['quiero hacer ejercicio todos los días', 'Hacer ejercicio. Todos los días'],
    ['ejercicio diario', 'Ejercicio. Todos los días'],
    ['anotar mis gastos', 'Anotar mis gastos. Todos los días'],
    ['regar las matas los sábados', 'Regar las matas. Los sábados'],
    ['no comer dulce entre semana', 'No comer dulce. De lunes a viernes'],
    ['5 minutos de silencio', '5 minutos de silencio. Todos los días'],
    ['Aprender 10 palabras', 'Aprender 10 palabras. Todos los días'],
    ['orar en la mañana y en la noche', 'Orar. Todos los días. 2 veces'],
    ['  leer ,  ', 'Leer. Todos los días'],
  ])('%s', (texto, queda) => expect(enCorto(texto)).toBe(queda));

  it('sin decir qué, no hay nada', () => {
    for (const t of ['', '   ', 'de noche', 'todos los días', '...', 'los lunes']) expect(entender(t), t).toBeNull();
  });
  it('sabe qué lo puede marcar otro módulo', () => {
    expect(entender('tomar agua')!.solo).toBe('agua');
    expect(entender('8 vasos de agua')!.solo).toBe('agua');
    expect(entender('regar las matas con agua')!.solo).toBe('');
    expect(entender('anotar los gastos')!.solo).toBe('gastos');
    expect(entender('revisar mis cuentas')!.solo).toBe('gastos');
    expect(entender('leer')!.solo).toBe('');
  });
  it('un texto larguísimo no lo daña', () => {
    expect(entender('caminar '.repeat(400))!.nombre.length).toBeLessThanOrEqual(60);
    expect(entender('99 vasos de agua')!.meta).toBe(30);
  });
});

describe('lo de cada día', () => {
  it('lo que toca, lo que no y lo que está en pausa', () => {
    const lunesYMiercoles = uno([], { dias: [0, 2] });
    expect(estadoEn(uno(), HOY, HOY)).toBe('falta');
    expect(estadoEn(uno([25]), HOY, HOY)).toBe('hecho');
    expect(estadoEn(lunesYMiercoles, HOY, HOY)).toBe('descansa');
    expect(estadoEn(lunesYMiercoles, '2026-12-23', HOY)).toBe('falta');
    expect(estadoEn(uno([], { pausa: true }), HOY, HOY)).toBe('pausa');
    expect(estadoEn(uno(), '2026-11-30', HOY)).toBeNull(); // no estaba sembrado
    expect(estadoEn(uno(['2026-11-30']), '2026-11-30', HOY)).toBe('hecho'); // pero se puede anotar
    expect(estadoEn(uno([], {}, { hasta: '2026-12-20' }), HOY, HOY)).toBeNull();
    expect(estadoEn(uno([], {}, { hasta: '2026-12-20' }), '2026-12-19', HOY)).toBe('falta');
  });
  it('unas veces por semana: se puede cualquier día, y solo falta si ya no hay días de sobra', () => {
    // La semana va del lunes 21 al domingo 27: con hoy, quedan tres días.
    expect(estadoEn(uno([], { veces: 2 }), HOY, HOY)).toBe('puede');
    expect(estadoEn(uno([], { veces: 3 }), HOY, HOY)).toBe('falta');
    expect(estadoEn(uno([21], { veces: 3 }), HOY, HOY)).toBe('puede');
    expect(estadoEn(uno([21, 22, 23], { veces: 3 }), HOY, HOY)).toBe('cumplida');
    expect(estadoEn(uno([21, 22, 25], { veces: 3 }), HOY, HOY)).toBe('hecho');
    // La semana en que se sembró no obliga.
    expect(estadoEn(uno([], { veces: 7, desde: '2026-12-23' }), HOY, HOY)).toBe('puede');
  });
  it('si se sembró o se quitó con la fecha del celular adelantada, hoy se ve como es', () => {
    const adelantado = uno([], { desde: '2027-02-01' });
    expect(estadoEn(adelantado, HOY, HOY)).toBe('falta');
    expect(estadoEn(adelantado, '2026-12-24', HOY)).toBeNull();
    expect(rachaDe(uno([25], { desde: '2027-02-01' }), HOY).van).toBe(1);
    expect(estadoEn(uno([], {}, { hasta: '2027-02-01' }), HOY, HOY)).toBeNull();
  });
  it('cuántas van de las que tocan', () => {
    const d = datos(uno([25], {}, { id: 'a' }), uno([], {}, { id: 'b' }), uno([], { dias: [0] }, { id: 'c' }), uno([], { veces: 1 }, { id: 'd' }), uno([], { pausa: true }, { id: 'e' }));
    const dia = delDia(d, HOY, HOY);
    expect([dia.hechos, dia.total]).toEqual([1, 2]);
    expect(dia.filas.map((x) => x.h.id)).toEqual(['a', 'b', 'd']);
    expect(dia.descansan.map((x) => x.h.id)).toEqual(['c', 'e']);
    expect(todoListo(dia)).toBe(false);
    expect(todoListo(delDia(datos(uno([25])), HOY, HOY))).toBe(true);
    expect(todoListo(delDia(datos(), HOY, HOY))).toBe(false);
  });
  it('un toque suma uno, y si ya estaba completo devuelve el último', () => {
    let d = datos(uno());
    d = tocar(d, 'h', HOY);
    expect(d.habitos[0].hechos).toEqual({ [HOY]: 1 });
    d = tocar(d, 'h', HOY);
    expect(d.habitos[0].hechos).toEqual({});
    d = datos(uno([], { meta: 3 }));
    const van = [1, 2, 3, 4].map(() => cuantoLleva((d = tocar(d, 'h', HOY)).habitos[0], HOY));
    expect(van).toEqual([1, 2, 3, 2]);
    expect(tocar(d, 'no-está', HOY)).toBe(d);
  });
});

describe('la racha', () => {
  const van = (h: Habito, hoy = HOY) => rachaDe(h, hoy).van;
  it('cuenta los días hechos, y hoy todavía no es un fallo', () => {
    expect(van(uno([22, 23, 24]))).toBe(3);
    expect(van(uno([22, 23, 24, 25]))).toBe(4);
    expect(van(uno())).toBe(0);
    expect(rachaDe(uno([22, 23, 24]), HOY)).toMatchObject({ en: 'dias', espera: false, perdono: '', mejor: 3 });
  });
  it('un día fallado se perdona; dos seguidos la devuelven a cero', () => {
    const conUno = rachaDe(uno([18, 19, 20, 22, 23, 24]), HOY);
    expect(conUno).toMatchObject({ van: 6, perdono: '2026-12-21', espera: false });
    expect(rachaDe(uno([18, 19, 20, 23, 24]), HOY)).toMatchObject({ van: 2, perdono: '', mejor: 3, mejorFue: '2026-12-20' });
    // Falló ayer: hoy la racha está esperando.
    expect(rachaDe(uno([21, 22, 23]), HOY)).toMatchObject({ van: 3, espera: true });
    expect(rachaDe(uno([20, 21, 22]), HOY)).toMatchObject({ van: 0, espera: false });
  });
  it('los días que no tocan no la dañan, ni las pausas', () => {
    const lunMieVie = { dias: [0, 2, 4] };
    expect(van(uno([14, 16, 18, 21, 23], lunMieVie))).toBe(5);
    expect(van(uno([14, 16, 23], lunMieVie))).toBe(1); // faltaron el viernes 18 y el lunes 21
    const pausado = uno([5, 6, 7, 22, 23, 24]);
    const p = pausado.planes[0];
    pausado.planes = [p, { ...p, desde: '2026-12-08', pausa: true }, { ...p, desde: '2026-12-22' }];
    expect(van(pausado)).toBe(6);
  });
  it('lo que se anota de antes de sembrarlo suma, y lo que falta no resta', () => {
    expect(van(uno([20, 22, 23, 24], { desde: '2026-12-23' }))).toBe(4);
  });
  it('si va por veces, se cuenta en semanas', () => {
    const tres = { veces: 3 };
    // Semanas: 30-6, 7-13, 14-20 y la de ahora, 21-27.
    const l = [1, 3, 5, 7, 9, 11, 14, 16, 18];
    expect(rachaDe(uno(l, { ...tres, desde: '2026-11-30' }), HOY)).toMatchObject({ van: 3, en: 'semanas', espera: false });
    expect(van(uno([...l, 21, 22, 23], tres))).toBe(4);
    // Una semana mala se perdona.
    expect(rachaDe(uno([1, 3, 5, 14, 16, 18], { ...tres, desde: '2026-11-30' }), HOY)).toMatchObject({ van: 2, perdono: '2026-12-13' });
    expect(rachaDe(uno([1, 3, 5, 7, 9, 11], { ...tres, desde: '2026-11-30' }), HOY)).toMatchObject({ van: 2, espera: true });
  });
  it('si se quitó, llega hasta ese día', () => expect(van(uno(del(1, 10), {}, { hasta: '2026-12-11' }))).toBe(10));
  it('con diez años de datos no se demora', () => {
    const hechos = Object.fromEntries(Array.from({ length: 3650 }, (_, i) => [sumarDias(HOY, -i), 1]));
    const l = Array.from({ length: 12 }, (_, i) => uno([], { desde: '2016-12-27' }, { id: `h${i}`, hechos }));
    const antes = performance.now();
    for (const h of l) expect(van(h)).toBe(3650);
    expect(repisa(datos(...l), HOY)).toHaveLength(120);
    expect(performance.now() - antes).toBeLessThan(1500);
  });
});

describe('los meses y la repisa', () => {
  it('cuánto se cumplió, contando solo lo que ya pasó', () => {
    // Hasta ayer son 24 días; hoy cuenta si ya se hizo.
    expect(delMes(uno(del(1, 12)), '2026-12', HOY)).toMatchObject({ hechos: 12, tocaban: 24, total: 31, en: 'dias' });
    expect(delMes(uno([...del(1, 12), 25]), '2026-12', HOY)).toMatchObject({ hechos: 13, tocaban: 25 });
    expect(crece(uno(del(1, 24)), '2026-12', HOY)).toBeCloseTo(24 / 31);
  });
  it('los que van por veces, por semanas que terminan en ese mes', () => {
    // Domingos de diciembre: 6, 13, 20 y 27. De la semana del 27 solo cuenta lo que se ha hecho.
    const h = uno([1, 2, 3, 4, 8, 14, 15, 21], { veces: 2, desde: '2026-11-01' });
    expect(delMes(h, '2026-12', HOY)).toMatchObject({ hechos: 2 + 1 + 2 + 1, tocaban: 2 + 2 + 2 + 1, total: 8, en: 'veces' });
  });
  it('un cambio no toca lo que ya pasó', () => {
    let d = datos(uno(del(1, 24)));
    d = cambiarHabito(d, 'h', suyo({ dias: [5] }), HOY);
    expect(d.habitos[0].planes).toHaveLength(2);
    expect(delMes(d.habitos[0], '2026-12', HOY)).toMatchObject({ hechos: 24, tocaban: 24, total: 25 });
    // Si el mismo día se arrepiente, queda como si nada.
    d = cambiarHabito(d, 'h', suyo(), HOY);
    expect(d.habitos[0].planes).toEqual(uno().planes);
    d = pausar(pausar(d, 'h', HOY, true), 'h', HOY, false);
    expect(d.habitos[0].planes).toEqual(uno().planes);
  });
  it('al subir la meta, lo de antes sigue cumplido', () => {
    const d = cambiarHabito(datos(uno([23, 24], { meta: 2 })), 'h', suyo({ meta: 5 }), HOY);
    expect(rachaDe(d.habitos[0], HOY).van).toBe(2);
    expect(estadoEn(marcar(d, 'h', HOY, 2).habitos[0], HOY, HOY)).toBe('falta');
  });
  it('en la repisa va una matera por mes, la última primero, y ninguna vacía', () => {
    const h = uno(['2026-09-10', '2026-11-03', '2026-11-04'], { desde: '2026-09-01' });
    expect(repisa(datos(h), HOY).map((m) => m.mes)).toEqual(['2026-11', '2026-09']);
    expect(repisa(datos(h), HOY)[0].parte).toBeCloseTo(2 / 30);
    expect(repisa(datos(), HOY)).toEqual([]);
  });
  it('lo que se quita sigue en los meses de antes', () => {
    const viejo = quitarHabito(datos(uno(['2026-11-03'], { desde: '2026-11-01' })), 'h', HOY);
    expect(viejo.habitos[0].hasta).toBe(HOY);
    expect(repisa(viejo, HOY)).toHaveLength(1);
    expect(materaDelMes(viejo, '2026-12', HOY).habitos).toHaveLength(0);
    expect(materaDe(viejo, HOY, HOY)).toHaveLength(0);
    expect(quitarHabito(datos(uno([3, 4])), 'h', HOY).habitos).toHaveLength(0);
  });
  it('la que más ha crecido va primero, y no cambia de puesto al marcar algo hoy', () => {
    const d = datos(uno(del(1, 10), {}, { id: 'a' }), uno(del(1, 20), {}, { id: 'b' }), uno([], { pausa: true }, { id: 'c' }));
    expect(materaDe(d, HOY, HOY).map((f) => [f.id, f.como])).toEqual([['b', 'capullo'], ['a', 'capullo'], ['c', 'verde']]);
    expect(materaDe(tocar(d, 'a', HOY), HOY, HOY).map((f) => [f.id, f.como])).toEqual([['b', 'capullo'], ['a', 'abierta'], ['c', 'verde']]);
    expect(laMasAlta(d, HOY)).toMatchObject({ h: { id: 'b' }, hechos: 20, tocaban: 24 });
    expect(laMasAlta(datos(uno()), HOY)).toBeNull();
    expect(materaPasada({ mes: '2026-12', habitos: d.habitos.slice(0, 2), parte: 1 }, '2027-01-02').map((f) => f.como)).toEqual(['abierta', 'capullo']);
  });
  it('tres materas seguidas nunca van iguales', () => {
    const l = Array.from({ length: 24 }, (_, i) => pinturaDe(`${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`).pintura);
    for (let i = 2; i < l.length; i++) expect(new Set([l[i], l[i - 1], l[i - 2]]).size).toBe(3);
  });
});

describe('lo que se marca solo', () => {
  const agua = (...l: [string, number][]) => ({ agua: l.map(([fecha, ml]) => ({ id: fecha, fecha, ml, de: 'alimentacion' as const })), ejercicio: null, movimientos: null });
  const deAgua = (vistos: Record<string, number> = {}) => uno([], { meta: 8, desde: '2026-12-20' }, { solo: 'agua', nombre: 'Tomar agua', vistos });
  it('cuenta los vasos de Alimentación desde el día en que se sembró', () => {
    const d = conLoVisto(datos(deAgua()), agua(['2026-12-10', 3000], ['2026-12-24', 2000], [HOY, 1250]), HOY);
    expect(d.habitos[0].vistos).toEqual({ '2026-12-24': 8, [HOY]: 5 });
    expect(notaDe(delDia(d, HOY, HOY).filas[0], HOY, true, 0)).toBe('5 de 8 vasos');
    expect(seMarcoSolo(d.habitos[0], '2026-12-24')).toBe(true);
    // Si no hay nada nuevo, son los mismos datos: no se guarda otra vez.
    expect(conLoVisto(d, agua(['2026-12-10', 3000], ['2026-12-24', 2000], [HOY, 1250]), HOY)).toBe(d);
  });
  it('si allá se corrige, aquí también; y si el módulo se quita, lo cumplido se queda', () => {
    const d = conLoVisto(datos(deAgua()), agua(['2026-12-24', 2000], [HOY, 1250]), HOY);
    expect(conLoVisto(d, agua(['2026-12-24', 2000]), HOY).habitos[0].vistos).toEqual({ '2026-12-24': 8 });
    expect(conLoVisto(d, { agua: null, ejercicio: null, movimientos: null }, HOY)).toBe(d);
    expect(conLoVisto(d, agua([HOY, 500]), HOY).habitos[0].vistos).toEqual({ '2026-12-24': 8, [HOY]: 2 });
  });
  it('lo que se suma a mano va encima, y no se descuenta lo de allá', () => {
    let d = conLoVisto(datos(deAgua()), agua([HOY, 1250]), HOY);
    d = tocar(d, 'h', HOY);
    expect(cuantoLleva(d.habitos[0], HOY)).toBe(6);
    expect(cuantoLleva(marcar(d, 'h', HOY, 0).habitos[0], HOY)).toBe(5);
  });
  it('anotar en Finanzas marca el día', () => {
    const movimientos = [{ id: 'm', fecha: HOY, tipo: 'gasto' as const, monto: 5000, categoria: 'Mercado', nota: '', cuenta: '', de: 'finanzas' as const }];
    const d = conLoVisto(datos(uno([], {}, { solo: 'gastos', nombre: 'Anotar mis gastos' })), { agua: null, ejercicio: null, movimientos }, HOY);
    expect(estadoEn(d.habitos[0], HOY, HOY)).toBe('hecho');
    expect(notaDe(delDia(d, HOY, HOY).filas[0], HOY, true, 0)).toBe('Se marcó solo, con Finanzas');
  });
  it('si ya no se marca solo, lo de antes se puede corregir a mano', () => {
    const d = datos({ ...deAgua({ '2026-12-24': 8 }), solo: '' });
    expect(cuantoLleva(tocar(d, 'h', '2026-12-24').habitos[0], '2026-12-24')).toBe(7);
  });
});

describe('cómo se dicen', () => {
  it('cada cuánto', () => {
    const di = (dias: number[], veces = 0) => cadaCuanto({ dias, veces });
    expect([di(TODOS), di([0, 1, 2, 3, 4]), di([5, 6]), di([0]), di([5]), di([0, 2, 4]), di([0, 1, 2, 3, 4, 5]), di([0, 1, 3, 4, 5, 6]), di([], 1), di([], 3)]).toEqual([
      'Todos los días', 'De lunes a viernes', 'Los fines de semana', 'Los lunes', 'Los sábados', 'Lunes, miércoles y viernes', 'De lunes a sábado', 'Todos los días menos el miércoles', 'Una vez por semana', '3 veces por semana',
    ]);
  });
  it('lo que va debajo del nombre', () => {
    const nota = (h: Habito, enSemana = 0) => notaDe(delDia(datos(h), HOY, HOY).filas[0], HOY, true, enSemana);
    expect(nota(uno(del(13, 24)))).toBe('Racha de 12 días');
    expect(nota(uno(del(10, 23)))).toBe('Racha de 14 días. Hoy no la sueltes.');
    expect(nota(uno([24]))).toBe('Todos los días');
    expect(nota(uno([22], { veces: 3 }), 1)).toBe('1 de 3 esta semana');
    expect(nota(uno([], { meta: 3 }))).toBe('0 de 3 veces');
  });
  it('unos cuantos nombres', () => {
    expect([algunos(['A']), algunos(['A', 'B', 'C']), algunos(['A', 'B', 'C', 'D'])]).toEqual(['A', 'A, B y C', 'A, B y 2 más']);
  });
  it('propone una flor que nadie tenga, de otro color', () => {
    const d = datos(uno([], {}, { id: '1', forma: 'corazon', color: 'rosado' }), uno([], {}, { id: '2', forma: 'cinco', color: 'turquesa' }));
    expect(floresLibres(d)[0]).toEqual({ forma: 'sol', color: 'dorado' });
    expect(floresLibres(d, d.habitos[0])[0]).toEqual({ forma: 'corazon', color: 'rosado' });
    // Con más hábitos que flores, siempre queda alguna para la suya.
    expect(floresLibres(datos(), { forma: 'sol', color: 'azul' })[0]).toEqual({ forma: 'sol', color: 'azul' });
  });
});

describe('el dibujo de cada hábito', () => {
  it.each([
    ['Echarme minoxidil', 'frasco'], ['Minoxidil en la barba', 'frasco'], ['Sérum de noche', 'frasco'], ['Tónico', 'frasco'], ['Echarme las gotas', 'frasco'],
    ['Crema de manos', 'tarro'], ['Crema hidratante', 'tarro'], ['Peinarme', 'peinilla'], ['Cepillarme el pelo', 'peinilla'], ['Afeitarme', 'afeitar'],
    ['Cepillarme los dientes', 'diente'], ['Ducharme', 'ducha'], ['Tomar agua', 'gota'], ['Hidratarme', 'gota'], ['Protector solar', 'sol'], ['Limpiar la casa', 'brillo'],
    ['Cepillar al perro', 'huella'], ['Algo que no conoce', 'flor'],
  ])('%s: %s', (nombre, dibujo) => {
    expect(cualIcono(nombre)).toBe(dibujo);
    expect(DIBUJOS.map(([d]) => d)).toContain(dibujo);
  });
  it('el que se escoge se guarda, sigue si cambia el nombre, y se puede volver al automático', () => {
    const d = cambiarHabito(datos(uno()), 'h', suyo({ nombre: 'Lo de la noche', icono: 'frasco' }), HOY);
    expect(leerHabitos(JSON.parse(JSON.stringify(d))).datos.habitos[0].icono).toBe('frasco');
    expect(leerHabitos({ habitos: [{ ...uno(), icono: 'dragón' }] }).datos.habitos[0]).not.toHaveProperty('icono');
    expect(nuevoHabito(suyo({ icono: 'frasco' }), HOY).icono).toBe('frasco');
    expect(cambiarHabito(d, 'h', suyo({ icono: undefined }), HOY).habitos[0].icono).toBeUndefined();
  });
  it('deshacer una marca no se lleva el dibujo, y deshacer el dibujo no se lleva la marca', () => {
    const antes = datos(uno([20]));
    const marcado = tocar(antes, 'h', HOY);
    expect(sinCambio(cambiarHabito(marcado, 'h', suyo({ icono: 'frasco' }), HOY), antes, marcado).habitos[0]).toMatchObject({ icono: 'frasco', hechos: antes.habitos[0].hechos });
    const conFrasco = cambiarHabito(antes, 'h', suyo({ icono: 'frasco' }), HOY);
    expect(sinCambio(tocar(conFrasco, 'h', HOY), antes, conFrasco)).toEqual(marcado);
  });
});

describe('deshacer, juntar y leer', () => {
  it('deshacer deja lo que se marcó entretanto', () => {
    const antes = datos(uno([20, 21]));
    const despues = cambiarHabito(antes, 'h', suyo({ nombre: 'Leer más' }), HOY);
    const ahora = tocar(despues, 'h', HOY);
    expect(sinCambio(ahora, antes, despues).habitos[0]).toMatchObject({ nombre: 'Leer', hechos: { '2026-12-20': 1, '2026-12-21': 1, [HOY]: 1 } });
    // Lo que se quitó vuelve con todo.
    const quitado = quitarHabito(antes, 'h', HOY);
    expect(sinCambio(quitado, antes, quitado)).toEqual(antes);
    // Una marca se devuelve sin tocar el cambio de nombre.
    const marcado = tocar(antes, 'h', HOY);
    expect(sinCambio(cambiarHabito(marcado, 'h', suyo({ nombre: 'Otro' }), HOY), antes, marcado).habitos[0]).toMatchObject({ nombre: 'Otro', hechos: antes.habitos[0].hechos });
  });
  it('juntar no duplica: suma los días que faltan', () => {
    const aqui = datos(uno([20, 21, 25]));
    const archivo = datos(uno([19, 20], { desde: '2026-11-15' }, { id: 'otro', nombre: 'leér' }), uno([1], {}, { id: 'x', nombre: 'Trotar' }));
    const j = juntar(aqui, archivo);
    expect(j.nuevos).toEqual({ habitos: 1, dias: 1, huecos: 0 });
    expect(j.datos.habitos.map((h) => h.nombre)).toEqual(['Leer', 'Trotar']);
    expect(Object.keys(j.datos.habitos[0].hechos)).toHaveLength(4);
    expect(j.datos.habitos[0].planes.map((p) => p.desde)).toEqual(['2026-11-15', '2026-12-01']);
    // Traerlo dos veces no agrega nada.
    const otra = juntar(j.datos, archivo);
    expect(otra.nuevos).toEqual({ habitos: 0, dias: 0, huecos: 0 });
    expect(otra.datos).toEqual(j.datos);
    expect(juntar(datos(), archivo).datos).toEqual(archivo);
  });
  it('lee lo que guardó, y lo dañado no tumba lo demás', () => {
    const d = ejemploHabitos(HOY);
    expect(leerHabitos(JSON.parse(JSON.stringify(d)))).toEqual({ datos: d, descartados: { habitos: 0, dias: 0, huecos: 0 } });
    const roto = {
      version: 1,
      habitos: [
        { nombre: 'Sin plan', hechos: { '2026-12-03': 1, ayer: 1, '2026-12-04': 'x' } },
        { nombre: '', planes: [{ desde: HOY }] },
        { nombre: 'Sin nada' },
        'nada',
        { id: 'a', nombre: 'Raro', rato: 'tarde', forma: 'tulipán', color: 'negro', solo: 'todo', hasta: 'mañana', planes: [{ desde: 'hoy' }, { desde: HOY, dias: [9, 1, 'x'], meta: 9999 }, { desde: '2026-12-01', veces: 12 }] },
      ],
    };
    const { datos: l, descartados } = leerHabitos(roto);
    expect(descartados).toEqual({ habitos: 3, dias: 2, huecos: 0 });
    expect(l.habitos.map((h) => h.nombre)).toEqual(['Sin plan', 'Raro']);
    expect(l.habitos[0].planes).toEqual([{ desde: '2026-12-03', dias: TODOS, veces: 0, meta: 1 }]);
    expect(l.habitos[1]).toMatchObject({ rato: 'dia', solo: '', hasta: '', planes: [{ desde: '2026-12-01', dias: TODOS, veces: 0, meta: 1 }, { desde: HOY, dias: [1], veces: 0, meta: 30 }] });
    for (const nada of [null, undefined, 7, 'x', [], {}]) expect(leerHabitos(nada).datos).toEqual(datos());
    expect(() => leerHabitos({ version: 3 })).toThrow(DatosMasNuevos);
  });
  it('sembrar y su ficha', () => {
    const h = nuevoHabito(suyo(), HOY);
    const d = sembrar(datos(), h);
    expect(d.habitos[0]).toMatchObject({ nombre: 'Leer', planes: [{ desde: HOY, dias: TODOS, veces: 0, meta: 1 }], hechos: {} });
    expect(ficha.vacio(datos())).toBe(true);
    expect(ficha.enUnaLinea(ejemploHabitos(HOY))).toMatch(/^\d+ hábitos y \d+ días marcados$/);
    expect(ficha.cuanto(d)).toBe('1 hábito');
    expect(ficha.alBorrar(d, '').dice).toBe('Se borra de este celular: 1 hábito.');
  });
});

describe('lo que se está dejando', () => {
  /** Desde el primero de diciembre, con esas caídas. */
  const hueco = (caidas: readonly number[] = [], x: Partial<Hueco> = {}): Hueco => ({ id: 'c', nombre: 'Café', desde: '2026-12-01', caidas: caidas.map((n) => `2026-12-${String(n).padStart(2, '0')}`), tapa: null, lugar: 0, dejado: '', ...x });
  const con = (...huecos: Hueco[]): DatosHabitos => ({ version: huecos.length ? 2 : 1, habitos: [uno(del(1, 24))], huecos });
  const dejando = (...nombres: string[]) => nombres.reduce((d, nombre) => dejar(d, nuevoHueco({ nombre, tapa: null }, HOY)), datos());

  it('cuenta los días sin caer desde la última vez, y un día sin anotar es un día sin caer', () => {
    expect([sinCaer(hueco(), HOY), sinCaer(hueco([5, 20]), HOY), sinCaer(hueco([25]), HOY)]).toEqual([24, 5, 0]);
    // El más largo cuenta también el de ahora.
    expect([elMasLargo(hueco([5, 20]), HOY), elMasLargo(hueco([5, 8]), HOY), elMasLargo(hueco(), HOY), elMasLargo(hueco([25]), HOY)]).toEqual([14, 17, 24, 23]);
    // Con la fecha del celular adelantada no sale nada raro.
    const futuro = hueco([], { desde: '2027-01-10' });
    expect([sinCaer(futuro, HOY), sellado(futuro, HOY), elMasLargo(futuro, HOY), enMes(futuro, '2026-12', HOY), losDelDia([futuro], HOY, HOY).length]).toEqual([0, 0, 0, null, 1]);
  });
  it('se sella con treinta días seguidos, y caer quita solo ese día', () => {
    const viejo = (caidas: readonly number[]) => hueco(caidas, { desde: '2026-10-01' });
    expect(sellado(viejo([]), HOY)).toBe(1);
    expect(sellado(viejo([25]), HOY)).toBeCloseTo(29 / 30);
    expect(sellado(viejo([3, 20]), HOY)).toBeCloseTo(28 / 30);
    // Las de hace más de treinta días ya no cuentan.
    expect(sellado({ ...viejo([]), caidas: ['2026-11-25'] }, HOY)).toBe(1);
    expect(sellado({ ...viejo([]), caidas: ['2026-11-26'] }, HOY)).toBeCloseTo(29 / 30);
    expect([sellado(hueco([], { desde: HOY }), HOY), sellado(hueco([25], { desde: HOY }), HOY)]).toEqual([0, 0]);
    expect(sellado(hueco([5]), HOY)).toBeCloseTo(23 / 30);
    expect(sellado(hueco([5, 6, 7], { dejado: '2026-12-20' }), HOY)).toBe(1);
  });
  it('la racha y las flores de lo bueno no cambian por caer', () => {
    const d = con(hueco());
    const cayo = caer(d, 'c', HOY, true);
    expect(cayo.habitos).toBe(d.habitos);
    expect(comparte.cumplidos!(cayo, HOY)).toEqual(comparte.cumplidos!(d, HOY));
    expect(delDia(cayo, HOY, HOY)).toEqual(delDia(d, HOY, HOY));
  });
  it('ningún otro módulo lo ve', () => {
    const d = con(hueco([20], { nombre: 'Secreto', tapa: { texto: 'Secreto' } }));
    for (const colgar of Object.values(comparte)) expect(JSON.stringify((colgar as (d: DatosHabitos, hoy: string) => unknown)(d, HOY))).not.toMatch(/Secreto|hueco|caida/i);
  });
  it('cada uno toma una grieta libre, y al volver a dejar algo no se le quita la suya a otro', () => {
    let d = dejando('A', 'B', 'C', 'D');
    expect(d.huecos.map((h) => h.lugar)).toEqual([0, 1, 2, 3]);
    d = yaLoDeje(d, d.huecos[1].id, HOY);
    d = dejar(d, nuevoHueco({ nombre: 'E', tapa: null }, HOY));
    expect(d.huecos.at(-1)!.lugar).toBe(1);
    d = quitarHueco(d, d.huecos[0].id);
    d = volverADejar(d, d.huecos[0].id);
    expect(activos(d.huecos).map((h) => [h.nombre, h.lugar])).toEqual([['B', 0], ['C', 2], ['D', 3], ['E', 1]]);
  });
  it('la matera de cada mes guarda sus grietas', () => {
    const [cafe, gaseosa] = [hueco([5, 20], { id: 'a', desde: '2026-11-21', caidas: ['2026-11-22', '2026-12-05', '2026-12-20'] }), hueco([], { id: 'b', lugar: 1, desde: '2026-10-01', caidas: ['2026-10-31'], dejado: '2026-11-30' })];
    expect(enMes(cafe, '2026-11', HOY)).toEqual({ cayo: 1, dias: 10 });
    expect(enMes(cafe, '2026-12', HOY)).toEqual({ cayo: 2, dias: 25 });
    expect([enMes(cafe, '2026-10', HOY), enMes(gaseosa, '2026-12', HOY)]).toEqual([null, null]);
    expect(grietasDelMes([cafe, gaseosa], '2026-10', HOY)).toEqual([{ id: 'b', lugar: 1, sello: 1 - 1 / 31 }]);
    expect(grietasDelMes([cafe, gaseosa], '2026-11', HOY)).toEqual([{ id: 'a', lugar: 0, sello: 0.9 }, { id: 'b', lugar: 1, sello: 1 }]);
    // La cicatriz de lo que ya se dejó sigue en las que vienen, pero no en las de antes de empezar.
    expect(grietasDelMes([gaseosa], '2026-12', HOY)).toEqual([{ id: 'b', lugar: 1, sello: 1 }]);
    expect(grietasDelMes([gaseosa], '2026-09', HOY)).toEqual([]);
    expect(grietasDe([cafe], '2026-12-20', HOY)[0].abierta).toBe(true);
    expect([seRego([cafe, gaseosa], '2026-12'), seRego([cafe, { ...cafe, id: 'z' }], '2026-12')]).toEqual([2, 2]);
  });
  it('en un día de antes sale lo que se estaba dejando ese día', () => {
    const l = [hueco([], { id: 'a' }), hueco([], { id: 'b', desde: '2026-12-10' }), hueco([], { id: 'c', dejado: '2026-12-12' })];
    const van = (f: string) => losDelDia(l, f, HOY).map((h) => h.id).join('');
    expect([van('2026-12-05'), van('2026-12-11'), van('2026-12-12'), van(HOY), van('2026-11-30')]).toEqual(['ac', 'abc', 'ab', 'ab', '']);
  });
  it('cómo se dice', () => {
    const dice = (h: Hueco) => notaDelHueco(h, HOY, HOY);
    expect([dice(hueco([], { desde: HOY })), dice(hueco([24])), dice(hueco([20])), dice(hueco([13, 25])), dice(hueco([24, 25])), dice(hueco([], { desde: '2026-11-01' }))]).toEqual([
      'Empiezas hoy', '1 día sin caer', '5 días sin caer', 'Caíste hoy. Llevabas 12 días', 'Caíste hoy. Mañana es otro día', '54 días sin caer. ¡Sellado!',
    ]);
    expect([notaDelHueco(hueco([20]), '2026-12-20', HOY), notaDelHueco(hueco([20]), '2026-12-21', HOY)]).toEqual(['Ese día caíste', 'Ese día no caíste']);
  });
  it.each([
    ['dejar de fumar', 'Fumar'], ['Quiero dejar el café', 'Café'], ['no comer dulces', 'Comer dulces'], ['menos celular de noche', 'Celular de noche'], ['dejar de comer tanta azúcar', 'Comer tanta azúcar'],
    ['evitar los domicilios.', 'Domicilios'], ['nada de gaseosa', 'Gaseosa'], ['voy a parar de trasnochar', 'Trasnochar'], ['sin tanto pan', 'Pan'], ['cero trago', 'Trago'],
  ])('«%s» es algo para dejar, y queda «%s»', (escrito, nombre) => expect([pareceDejar(escrito), nombreDelHueco(escrito)]).toEqual([true, nombre]));
  it('lo que se siembra no se confunde, y a medio escribir no hay nombre', () => {
    for (const t of ['Leer 20 minutos', 'Nadar', 'Meditar sin afán', 'Dejarme sorprender', 'Siesta', 'Noche de cine', '']) expect(pareceDejar(t), t).toBe(false);
    for (const t of ['', '  ', 'dejar', 'dejar de', 'dejar de ', 'quiero', 'Quiero dejar', 'no', 'menos ']) expect(nombreDelHueco(t), t).toBe('');
    for (const t of PARA_DEJAR) expect([nombreDelHueco(t), pareceDejar(t)]).toEqual([t, false]);
    expect(nombreDelHueco('comerme las uñas')).toBe('Comerme las uñas');
    expect(nombreDelHueco('x'.repeat(500))).toHaveLength(60);
  });
  it('deshacer, juntar y leer', () => {
    const d = con(hueco([5, 20]), hueco([], { id: 'g', nombre: 'Gaseosa', lugar: 1 }));
    // Deshacer una caída deja lo que se anotó entretanto, también en el mismo.
    const cayo = caer(d, 'c', HOY, true);
    expect(sinCambio(caer(marcar(cayo, 'h', HOY, 1), 'c', '2026-12-10', true), d, cayo)).toEqual(caer(marcar(d, 'h', HOY, 1), 'c', '2026-12-10', true));
    const [sin, dejado, otro] = [quitarHueco(d, 'c'), yaLoDeje(d, 'g', HOY), corregirHueco(d, 'c', { nombre: 'Tinto', tapa: { texto: 'Agua' } })];
    expect(sinCambio(sin, d, sin)).toEqual(d);
    expect(sinCambio(caer(dejado, 'c', HOY, true), d, dejado)).toEqual(caer(d, 'c', HOY, true));
    expect(sinCambio(caer(otro, 'c', HOY, true), d, otro)).toEqual(caer(d, 'c', HOY, true));
    // Caer dos veces el mismo día es caer una.
    expect(caer(cayo, 'c', HOY, true)).toEqual(cayo);
    const j = juntar(d, con(hueco([20, 22], { id: 'otro', nombre: 'cafe', desde: '2026-11-28' }), hueco([3], { id: 'n', nombre: 'Fumar' })));
    expect([j.nuevos, j.distintos]).toEqual([{ habitos: 0, dias: 1, huecos: 1 }, 1]);
    expect(j.datos.huecos.map((h) => [h.nombre, h.desde, h.caidas.map((f) => Number(f.slice(8))), h.lugar])).toEqual([['Café', '2026-11-28', [5, 20, 22], 0], ['Gaseosa', '2026-12-01', [], 1], ['Fumar', '2026-12-01', [3], 2]]);
    expect(juntar(j.datos, d).nuevos).toEqual({ habitos: 0, dias: 0, huecos: 0 });
    expect(juntar(datos(), d).datos).toEqual(d);
    // Aunque entre los dos celulares sean más de los que caben, no se pierde ninguno.
    expect(juntar(dejando('A', 'B', 'C', 'D'), dejando('E', 'F')).datos.huecos).toHaveLength(6);
    const ejemplo = ejemploHabitos(HOY, { huecos: ejemploHuecos(HOY) }) as DatosHabitos;
    expect(leerHabitos(JSON.parse(JSON.stringify(ejemplo)))).toEqual({ datos: ejemplo, descartados: { habitos: 0, dias: 0, huecos: 0 } });
    const malo = leerHabitos({ version: 2, huecos: [{ nombre: 'Café', desde: 'ayer', caidas: ['2026-12-05', '2026-12-05', 'x', '2026-12-02'], tapa: { texto: '' }, lugar: 9, dejado: 'sí' }, { nombre: '', desde: HOY }, { nombre: 'Sin fecha' }, 7] });
    expect(malo.descartados).toEqual({ habitos: 0, dias: 2, huecos: 3 });
    expect(malo.datos.huecos).toEqual([{ id: 'sin-id-Café', nombre: 'Café', desde: '2026-12-02', caidas: ['2026-12-02', '2026-12-05'], tapa: null, lugar: 0, dejado: '' }]);
    expect(() => leerHabitos({ version: 3 })).toThrow(DatosMasNuevos);
  });
  it('con algo por dejar, una app de antes no toca los datos. Sin nada, los abre como siempre', () => {
    const d = dejando('Café');
    expect([datos().version, d.version, quitarHueco(d, d.huecos[0].id).version, marcar(sembrar(d, uno()), 'h', HOY, 1).version]).toEqual([1, 2, 1, 2]);
    const { huecos: _, ...deAntes } = datos(uno([1, 2]));
    expect(leerHabitos(deAntes).datos).toEqual(datos(uno([1, 2])));
  });
  it('su ficha lo cuenta', () => {
    const d = dejando('Café');
    expect([ficha.vacio(d), ficha.cuanto(d), ficha.enUnaLinea(d)]).toEqual([false, '1 mal hábito por dejar', '1 mal hábito por dejar']);
    expect(ficha.alBorrar(con(hueco([5]), hueco([], { id: 'g' })), HOY).dice).toBe('Se borra de este celular: 1 hábito, 2 malos hábitos por dejar y 25 días marcados.');
  });
});
