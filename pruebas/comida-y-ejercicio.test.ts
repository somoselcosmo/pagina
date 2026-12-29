import { describe, expect, it } from 'vitest';
import { comparte } from '../src/modulos/alimentacion/comparte';
import { leerAlimentacion } from '../src/modulos/alimentacion/leer';
import { recibe } from '../src/modulos/alimentacion/recibe';
import type { DatosAlimentacion } from '../src/modulos/alimentacion/tipos';
import { loQueDijo, loQueHizo, otraMeta, type Nivel } from '../src/modulos/comidaYEjercicio';
import { comparte as deSalud } from '../src/modulos/salud/comparte';
import { leerSalud } from '../src/modulos/salud/leer';
import { ejemploSalud } from './ejemplo.mjs';

const HOY = '2026-12-26';
/** El del ejemplo de notas/28-salud.md: hombre, 30 años, 1,70 m, 70 kg, y quiere mantener su peso. */
const persona = (x: Partial<DatosAlimentacion> = {}, actividad = 'ligero'): DatosAlimentacion => ({
  ...leerAlimentacion({ version: 2, cuerpo: { sexo: 'hombre', nacimiento: `${new Date().getFullYear() - 30}-01-01`, alturaCm: 170, pesoKg: 70, actividad, objetivo: 'mantener', ritmo: 'despacio' } }).datos,
  ...x,
});
const niveles = (d: DatosAlimentacion) => comparte.metasDeComida!(d, HOY);
const semanas = (...dias: number[]) => dias.map((n, i) => ({ id: `s${i}`, semana: `s${i}`, dias: n }));

describe('las metas de comida según el ejercicio', () => {
  it('dan lo mismo que la nota', () => {
    expect(niveles(persona()).map((n) => [n.id, n.desde, n.hasta, n.es])).toEqual([['sedentario', 0, 0, false], ['ligero', 1, 2, true], ['moderado', 3, 5, false], ['activo', 6, 7, false]]);
    expect(niveles(persona()).filter((n) => /ligero|moderado/.test(n.id)).map((n) => n.kcal)).toEqual([2224, 2507]);
  });
  it('no hay si la meta se puso a mano, si cuenta el trabajo físico o si no hay datos', () => {
    for (const d of [persona({ metaKcal: 2000 }), persona({}, 'muy_activo'), persona({ cuerpo: null })]) expect(niveles(d)).toEqual([]);
  });
});

describe('cuándo se propone otra', () => {
  const con = (dias: number[], d = persona()) => otraMeta(niveles(d), semanas(...dias), HOY);
  it('la del ejemplo sube de 2.224 a 2.507', () => {
    const o = con([3, 4, 4, 5])!;
    expect([o.de.kcal, o.a.kcal, o.sube]).toEqual([2224, 2507, true]);
    expect(loQueHizo(o)).toBe('En las últimas cuatro semanas fueron 3, 4, 4 y 5.');
  });
  it('también baja, y no la propone si cuadra', () => {
    const baja = con([1, 2, 1, 1], persona({}, 'moderado'))!;
    expect([baja.a.id, baja.sube]).toEqual(['ligero', false]);
    expect(con([1, 2, 2, 1])).toBeUndefined();
  });
  it('una sola semana distinta no basta: tienen que ser tres', () => {
    expect(con([2, 2, 7, 3])).toBeUndefined(); // el promedio da 3,5, pero solo dos semanas pasaron de 2
    expect(con([2, 3, 4, 4])?.a.id).toBe('moderado');
  });
  it('si falta una semana, o no se sabe, no se propone nada', () => {
    expect(otraMeta(niveles(persona()), semanas(4, 4, 4), HOY)).toBeUndefined();
    expect(otraMeta(null, semanas(4, 4, 4, 4), HOY)).toBeUndefined();
    expect(otraMeta(niveles(persona()), null, HOY)).toBeUndefined();
  });
  it('si contestó que la dejaba, espera cuatro semanas', () => {
    expect(con([3, 4, 4, 5], persona({ nivelVisto: '2026-11-29' }))).toBeUndefined();
    expect(con([3, 4, 4, 5], persona({ nivelVisto: '2026-11-28' }))?.a.id).toBe('moderado');
  });
  it('si las dos dan la misma meta, por los mínimos de Avocado, no hay nada que cambiar', () => {
    const iguales = niveles(persona()).map((n) => ({ ...n, kcal: 1500 }));
    expect(otraMeta(iguales, semanas(4, 4, 4, 4), HOY)).toBeUndefined();
  });
  it('con lo de Salud del ejemplo, la propone', () => {
    const { datos } = leerSalud(ejemploSalud(HOY));
    expect(otraMeta(niveles(persona()), deSalud.movidos!(datos, HOY), HOY)?.dias).toEqual([2, 3, 4, 4]);
  });
  it('dice los días como los pregunta Alimentación', () => {
    expect(niveles(persona()).map((n: Nivel) => loQueDijo(n))).toEqual(['no hacías ejercicio', 'te movías 1 o 2 días por semana', 'te movías de 3 a 5 días por semana', 'te movías 6 o 7 días por semana']);
  });
});

describe('lo que se contesta queda en Alimentación', () => {
  const { anotar, quitar } = recibe.metaDeComida!;
  const x = (nivel: string) => ({ id: 'meta', nivel, fecha: HOY, plan: 0 });
  it('cambia solo con cuánto ejercicio cuenta, y se puede deshacer', () => {
    const antes = persona();
    const despues = anotar(antes, x('moderado'));
    expect(despues).toEqual({ ...antes, cuerpo: { ...antes.cuerpo!, actividad: 'moderado' }, nivelVisto: HOY });
    expect(quitar(despues, x('moderado'), antes, despues)).toEqual(antes);
    // Lo que se anotó mientras tanto se queda.
    expect(quitar({ ...despues, agua: { [HOY]: 500 } }, x('moderado'), antes, despues)).toEqual({ ...antes, agua: { [HOY]: 500 } });
  });
  it('dejarla igual solo guarda el día en que lo dijo', () => expect(anotar(persona(), x('ligero'))).toEqual(persona({ nivelVisto: HOY })));
  it('un nivel que no existe, o sin datos del cuerpo, no cambia nada', () => {
    const d = persona();
    expect(anotar(d, x('muy_activo'))).toBe(d);
    const sin = persona({ cuerpo: null });
    expect(anotar(sin, x('moderado'))).toBe(sin);
  });
  it('lo guardado se lee bien, y lo que no es un día se quita', () => {
    expect(leerAlimentacion({ ...persona(), nivelVisto: HOY }).datos.nivelVisto).toBe(HOY);
    for (const nivelVisto of ['ayer', 7, undefined]) expect(leerAlimentacion({ ...persona(), nivelVisto }).datos.nivelVisto).toBe('');
  });
});
