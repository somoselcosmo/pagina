import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { leerDecimal, paraCampo, soloDecimal } from '../src/base/formato';
import { ALIMENTOS, buscar, buscarId, CATEGORIAS, deRegistro, porCategoria, recientes } from '../src/modulos/alimentacion/base';
import {
  anotar, copiarA, marcarToma, nuevoRegistro, ponerAgua, ponerCuerpo, ponerMetaAMano, ponerPeso, ponerPropio, ponerRegistro, ponerSuplemento,
  quitarPeso, quitarPropio, quitarRegistros, quitarSuplemento, sinPeso, sumarAgua,
} from '../src/modulos/alimentacion/cambios';
import {
  alimentoDe, aguaDe, baldosasPuestas, calcular, comidaSugerida, diferenciaPeso, edad, enVasos, escalaPeso, kilosAlMes, listaPesos, loQueQueda, metaAgua, metaDe,
  pesoDe, pesosRecientes, racha, repartir, resumenDia, sumar, totales, ultimosDias,
} from '../src/modulos/alimentacion/cuentas';
import { csvDiario, csvPesos } from '../src/modulos/alimentacion/excel';
import { hayNuevo, juntar } from '../src/modulos/alimentacion/juntar';
import { estaVacio, leerAlimentacion, leerAvocado, tienePeso } from '../src/modulos/alimentacion/leer';
import { loQueHay } from '../src/modulos/alimentacion/paraTraer';
import { cantidadConPeso, cantidadDe, enPlural, fraccion, gramos } from '../src/modulos/alimentacion/porciones';
import type { Alimento, Comida, Cuerpo, DatosAlimentacion, Registro } from '../src/modulos/alimentacion/tipos';

const HOY = '2026-12-22';
/** El espacio de «80 g» es de los que no se parten; aquí se compara como uno normal. */
const plano = (t: string) => t.replace(/\s/g, ' ');
const vacio = () => leerAlimentacion(undefined).datos;
const con = (cambios: Partial<DatosAlimentacion>): DatosAlimentacion => ({ ...vacio(), ...cambios });
const reg = (id: string, fecha: string, comida: Comida, kcal: number, mas: Partial<Registro> = {}): Registro => ({
  id, fecha, comida, alimentoId: 'arepa', nombre: 'Arepa', porcion: 'arepa mediana', cantidad: 1, gramos: 100, kcal, proteinas: 10, carbohidratos: 20,
  grasas: 5, ...mas,
});
const cuerpo: Cuerpo = { sexo: 'hombre', nacimiento: '1998-01-01', alturaCm: 175, pesoKg: 80, actividad: 'moderado', objetivo: 'bajar', ritmo: 'despacio' };
const pan: Alimento = {
  id: 'propio-1', nombre: 'Pan de la esquina', categoria: '', kcal: 250, proteinas: 8, carbohidratos: 50, grasas: 2, propio: true,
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
    expect(descartados).toEqual({ registros: 6, propios: 2, agua: 3, pesos: 3, suplementos: 2 });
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
    expect(() => leerAlimentacion({ version: 2 })).toThrow(DatosMasNuevos);
  });
  it('leer lo ya leído no cambia nada', () => {
    const lleno = con({
      permiso: '2026-12-22T10:00:00.000Z', permisoPeso: '2026-12-22T10:01:00.000Z', cuerpo, metaKcal: 2200, metaAguaMl: 2500,
      registros: [reg('1', HOY, 'snacks', 210.5, { porcion: 'g', cantidad: 45, gramos: 45 })], propios: [{ ...pan, categoria: 'Mecato' }],
      agua: { [HOY]: 750 }, pesos: { [HOY]: 79.9 }, suplementos: [{ id: 'c', nombre: 'Creatina', cantidad: '' }], tomas: { [HOY]: ['c'] },
    });
    expect(leerAlimentacion(JSON.parse(JSON.stringify(lleno))).datos).toEqual(lleno);
    expect(estaVacio(lleno)).toBe(false);
  });
});

describe('traer una copia de Avocado', () => {
  const copia = {
    app: 'avocado', version: 4, fecha: '2026-12-20T10:00:00.000Z',
    perfil: { nombre: 'Persona', ...cuerpo, metaManualKcal: 2300, metaAguaMl: 3000 },
    registros: [reg('a', '2026-12-20', 'desayuno', 300), reg('b', '2026-12-20', 'snacks', 95.4)],
    alimentosPropios: [
      { ...pan, categoria: 'Cereales y panes' }, { ...pan, id: 'x', categoria: 'Creados por ti' }, { ...pan, id: 'y', categoria: 'De otra versión' },
    ],
    agua: { '2026-12-20': 1500 }, pesos: { '2026-12-19': 79.4 }, suplementos: [{ id: 'c', nombre: 'Creatina', cantidad: '5 g' }], tomas: { '2026-12-20': ['c'] },
  };
  it('trae todo, menos el nombre', () => {
    const { datos, descartados } = leerAvocado(copia);
    expect(datos).toEqual(con({
      cuerpo, metaKcal: 2300, metaAguaMl: 3000, registros: copia.registros as Registro[], agua: copia.agua, pesos: copia.pesos,
      suplementos: copia.suplementos, tomas: copia.tomas,
      propios: [{ ...pan, categoria: 'Arroz, pan y cereales' }, { ...pan, id: 'x' }, { ...pan, id: 'y' }],
    }));
    expect(JSON.stringify(datos)).not.toContain('Persona');
    expect(Object.values(descartados).every((n) => n === 0)).toBe(true);
    expect(totales(datos)).toEqual({ registros: 2, kcal: 395.4, primera: '2026-12-20', ultima: '2026-12-20', propios: 3, agua: 1, pesos: 1, suplementos: 1 });
  });
  it('las categorías de los alimentos propios existen en la base', () => {
    const viejas = ['Cereales y panes', 'Tubérculos y plátano', 'Granos', 'Carnes, huevos y pescado', 'Lácteos', 'Verduras', 'Frutas', 'Bebidas',
      'Grasas, salsas y dulces', 'Platos típicos', 'Suplementos', 'Maní y frutos secos', 'Comida rápida', 'Mecato y paquetes'];
    const { datos } = leerAvocado({ alimentosPropios: viejas.map((categoria, i) => ({ ...pan, id: String(i), categoria })) });
    for (const a of datos.propios) expect(CATEGORIAS).toContain(a.categoria);
  });
  it('las copias viejas se leen sin lo que no tenían', () => {
    expect(leerAvocado({ app: 'avocado', version: 1, perfil: { ...cuerpo, ritmo: undefined } }).datos).toEqual(con({ cuerpo }));
    expect(estaVacio(leerAvocado({ app: 'avocado', version: 2, perfil: null, registros: [], alimentosPropios: [] }).datos)).toBe(true);
  });
});

describe('metas', () => {
  // Los mismos ejemplos con los que se prueba Avocado.
  const kcal = (cambios: Partial<Cuerpo>, kg = 80) => calcular({ ...cuerpo, ...cambios }, kg, '2026-12-21')!;
  it('la fórmula da lo mismo que en Avocado', () => {
    expect(edad('1998-12-21', '2026-12-21')).toBe(28);
    expect(edad('1998-12-22', '2026-12-21')).toBe(27);
    expect(kcal({}).kcal).toBe(2181);
    expect(repartir(2181, 80)).toEqual({ proteinas: 144, grasas: 61, carbohidratos: 265 });
    const { gasto } = kcal({ objetivo: 'mantener' });
    expect(kcal({ objetivo: 'mantener', ritmo: 'rapido' }).kcal).toBe(gasto);
    expect(kcal({ objetivo: 'subir' }).kcal).toBe(Math.round(gasto * 1.1));
    expect(kcal({ objetivo: 'subir', ritmo: 'rapido' }).kcal).toBe(Math.round(gasto * 1.2));
    expect([270, 540, 400, 100].map(kilosAlMes)).toEqual([1, 2, 1.5, 0.5]);
  });
  it('nunca baja del mínimo, y lo dice', () => {
    expect(kcal({ sexo: 'mujer', alturaCm: 150, actividad: 'sedentario' }, 45)).toMatchObject({ kcal: 1200, minimo: true });
    expect(kcal({})).toMatchObject({ minimo: false });
  });
  it('no calcula nada a un menor de edad', () => {
    expect(calcular({ ...cuerpo, nacimiento: '2008-12-23' }, 60, HOY)).toBeNull();
    expect(calcular({ ...cuerpo, nacimiento: '2008-12-22' }, 60, HOY)).not.toBeNull();
    expect(metaDe(con({ cuerpo: { ...cuerpo, nacimiento: '2010-01-01' } }), HOY)).toBeNull();
  });
  it('sin dar el peso, la meta a mano se reparte por porcentajes', () => {
    expect(metaDe(vacio(), HOY)).toBeNull();
    expect(metaDe(con({ metaKcal: 2000 }), HOY)).toEqual({ kcal: 2000, proteinas: 100, carbohidratos: 275, grasas: 56, aMano: true });
  });
  it('la meta a mano manda sobre la calculada', () => {
    expect(metaDe(con({ cuerpo }), '2026-12-21')).toMatchObject({ kcal: 2181, aMano: false });
    expect(metaDe(ponerMetaAMano(con({ cuerpo }), 2500), HOY)).toMatchObject({ kcal: 2500, proteinas: 144, aMano: true });
  });
  it('sigue al último peso anotado, no a los de antes ni a los del futuro', () => {
    let d = ponerCuerpo(con({ metaKcal: 2500 }), cuerpo, HOY);
    expect(d.pesos).toEqual({ [HOY]: 80 });
    expect(d.metaKcal).toBeNull();
    const antes = metaDe(d, HOY)!.kcal;
    d = ponerPeso(d, '2026-12-01', 95);
    expect(metaDe(d, HOY)!.kcal).toBe(antes);
    d = ponerPeso(d, '2027-01-30', 95);
    expect(metaDe(d, HOY)!.kcal).toBe(antes);
    d = ponerPeso(d, HOY, 82.04);
    expect(pesoDe(d, HOY)).toBe(82);
    expect(metaDe(d, HOY)!.kcal).toBeGreaterThan(antes);
  });
  it('cambiar solo el ejercicio no anota otro peso', () => {
    const d = con({ pesos: { '2026-12-01': 80 } });
    expect(ponerCuerpo(d, { ...cuerpo, actividad: 'activo' }, HOY).pesos).toEqual(d.pesos);
    expect(ponerCuerpo(d, { ...cuerpo, pesoKg: 81 }, HOY).pesos).toEqual({ ...d.pesos, [HOY]: 81 });
  });
  it('borrar el único peso no cambia la meta', () => {
    const d = ponerPeso(con({ cuerpo }), HOY, 90);
    const sin = quitarPeso(d, HOY);
    expect(sin.pesos).toEqual({});
    expect(metaDe(sin, HOY)).toEqual(metaDe(d, HOY));
    expect(metaDe(ponerPeso(sin, HOY, 90), HOY)).toEqual(metaDe(d, HOY));
  });
  it('quitar los datos del peso deja las metas con el mismo número', () => {
    const d = con({ permiso: 'x', permisoPeso: 'y', cuerpo, pesos: { [HOY]: 80 }, registros: [reg('1', HOY, 'cena', 100)] });
    const sin = sinPeso(d, HOY);
    expect(tienePeso(sin)).toBe(false);
    expect(sin).toMatchObject({ permiso: 'x', permisoPeso: '', metaKcal: metaDe(d, HOY)!.kcal, metaAguaMl: metaAgua(d, HOY) });
    expect(sin.registros).toEqual(d.registros);
    expect(sinPeso(con({ permiso: 'x' }), HOY)).toEqual(con({ permiso: 'x' }));
  });
  it('agua: 35 ml por kilo, entre 6 y 16 vasos; sin peso, 8', () => {
    expect([80, 30, 200, null].map(aguaDe)).toEqual([2750, 1500, 4000, 2000]);
    expect(metaAgua(con({ metaAguaMl: 3000, pesos: { [HOY]: 80 } }), HOY)).toBe(3000);
    expect(metaAgua(con({ pesos: { [HOY]: 80 } }), HOY)).toBe(2750);
  });
});

describe('el diario', () => {
  const d = con({
    registros: [
      reg('1', '2026-12-20', 'almuerzo', 700), reg('2', HOY, 'desayuno', 300), reg('3', HOY, 'cena', 500), reg('4', HOY, 'desayuno', 100),
      reg('5', '2026-12-21', 'snacks', 150),
    ],
  });
  it('suma el día y cada comida, en el orden en que se anotó', () => {
    const r = resumenDia(d, HOY);
    expect(r.total).toEqual({ kcal: 900, proteinas: 30, carbohidratos: 60, grasas: 15 });
    expect(r.comidas.map((c) => [c.comida, c.registros.map((x) => x.id), c.total.kcal])).toEqual([
      ['desayuno', ['2', '4'], 400], ['almuerzo', [], 0], ['cena', ['3'], 500], ['snacks', [], 0],
    ]);
    expect(resumenDia(d, '2026-12-19')).toMatchObject({ anotado: false, total: { kcal: 0 } });
  });
  it('una porción aporta lo que pesa', () => {
    const r = nuevoRegistro(pan, HOY, 'cena', 'pan', 1.5, 'id');
    expect(r).toEqual({
      id: 'id', fecha: HOY, comida: 'cena', alimentoId: 'propio-1', nombre: 'Pan de la esquina', porcion: 'pan', cantidad: 1.5, gramos: 90,
      kcal: 225, proteinas: 7.2, carbohidratos: 45, grasas: 1.8,
    });
    expect(nuevoRegistro(pan, HOY, 'cena', 'g', 40)).toMatchObject({ porcion: 'g', gramos: 40, kcal: 100 });
  });
  it('un registro viejo se puede volver a armar como alimento', () => {
    const r = nuevoRegistro(pan, HOY, 'cena', 'pan grande', 0.5, 'id');
    const a = alimentoDe(r);
    expect(a).toMatchObject({ id: 'propio-1', porciones: [{ nombre: 'pan grande', gramos: 100 }] });
    expect(a.kcal).toBeCloseTo(250);
    expect(nuevoRegistro(a, HOY, 'cena', 'pan grande', 0.5, 'id').kcal).toBeCloseTo(r.kcal);
    expect(alimentoDe(reg('x', HOY, 'cena', 50, { porcion: 'g', cantidad: 25, gramos: 25 })).porciones).toEqual([]);
  });
  it('anotar, cambiar, quitar y deshacer', () => {
    const nuevo = reg('9', HOY, 'cena', 50);
    expect(quitarRegistros(anotar(d, [nuevo]), ['9'])).toEqual(d);
    const sin = quitarRegistros(d, ['2']);
    expect(sin.registros.map((r) => r.id)).toEqual(['1', '3', '4', '5']);
    expect(ponerRegistro(sin, d.registros[1], 1)).toEqual(d);
    expect(ponerRegistro(d, { ...d.registros[1], comida: 'cena' }).registros[1].comida).toBe('cena');
  });
  it('copiar del día anterior crea registros nuevos', () => {
    const copias = copiarA(d.registros.filter((r) => r.fecha === '2026-12-21'), HOY);
    expect(copias).toHaveLength(1);
    expect(copias[0]).toEqual({ ...d.registros[4], id: copias[0].id, fecha: HOY });
    expect(copias[0].id).not.toBe('5');
  });
  it('los últimos 7 días: el promedio solo cuenta los días anotados', () => {
    const u = ultimosDias(d, HOY);
    expect(u.dias.map((x) => x.fecha)).toEqual(['16', '17', '18', '19', '20', '21', '22'].map((n) => `2026-12-${n}`));
    expect(u.anotados).toBe(3);
    expect(u.promedio!.kcal).toBeCloseTo((700 + 900 + 150) / 3);
    expect(ultimosDias(vacio(), HOY)).toMatchObject({ anotados: 0, promedio: null });
  });
  it('la racha no se rompe porque hoy todavía no hayas anotado', () => {
    const dias = new Set(['2026-12-21', '2026-12-20', '2026-12-18']);
    const tiene = (f: string) => dias.has(f);
    expect(racha(tiene, HOY)).toBe(2);
    expect(racha(tiene, '2026-12-21')).toBe(2);
    expect(racha(tiene, '2026-12-23')).toBe(0);
    expect(racha(() => false, HOY)).toBe(0);
  });
});

describe('lo que se propone y cómo se muestra', () => {
  it('la comida de hoy sale de la hora', () => {
    const a = (hora: number) => comidaSugerida(vacio(), HOY, HOY, hora);
    expect([0, 3, 4, 10, 11, 15, 16, 17, 18, 23].map(a)).toEqual([
      'snacks', 'snacks', 'desayuno', 'desayuno', 'almuerzo', 'almuerzo', 'snacks', 'snacks', 'cena', 'cena',
    ]);
  });
  it('otro día, la primera comida que esté vacía', () => {
    const ayer = '2026-12-21';
    expect(comidaSugerida(vacio(), ayer, HOY, 20)).toBe('desayuno');
    const d = con({ registros: [reg('1', ayer, 'desayuno', 1), reg('2', ayer, 'cena', 1), reg('3', HOY, 'almuerzo', 1)] });
    expect(comidaSugerida(d, ayer, HOY, 7)).toBe('almuerzo');
    const lleno = con({ registros: (['desayuno', 'almuerzo', 'cena', 'snacks'] as const).map((c) => reg(c, ayer, c, 1)) });
    expect(comidaSugerida(lleno, ayer, HOY, 7)).toBe('snacks');
  });
  it('las baldosas van enteras y la fila se completa al llegar a la meta, no antes', () => {
    expect([0, 1, 125, 250, 1999, 2000, 5000].map((k) => baldosasPuestas(k, 2000))).toEqual([0, 1, 1, 2, 15, 16, 16]);
    expect(baldosasPuestas(0, null)).toBe(16);
  });
  it('lo que falta para la meta, el agua y el peso se dicen con palabras', () => {
    expect(loQueQueda(1143, 1829)).toBe('Te quedan 686 kcal');
    expect(loQueQueda(1143, 1829, true)).toBe('Quedaron 686 kcal');
    expect(loQueQueda(2000, 2000)).toBe('Justo en la meta');
    expect(loQueQueda(3150, 2000)).toBe('1.150 kcal por encima de la meta');
    expect(enVasos(con({ agua: { [HOY]: 625 } }), HOY, HOY)).toBe('2,5 de 8 vasos');
    expect(enVasos(con({ metaAguaMl: 3000 }), HOY, HOY)).toBe('0 de 12 vasos');
    expect([-1.24, 0.3, 0.04, 0].map(diferenciaPeso)).toEqual(['1,2 kg menos', '0,3 kg más', 'Igual', 'Igual']);
  });
  it('dice todo lo que se borra', () => {
    expect(loQueHay(vacio())).toEqual([]);
    const d = con({ registros: [reg('a', HOY, 'cena', 100)], propios: [pan], agua: { [HOY]: 250 }, pesos: { [HOY]: 70, '2026-12-20': 71 } });
    expect(loQueHay(d)).toEqual(['1 alimento anotado', '1 alimento creado por ti', '1 día de agua', '2 pesos']);
  });
  it('la tabla para Excel va por fecha y en el orden de las comidas', () => {
    const l = [
      reg('1', HOY, 'cena', 300.4, { nombre: 'Arroz; con pollo', porcion: 'plato', cantidad: 1.5, gramos: 525 }),
      reg('2', '2026-12-20', 'snacks', 95, { porcion: 'g', gramos: 80.25 }),
      reg('3', HOY, 'desayuno', 152),
    ];
    const lineas = csvDiario(l).replace(/^\ufeff/, '').trim().split(/\r?\n/);
    expect(lineas[0]).toBe('Fecha;Comida;Alimento;Cantidad;Gramos;Calorías;Proteínas (g);Carbohidratos (g);Grasas (g)');
    expect(lineas.slice(1).map((x) => x.split(';').slice(0, 2))).toEqual([['2026-12-20', 'Entre comidas'], [HOY, 'Desayuno'], [HOY, 'Cena']]);
    expect(lineas[1]).toBe('2026-12-20;Entre comidas;Arepa;80 g;80,3;95;10;20;5');
    expect(lineas[3]).toBe('2026-12-22;Cena;"Arroz; con pollo";1½ platos;525;300;10;20;5');
    expect(l.map((r) => r.id)).toEqual(['1', '2', '3']); // no desordena el diario
    expect(csvPesos({ [HOY]: 70.5, '2026-12-01': 71 })).toContain('2026-12-01;71');
  });
  it('un registro viejo se cambia con sus propios valores y dice la fuente solo si son los mismos', () => {
    const ajiaco = buscarId(vacio(), 'ajiaco')!;
    const r = nuevoRegistro(ajiaco, HOY, 'almuerzo', ajiaco.porciones[0].nombre, 2);
    const igual = deRegistro(vacio(), r);
    expect(igual).toMatchObject({ id: 'ajiaco', lleva: ajiaco.lleva });
    expect(igual.porciones.map((p) => p.nombre)).toEqual(ajiaco.porciones.map((p) => p.nombre));
    expect(nuevoRegistro(igual, HOY, 'almuerzo', r.porcion, 2, r.id).kcal).toBeCloseTo(r.kcal);

    const viejo = deRegistro(vacio(), { ...r, porcion: 'plato de la abuela', kcal: r.kcal * 2 });
    expect(viejo).not.toHaveProperty('lleva');
    expect(viejo.categoria).toBe(ajiaco.categoria);
    expect(viejo.porciones[0].nombre).toBe('plato de la abuela');
    expect(viejo.porciones).toHaveLength(ajiaco.porciones.length + 1);
    expect(viejo.kcal).toBeCloseTo(ajiaco.kcal * 2);

    expect(deRegistro(vacio(), reg('1', HOY, 'cena', 200, { alimentoId: 'ya-no-esta' })).nombre).toBe('Arepa');
  });
});

describe('agua, peso y suplementos', () => {
  it('el agua no baja de cero ni pasa del tope', () => {
    let d = sumarAgua(vacio(), HOY, 250);
    d = sumarAgua(d, HOY, 250);
    expect(d.agua).toEqual({ [HOY]: 500 });
    expect(sumarAgua(d, HOY, -750).agua).toEqual({});
    expect(ponerAgua(d, HOY, 99999).agua).toEqual({ [HOY]: 10000 });
  });
  it('la gráfica muestra 90 días y deja por fuera los del futuro', () => {
    const l = listaPesos({ '2026-12-23': 1, '2026-12-22': 2, '2026-09-24': 3, '2026-09-23': 4 });
    expect(l.map((p) => p.kg)).toEqual([4, 3, 2, 1]);
    expect(pesosRecientes(l, HOY).map((p) => p.kg)).toEqual([3, 2]);
  });
  it('el eje del peso tiene marcas redondas y nunca un solo tramo', () => {
    expect(escalaPeso([78.4, 79.9])).toEqual([78, 78.5, 79, 79.5, 80]);
    expect(escalaPeso([80])).toEqual([79.5, 80, 80.5]);
    expect(escalaPeso([70, 92])).toEqual([70, 80, 90, 100]);
  });
  it('marcar un suplemento, desmarcarlo y quitarlo de la lista', () => {
    let d = ponerSuplemento(vacio(), { id: 'c', nombre: 'Creatina', cantidad: '5 g' });
    d = ponerSuplemento(d, { id: 'v', nombre: 'Vitamina D', cantidad: '' });
    d = marcarToma(marcarToma(d, HOY, 'c', true), HOY, 'c', true);
    expect(d.tomas).toEqual({ [HOY]: ['c'] });
    const sin = quitarSuplemento(d, 'c');
    expect(sin.suplementos.map((s) => s.id)).toEqual(['v']);
    expect(sin.tomas).toEqual(d.tomas);
    expect(ponerSuplemento(sin, d.suplementos[0], 0)).toEqual(d);
    expect(marcarToma(d, HOY, 'c', false).tomas).toEqual({});
  });
  it('los alimentos propios nuevos quedan de primeros, y los cambiados en su lugar', () => {
    const d = ponerPropio(ponerPropio(vacio(), pan), { ...pan, id: 'b' });
    expect(d.propios.map((a) => a.id)).toEqual(['b', 'propio-1']);
    expect(ponerPropio(d, { ...pan, nombre: 'Otro' }).propios.map((a) => a.nombre)).toEqual(['Pan de la esquina', 'Otro']);
    expect(ponerPropio(quitarPropio(d, 'propio-1'), pan, 1)).toEqual(d);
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
    expect(j.nuevos).toEqual({ registros: 2, propios: 1, agua: 2, pesos: 1, suplementos: 1, tomas: 2, metas: 1 });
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

describe('buscar alimentos', () => {
  const nombres = (t: string, n = 3) => buscar(ALIMENTOS, t).slice(0, n).map((a) => a.nombre);
  it('no se fija en tildes, en mayúsculas ni en el plural', () => {
    expect(nombres('PLÁTANO')).toEqual(nombres('platano'));
    expect(nombres('arepas')).toEqual(nombres('arepa'));
    expect(nombres('frijoles', 1)).toEqual(['Fríjoles con garra']);
  });
  it('primero los que empiezan por lo que se escribió; las palabras valen en cualquier orden', () => {
    expect(nombres('huevo', 1)).toEqual(['Huevo cocido']);
    expect(nombres('pollo arroz', 1)).toEqual(['Arroz con pollo']);
  });
  it('encuentra por otras palabras', () => {
    expect(nombres('masarepa', 1)).toEqual(['Harina de maíz precocida']);
    expect(nombres('whey').length).toBeGreaterThan(0);
  });
  it('dos letras solo cuentan donde empieza una palabra', () => {
    expect(nombres('té', 2)).toEqual(['Té frío con azúcar', 'Té o aromática sin azúcar']);
  });
  it('sin nada escrito salen todos; sin coincidencias, ninguno', () => {
    expect(buscar(ALIMENTOS, '  ')).toHaveLength(ALIMENTOS.length);
    expect(buscar(ALIMENTOS, 'xyzw')).toEqual([]);
  });
  it('agrupa en el orden de la base, con los propios de primeros en la suya', () => {
    const grupos = porCategoria([pan, { ...pan, id: 'b', categoria: 'Mecato' }, { ...pan, id: 'c', categoria: 'Ya no existe' }]);
    expect(grupos[0]).toEqual({ categoria: '', alimentos: [pan, { ...pan, id: 'c', categoria: 'Ya no existe' }] });
    expect(grupos.slice(1).map((g) => g.categoria)).toEqual(CATEGORIAS);
    expect(grupos.find((g) => g.categoria === 'Mecato')!.alimentos[0].id).toBe('b');
    expect(porCategoria([])[0].categoria).toBe(CATEGORIAS[0]);
  });
  it('los recientes no se repiten, y salen aunque el alimento ya no exista', () => {
    const d = con({
      propios: [pan],
      registros: [
        reg('1', HOY, 'cena', 100, { alimentoId: 'ya-no-esta', nombre: 'De Avocado' }), reg('2', HOY, 'cena', 100, { alimentoId: 'ajiaco' }),
        nuevoRegistro(pan, HOY, 'cena', 'pan', 1), reg('4', HOY, 'cena', 100, { alimentoId: 'ajiaco' }),
      ],
    });
    expect(recientes(d).map((a) => a.nombre)).toEqual([buscarId(d, 'ajiaco')!.nombre, pan.nombre, 'De Avocado']);
    expect(recientes(d, 1)).toHaveLength(1);
  });
});

describe('cómo se escriben las cantidades', () => {
  it('las fracciones y los gramos', () => {
    expect([0.25, 0.5, 0.75, 1, 1.5, 2, 12.25, 1.3, 0.33].map(fraccion)).toEqual(['¼', '½', '¾', '1', '1½', '2', '12¼', '1,3', '0,33']);
    expect([4.5, 9, 10.4, 1250].map(gramos).map(plano)).toEqual(['4,5 g', '9 g', '10 g', '1.250 g']);
  });
  it('las porciones en plural', () => {
    const plurales = {
      'arepa mediana': 'arepas medianas', porción: 'porciones', nuez: 'nueces', limón: 'limones', pan: 'panes', dátil: 'dátiles', sándwich: 'sándwiches',
      maracuyá: 'maracuyás', croissant: 'croissants', nugget: 'nuggets', wafer: 'wafers', waffle: 'waffles', tamal: 'tamales', 'pan de yuca': 'panes de yuca',
      'porción de 2 huevos': 'porciones de 2 huevos', 'cuarto de pollo': 'cuartos de pollo', 'media quesadilla': 'medias quesadillas',
      'taza en trozos': 'tazas en trozos', 'taza de queso rallado': 'tazas de queso rallado', 'botella personal': 'botellas personales',
      // De Avocado, y de las que escribe la persona
      'paquete (3 galletas)': 'paquetes (3 galletas)', 'vaso con 1 scoop': 'vasos con 1 scoop', cucharón: 'cucharones', scoop: 'scoops', 'lata Van Camps': 'latas Van Camps',
    };
    for (const [uno, varios] of Object.entries(plurales)) expect(enPlural(uno)).toBe(varios);
  });
  it('ninguna porción de la base queda rara en plural', () => {
    for (const nombre of new Set(ALIMENTOS.flatMap((a) => a.porciones.map((p) => p.nombre)))) {
      expect(enPlural(nombre), nombre).toMatch(/^\p{Ll}+s( |$)/u);
      expect(enPlural(nombre), nombre).not.toMatch(/(ss|óns|ns|ls|ds|zs)( |$)/);
    }
  });
  it('con la cantidad', () => {
    expect(plano(cantidadConPeso('arepa mediana', 1, 110))).toBe('1 arepa mediana (110 g)');
    expect(plano(cantidadConPeso('arepa mediana', 1.5, 165))).toBe('1½ arepas medianas (165 g)');
    expect(plano(cantidadConPeso('taza', 0.5, 80))).toBe('½ taza (80 g)');
    expect(plano(cantidadConPeso('g', 35, 35))).toBe('35 g');
    expect(plano(cantidadDe('media pechuga', 1, 90))).toBe('media pechuga');
    expect(plano(cantidadDe('media pechuga', 2, 180))).toBe('2 medias pechugas');
  });
  it('lo que se escribe en un campo', () => {
    expect(['1.5', '1,5', 'a12,3,4b', '7', ',5', ''].map(soloDecimal)).toEqual(['1,5', '1,5', '12,34', '7', ',5', '']);
    expect(['1,5', ',5', '', '12'].map(leerDecimal)).toEqual([1.5, 0.5, 0, 12]);
    expect([1.5, 23.456, 100].map(paraCampo)).toEqual(['1,5', '23,46', '100']);
  });
});

describe('la suma de todo el diario', () => {
  it('no se le pierde ni un decimal por el camino', () => {
    const l = ALIMENTOS.map((a, i) => nuevoRegistro(a, HOY, 'cena', a.porciones[0].nombre, 1, String(i)));
    const d = leerAlimentacion(JSON.parse(JSON.stringify(con({ registros: l })))).datos;
    expect(sumar(d.registros)).toEqual(sumar(l));
  });
});
