import { describe, expect, it } from 'vitest';
import type { Colgado } from '../src/modulos/cartelera';
import { juntar } from '../src/modulos/alimentacion/juntar';
import { leerAlimentacion } from '../src/modulos/alimentacion/leer';
import { alContestar, conActividad, preguntar } from '../src/modulos/alimentacion/plan';
import { recibe as deComida } from '../src/modulos/alimentacion/recibe';
import type { DatosAlimentacion } from '../src/modulos/alimentacion/tipos';
import { nuevoHabito, pausar, quitarHabito, sembrar } from '../src/modulos/habitos/cambios';
import { comparte } from '../src/modulos/habitos/comparte';
import { planActual } from '../src/modulos/habitos/cuentas';
import { planDeEjercicio, deEjercicio as recibe } from '../src/modulos/habitos/deEjercicio';
import { leerHabitos } from '../src/modulos/habitos/leer';
import type { DatosHabitos } from '../src/modulos/habitos/tipos';
import { diasDeEsta } from '../src/modulos/salud/cuentas';
import { leerSalud } from '../src/modulos/salud/leer';
import { recibe as deSalud } from '../src/modulos/salud/recibe';

const HOY = '2026-12-30';
const persona = (actividad: string, x: Partial<DatosAlimentacion> = {}): DatosAlimentacion => ({
  ...leerAlimentacion({ version: 2, cuerpo: { sexo: 'hombre', nacimiento: `${new Date().getFullYear() - 30}-01-01`, alturaCm: 170, pesoKg: 70, actividad, objetivo: 'mantener', ritmo: 'despacio' } }).datos,
  ...x,
});
const plan = (dias: number, habitos = 1) => (dias ? [{ id: 'plan', dias, habitos, de: 'habitos' }] : []) as Colgado<'planDeEjercicio'>;
const VACIO = leerHabitos({ version: 1 }).datos;
const con = (...l: [string, number[], number?][]): DatosHabitos =>
  l.reduce((d, [nombre, dias, veces = 0]) => sembrar(d, nuevoHabito({ nombre, rato: 'dia', forma: 'sol', color: 'amarillo', solo: 'ejercicio', dias, veces, meta: 1 } as never, '2026-12-01')), VACIO);

describe('cuántos días de ejercicio dicen los hábitos', () => {
  it('cuenta los días, no los hábitos', () => {
    expect(planDeEjercicio(con(['Hacer más ejercicio', [0, 1, 3, 4]]))).toEqual({ dias: 4, habitos: 1 });
    expect(planDeEjercicio(con(['Correr', [0, 2]], ['Ir al gimnasio', [2, 4]]))).toEqual({ dias: 3, habitos: 2 });
    expect(planDeEjercicio(con(['Correr', [0, 2, 4]], ['Nadar', [], 6]))).toEqual({ dias: 7, habitos: 2 });
  });
  it('dice qué días tocan, desde hoy: los hechos, los de «unas veces por semana» y los pausados no', () => {
    const tocan = (d: DatosHabitos) => comparte.tareas!(d, HOY).map((t) => t.fecha);
    // HOY es miércoles: martes, miércoles y viernes.
    const d = con(['Correr', [1, 2]], ['Ir al gimnasio', [2, 4]]);
    expect(tocan(d).slice(0, 5)).toEqual([HOY, '2027-01-01', '2027-01-05', '2027-01-06', '2027-01-08']);
    expect(comparte.tareas!(d, HOY)[0]).toMatchObject({ nombre: 'Hacer ejercicio', soloEseDia: true });
    // Hasta el fin del mes que sigue, aunque hoy sea el primero de uno largo.
    expect(comparte.tareas!(d, '2027-07-01').at(-1)!.fecha > '2027-08-26').toBe(true);
    const hecho = { ...d, habitos: d.habitos.map((h) => ({ ...h, hechos: { [HOY]: 1 } })) };
    expect(tocan(hecho)[0]).toBe('2027-01-01');
    expect([tocan(con(['Nadar', [], 3]))]).toEqual([[]]);
    const p = con(['Correr', [2]]);
    expect([tocan(pausar(p, p.habitos[0].id, HOY, true)), tocan(quitarHabito(p, p.habitos[0].id, HOY))]).toEqual([[], []]);
  });
  it('no cuentan los cortos, los de otra cosa, los pausados ni los quitados', () => {
    const otros = con(['Leer', [0, 1]]);
    expect(planDeEjercicio({ ...otros, habitos: otros.habitos.map((h) => ({ ...h, solo: '' as const })) }).dias).toBe(0);
    expect(planDeEjercicio(con(['Caminar 10 minutos', [0, 1]])).dias).toBe(0);
    const d = con(['Correr', [0, 2]]);
    expect(planDeEjercicio(pausar(d, d.habitos[0].id, HOY, true)).dias).toBe(0);
    expect(planDeEjercicio(quitarHabito(d, d.habitos[0].id, HOY)).dias).toBe(0);
  });
});

describe('cuándo pregunta Alimentación', () => {
  it('no, si cuadran, si no hay hábito o si la meta es a mano', () => {
    for (const [d, p] of [[persona('moderado'), plan(4)], [persona('activo'), plan(7)], [persona('activo'), plan(0)], [persona('activo'), null], [persona('activo', { metaKcal: 2000 }), plan(4)], [persona('activo', { cuerpo: null }), plan(4)]] as const)
      expect(preguntar(d, p)).toBeNull();
  });
  it('cuatro días en Hábitos y 6 o 7 en la comida: dice cuánto cambia, y hasta dónde subiría el hábito', () => {
    expect(preguntar(persona('activo'), plan(4))).toEqual({ que: 'dias', de: { actividad: 'activo', kcal: 2790 }, a: { actividad: 'moderado', kcal: 2507 }, dias: 4, pasarA: 6 });
    expect(preguntar(persona('ligero'), plan(4))).toMatchObject({ a: { actividad: 'moderado' }, pasarA: 2 });
    // Con varios hábitos no se sabe cuál cambiar, y «Ninguno» no es un plan de cero días.
    expect(preguntar(persona('activo'), plan(4, 2))).toMatchObject({ pasarA: null });
    expect(preguntar(persona('sedentario'), plan(4))).toMatchObject({ pasarA: null });
  });
  it('con trabajo físico primero confirma el trabajo, y si no es así, pregunta por los días', () => {
    const d = persona('muy_activo');
    expect(preguntar(d, plan(4))).toMatchObject({ que: 'trabajo', a: { actividad: 'activo' } });
    expect(preguntar({ ...d, planVisto: 'muy_activo' }, plan(4))).toBeNull();
    expect(preguntar(conActividad(d, 'activo', HOY), plan(4))).toMatchObject({ que: 'dias', dias: 4 });
  });
  it('si contestó que quedan así, solo vuelve si cambia uno de los dos', () => {
    const d = persona('activo', { planVisto: 'activo 4' });
    expect(preguntar(d, plan(4))).toBeNull();
    expect(preguntar(d, plan(3))).not.toBeNull();
    expect(preguntar(conActividad(d, 'ligero', HOY), plan(4))).not.toBeNull();
  });
  it('si en Salud contestó por lo que de verdad hace, no se le pregunta por ese plan', () => {
    const d = deComida.metaDeComida!.anotar(persona('moderado'), { id: 'm', nivel: 'ligero', fecha: HOY, plan: 4 });
    expect([d.cuerpo!.actividad, preguntar(d, plan(4))]).toEqual(['ligero', null]);
  });
});

describe('sembrar el hábito desde Alimentación', () => {
  const { anotar, quitar } = recibe.planDeEjercicio!;
  const x = (dias: number) => ({ id: 'plan', dias, fecha: HOY });
  it('falta sembrarlo si dijo que va a hacer, y no si dijo que ninguno o no cambió', () => {
    const d = persona('ligero');
    expect(alContestar({ ...d, cuerpo: null }, d.cuerpo, HOY)).toEqual({ nivelVisto: HOY, planVisto: '', porSembrar: true });
    expect(alContestar(d, { ...d.cuerpo!, actividad: 'sedentario' }, HOY).porSembrar).toBe(false);
    expect(alContestar(d, { ...d.cuerpo!, pesoKg: 80 }, HOY)).toEqual({});
  });
  it('siembra uno, y se deshace', () => {
    for (const [n, dias, veces] of [[4, [], 4], [7, [0, 1, 2, 3, 4, 5, 6], 0]] as const) {
      const d = anotar(VACIO, x(n));
      expect(d.habitos).toMatchObject([{ nombre: 'Hacer ejercicio', solo: 'ejercicio', planes: [{ dias, veces, meta: 1 }] }]);
      expect(planDeEjercicio(d).dias).toBe(n);
      expect(leerHabitos(d).datos).toEqual(d);
      expect(quitar(d, x(n), VACIO, d).habitos).toEqual([]);
    }
  });
  it('si ya hay, cambia ese y respeta los días escogidos', () => {
    const d = con(['Hacer más ejercicio', [0, 1, 3, 4]]);
    const seis = anotar(d, x(6));
    expect(planActual(seis.habitos[0])).toMatchObject({ dias: [0, 1, 2, 3, 4, 5], veces: 0 });
    expect(planActual(anotar(d, x(2)).habitos[0]).dias).toEqual([0, 1]);
    expect(seis.habitos).toHaveLength(1);
    expect(quitar(seis, x(6), d, seis)).toEqual(d);
  });
  it('uno en pausa sigue, en vez de sembrar otro', () => {
    const d = con(['Correr', [0, 2]]);
    const sigue = anotar(pausar(d, d.habitos[0].id, HOY, true), x(4));
    expect([sigue.habitos.length, planDeEjercicio(sigue).dias]).toEqual([1, 4]);
  });
});

it('lo que falta sembrar y lo que contestó se guardan y van en la copia', () => {
  const d = persona('moderado', { porSembrar: true, planVisto: 'moderado 7' });
  expect(leerAlimentacion(JSON.parse(JSON.stringify(d))).datos).toEqual(d);
  expect(juntar(leerAlimentacion({}).datos, d).datos).toMatchObject({ porSembrar: true, planVisto: 'moderado 7' });
  expect(leerAlimentacion({ porSembrar: 'sí' }).datos).toMatchObject({ porSembrar: false, planVisto: '' });
});

it('en Salud, el que marcó un hábito recibe sus minutos después, y se cuentan los días de la semana', () => {
  const { anotar } = deSalud.ejercicio!;
  const x = { id: 'h 2026-12-30', fecha: HOY, que: 'otro' as const, min: 0, hecho: true };
  const d = anotar(leerSalud({ version: 1 }).datos, x);
  expect(anotar(d, { ...x, min: 45 }).movs).toEqual([{ ...d.movs[0], min: 45 }]);
  expect(anotar(d, x)).toBe(d);
  // Si ya se corrigió en Salud, manda lo de allá.
  const suyo = { ...d, movs: [{ id: x.id, fecha: HOY, que: 'correr' as const, min: 10, como: 'medio' as const }] };
  expect(anotar(suyo, { ...x, min: 45 })).toBe(suyo);
  expect([diasDeEsta(d.movs, HOY), diasDeEsta(suyo.movs, HOY), diasDeEsta(d.movs, '2027-01-04')]).toEqual([1, 0, 0]);
});
