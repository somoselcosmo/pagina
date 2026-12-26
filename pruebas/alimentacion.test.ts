import { describe, expect, it } from 'vitest';
import { alimentos as base } from '../alimentos/alimentos.json';
import { DatosMasNuevos } from '../src/base/cajon';
import { ALIMENTOS, CATEGORIAS, CREADOS_POR_TI } from '../src/modulos/alimentacion/avocado/datos/alimentos';
import { metaAgua } from '../src/modulos/alimentacion/avocado/lib/agua';
import { calcularMeta } from '../src/modulos/alimentacion/avocado/lib/calculos';
import { hoyISO } from '../src/modulos/alimentacion/avocado/lib/fechas';
import { crearRegistro, sumar } from '../src/modulos/alimentacion/avocado/lib/nutricion';
import { metaKcalDe, perfilDe, sinPeso, totales } from '../src/modulos/alimentacion/cuentas';
import { hayNuevo, juntar } from '../src/modulos/alimentacion/juntar';
import { estaVacio, leerAlimentacion, leerAvocado, tienePeso } from '../src/modulos/alimentacion/leer';
import { loQueHay } from '../src/modulos/alimentacion/paraTraer';
import type { Alimento, Comida, Cuerpo, DatosAlimentacion, Registro } from '../src/modulos/alimentacion/tipos';

const HOY = '2026-12-22';
const vacio = () => leerAlimentacion(undefined).datos;
const con = (cambios: Partial<DatosAlimentacion>): DatosAlimentacion => ({ ...vacio(), ...cambios });
/** Como sale del celular después de guardarlo. */
const guardar = (d: DatosAlimentacion) => leerAlimentacion(JSON.parse(JSON.stringify(d))).datos;
const reg = (id: string, fecha: string, comida: Comida, kcal: number, mas: Partial<Registro> = {}): Registro => ({
  id, fecha, comida, alimentoId: 'arepa', nombre: 'Arepa', porcion: 'arepa mediana', cantidad: 1, gramos: 100, kcal, proteinas: 10, carbohidratos: 20,
  grasas: 5, ...mas,
});
const cuerpo: Cuerpo = { sexo: 'hombre', nacimiento: '1998-01-01', alturaCm: 175, pesoKg: 80, actividad: 'moderado', objetivo: 'bajar', ritmo: 'despacio' };
const pan: Alimento = {
  id: 'propio-1', nombre: 'Pan de la esquina', categoria: 'Cereales y panes', kcal: 250, proteinas: 8, carbohidratos: 50, grasas: 2, propio: true,
  porciones: [{ nombre: 'pan', gramos: 60 }, { nombre: 'pan grande', gramos: 100 }],
};

describe('leer lo guardado', () => {
  it('sin nada guardado, arranca vacío y sin permiso', () => {
    for (const crudo of [undefined, null, 'x', 5, [], {}]) {
      const { datos } = leerAlimentacion(crudo);
      expect(estaVacio(datos)).toBe(true);
      expect(tienePeso(datos)).toBe(false);
      expect(datos).toMatchObject({ permiso: '', permisoPeso: '', cuerpo: null, metaKcal: null, metaAguaMl: null });
    }
  });
  it('deja por fuera lo dañado y dice cuánto fue', () => {
    const { datos, descartados } = leerAlimentacion({
      registros: [
        reg('1', HOY, 'cena', 100),
        reg('2', 'ayer', 'cena', 100),
        { ...reg('3', HOY, 'cena', 100), comida: 'onces' },
        { ...reg('4', HOY, 'cena', 100), kcal: 'muchas' },
        reg('5', HOY, 'cena', 100, { gramos: 0 }),
        reg('6', HOY, 'cena', 100, { nombre: '  ' }),
        null,
      ],
      propios: [pan, { ...pan, nombre: '' }, 'pan', { ...pan, id: 'b', porciones: [{ nombre: 'trozo' }, { gramos: 20 }] }],
      agua: { [HOY]: 500, mal: 500, '2026-12-21': -250, '2026-12-20': 'mucha' },
      pesos: { '2026-12-01': 78.46, ayer: 80, '2026-12-09': 5, '2026-12-10': '81' },
      suplementos: [{ id: 'c', nombre: ' Creatina ', cantidad: '5 g' }, { id: 'c', nombre: 'Otra' }, { id: 'v', nombre: 'Vitamina D' }, { nombre: 'Sin id' }],
      tomas: { [HOY]: ['c', 'c', '', 5], '2026-12-21': [], mal: ['c'] },
    });
    expect(datos.registros.map((r) => r.id)).toEqual(['1']);
    expect(datos.propios.map((a) => [a.nombre, a.porciones])).toEqual([
      ['Pan de la esquina', pan.porciones],
      ['Pan de la esquina', [{ nombre: 'porción', gramos: 20 }]],
    ]);
    expect(datos.agua).toEqual({ [HOY]: 500 });
    expect(datos.pesos).toEqual({ '2026-12-01': 78.5 });
    expect(datos.suplementos).toEqual([{ id: 'c', nombre: 'Creatina', cantidad: '5 g' }, { id: 'v', nombre: 'Vitamina D', cantidad: '' }]);
    expect(datos.tomas).toEqual({ [HOY]: ['c'] });
    expect(descartados).toEqual({ registros: 6, propios: 2, agua: 3, pesos: 3, suplementos: 2, recetas: 0 });
  });
  it('sin todos los datos del cuerpo no hay con qué calcular', () => {
    const leer = (c: unknown) => leerAlimentacion({ cuerpo: c }).datos.cuerpo;
    expect(leer(cuerpo)).toEqual(cuerpo);
    expect(leer({ ...cuerpo, ritmo: undefined })).toEqual(cuerpo);
    for (const malo of [{ sexo: 'x' }, { nacimiento: '' }, { alturaCm: 17 }, { pesoKg: 0 }, { actividad: '' }, { objetivo: null }]) {
      expect(leer({ ...cuerpo, ...malo })).toBeNull();
    }
  });
  it('no abre datos de una versión más nueva', () => {
    expect(() => leerAlimentacion({ version: 3 })).toThrow(DatosMasNuevos);
  });
  it('leer lo ya leído no cambia nada', () => {
    const lleno = con({
      permiso: '2026-12-22T10:00:00.000Z', permisoPeso: '2026-12-22T10:01:00.000Z', cuerpo, metaKcal: 2200, metaAguaMl: 2500,
      registros: [reg('1', HOY, 'snacks', 210.5, { porcion: 'g', cantidad: 45, gramos: 45 })], propios: [pan],
      agua: { [HOY]: 750 }, pesos: { [HOY]: 79.9 }, suplementos: [{ id: 'c', nombre: 'Creatina', cantidad: '' }], tomas: { [HOY]: ['c'] },
    });
    expect(guardar(lleno)).toEqual(lleno);
    expect(estaVacio(lleno)).toBe(false);
  });
});

describe('lo que se anotó con las versiones de antes', () => {
  it('cada categoría de la lista de antes queda en una de Avocado', () => {
    const deAntes = [...new Set(base.map((a) => a.categoria)), ''];
    expect(deAntes.length).toBeGreaterThan(15);
    const { propios } = leerAlimentacion({ propios: deAntes.map((categoria, i) => ({ ...pan, id: String(i), categoria })) }).datos;
    for (const a of propios) expect([...CATEGORIAS, CREADOS_POR_TI], a.categoria).toContain(a.categoria);
    expect(propios.at(-1)!.categoria).toBe(CREADOS_POR_TI);
  });
  it('un alimento propio sin porciones recibe una de 100 g: Avocado cuenta con que haya una', () => {
    expect(leerAlimentacion({ propios: [{ ...pan, porciones: [] }] }).datos.propios[0].porciones).toEqual([{ nombre: 'porción', gramos: 100 }]);
  });
});

describe('todo lo que se puede poner en Avocado cabe en el celular', () => {
  it('sus alimentos, con cualquiera de sus porciones, sin perder ni un decimal', () => {
    const registros = ALIMENTOS.flatMap((a) => [...a.porciones.map((p) => p.nombre), 'g'].map((p) => crearRegistro(a, HOY, 'cena', p, 1.25)));
    const d = guardar(con({ registros }));
    expect(d.registros).toEqual(registros);
    expect(sumar(d.registros)).toEqual(sumar(registros));
  });
  it('las puntas de las ruedas: altura, peso y metas', () => {
    for (const [alturaCm, pesoKg, metaKcal, metaAguaMl] of [[120, 30, 1000, 1000], [220, 250, 6000, 6000]]) {
      const lleno = con({ cuerpo: { ...cuerpo, alturaCm, pesoKg }, metaKcal, metaAguaMl, pesos: { [HOY]: pesoKg } });
      expect(guardar(lleno)).toEqual(lleno);
    }
  });
});

describe('traer una copia de Avocado', () => {
  const copia = {
    app: 'avocado', version: 4, fecha: '2026-12-20T10:00:00.000Z',
    perfil: { nombre: 'Persona', ...cuerpo, metaManualKcal: 2300, metaAguaMl: 3000 },
    registros: [reg('a', '2026-12-20', 'desayuno', 300), reg('b', '2026-12-20', 'snacks', 95.4)],
    alimentosPropios: [pan, { ...pan, id: 'x', categoria: CREADOS_POR_TI }],
    agua: { '2026-12-20': 1500 }, pesos: { '2026-12-19': 79.4 }, suplementos: [{ id: 'c', nombre: 'Creatina', cantidad: '5 g' }], tomas: { '2026-12-20': ['c'] },
  };
  it('trae todo, menos el nombre', () => {
    const { datos, descartados } = leerAvocado(copia);
    expect(datos).toEqual(con({
      cuerpo, metaKcal: 2300, metaAguaMl: 3000, registros: copia.registros as Registro[], agua: copia.agua, pesos: copia.pesos,
      suplementos: copia.suplementos, tomas: copia.tomas, propios: copia.alimentosPropios,
    }));
    expect(JSON.stringify(datos)).not.toContain('Persona');
    expect(Object.values(descartados).every((n) => n === 0)).toBe(true);
    expect(totales(datos)).toEqual({ registros: 2, kcal: 395.4, primera: '2026-12-20', ultima: '2026-12-20', propios: 2, agua: 1, pesos: 1, suplementos: 1, recetas: 0, menu: 0 });
  });
  it('las copias viejas se leen sin lo que no tenían', () => {
    expect(leerAvocado({ app: 'avocado', version: 1, perfil: { ...cuerpo, ritmo: undefined } }).datos).toEqual(con({ cuerpo }));
    expect(estaVacio(leerAvocado({ app: 'avocado', version: 2, perfil: null, registros: [], alimentosPropios: [] }).datos)).toBe(true);
  });
});

describe('la meta', () => {
  it('es la que calcula Avocado con los datos de la persona', () => {
    expect(metaKcalDe(con({ cuerpo }))).toBe(calcularMeta({ nombre: 'Ana', ...cuerpo }).kcal);
    expect(metaKcalDe(vacio())).toBeNull();
    expect(metaKcalDe(con({ metaKcal: 2000 }))).toBe(2000);
    expect(metaKcalDe(con({ cuerpo, metaKcal: 2500 }))).toBe(2500);
  });
  it('sigue al último peso anotado, y no a uno del futuro', () => {
    const d = con({ cuerpo, pesos: { '2020-01-01': 95, [hoyISO()]: 82, '2999-01-01': 60 } });
    expect(perfilDe(d, 'Ana')).toEqual({ nombre: 'Ana', ...cuerpo, pesoKg: 82 });
    expect(perfilDe(con({ cuerpo }))!.pesoKg).toBe(80);
    expect(perfilDe(con({ pesos: { [HOY]: 80 } }))).toBeNull();
  });
  it('quitar los datos del peso deja las metas con el mismo número', () => {
    const d = con({ permiso: 'x', permisoPeso: 'y', cuerpo, pesos: { [HOY]: 80 }, registros: [reg('1', HOY, 'cena', 100)] });
    const sin = sinPeso(d);
    expect(tienePeso(sin)).toBe(false);
    expect(sin).toMatchObject({ permiso: 'x', permisoPeso: '', metaKcal: metaKcalDe(d), metaAguaMl: metaAgua(perfilDe(d)!).ml });
    expect(sin.registros).toEqual(d.registros);
    expect(sinPeso(con({ permiso: 'x' }))).toEqual(con({ permiso: 'x' }));
  });
});

describe('juntar con un archivo', () => {
  const archivo = con({
    cuerpo, registros: [reg('1', HOY, 'cena', 100), reg('2', HOY, 'cena', 200)], propios: [pan], agua: { [HOY]: 500, '2026-12-21': 250 },
    pesos: { '2026-12-01': 81 }, suplementos: [{ id: 'z', nombre: 'creatina', cantidad: '5 g' }], tomas: { [HOY]: ['z', 'viejo'] },
  });
  it('en una app vacía entra todo', () => {
    const j = juntar(con({ permiso: 'x' }), archivo);
    expect(j.datos).toEqual({ ...archivo, permiso: 'x' });
    expect(j.nuevos).toEqual({ registros: 2, propios: 1, agua: 2, pesos: 1, suplementos: 1, tomas: 2, metas: 1, recetas: 0, menu: 0 });
    expect(j.distintos).toBe(0);
  });
  it('lo de aquí manda y no se duplica nada', () => {
    const aqui = con({
      metaKcal: 1900, registros: [reg('1', HOY, 'cena', 150)], agua: { [HOY]: 750 }, suplementos: [{ id: 'c', nombre: 'Creatina', cantidad: '' }],
      tomas: { [HOY]: ['c'] },
    });
    const j = juntar(aqui, archivo);
    expect(j.datos.registros.map((r) => [r.id, r.kcal])).toEqual([['1', 150], ['2', 200]]);
    expect(j.datos.agua).toEqual({ [HOY]: 750, '2026-12-21': 250 });
    expect(j.datos).toMatchObject({ metaKcal: 1900, cuerpo: null });
    // La creatina de las dos apps es la misma, aunque tenga otro id.
    expect(j.datos.suplementos).toEqual(aqui.suplementos);
    expect(j.datos.tomas).toEqual({ [HOY]: ['c', 'viejo'] });
    expect(j.distintos).toBe(3);
    const otraVez = juntar(j.datos, archivo);
    expect(hayNuevo(otraVez)).toBe(false);
    expect(otraVez.datos).toEqual(j.datos);
  });
  it('un peso más nuevo no cuenta como otra meta', () => {
    const aqui = juntar(vacio(), archivo).datos;
    const j = juntar(aqui, { ...archivo, cuerpo: { ...cuerpo, pesoKg: 79 }, pesos: { ...archivo.pesos, '2026-12-08': 79 } });
    expect(j.nuevos).toMatchObject({ pesos: 1, metas: 0 });
    expect(j.distintos).toBe(0);
  });
});

it('dice todo lo que se borra', () => {
  expect(loQueHay(vacio())).toEqual([]);
  const d = con({ registros: [reg('a', HOY, 'cena', 100)], propios: [pan], agua: { [HOY]: 250 }, pesos: { [HOY]: 70, '2026-12-20': 71 } });
  expect(loQueHay(d)).toEqual(['1 alimento anotado', '1 alimento creado por ti', '1 día de agua', '2 pesos']);
});
