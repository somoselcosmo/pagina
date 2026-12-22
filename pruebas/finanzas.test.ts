import { describe, expect, it } from 'vitest';
import { DatosMasNuevos } from '../src/base/cajon';
import { escala } from '../src/base/graficas';
import {
  abonar, aportar, deshacerAbono, deshacerAporte, existeCategoria, ponerCategoria, ponerDeuda, ponerLimite, ponerMeta, ponerMovimiento,
  quitarCategoria, quitarMovimiento,
} from '../src/modulos/finanzas/cambios';
import {
  avanceDeuda, avanceMeta, delMes, deudasDe, estadoPresupuesto, filtrar, gastosPorCategoria, ordenar, porDia, presupuestosDelMes,
  resumenMes, saldo, totales, ultimosMeses,
} from '../src/modulos/finanzas/cuentas';
import { csvMovimientos } from '../src/modulos/finanzas/excel';
import { hayNuevo, juntar } from '../src/modulos/finanzas/juntar';
import { estaVacio, leerFinanzas, sinTocar } from '../src/modulos/finanzas/leer';
import type { DatosFinanzas, Deuda, Meta, Movimiento } from '../src/modulos/finanzas/tipos';

const mov = (id: string, tipo: 'gasto' | 'ingreso', monto: number, categoria: string, fecha: string, nota = ''): Movimiento => ({ id, tipo, monto, categoria, fecha, nota });
const vacio = () => leerFinanzas(undefined).datos;
const con = (cambios: Partial<DatosFinanzas>): DatosFinanzas => ({ ...vacio(), ...cambios });
const meta = (cambios: Partial<Meta> = {}): Meta => ({ id: 'm', nombre: 'Viaje', objetivo: 1000000, fechaLimite: '', aportes: [], ...cambios });
const deuda = (cambios: Partial<Deuda> = {}): Deuda => ({ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500000, nota: '', abonos: [], ...cambios });

const algunos = con({
  movimientos: [
    mov('1', 'ingreso', 3000000, 'Salario', '2026-11-30'),
    mov('2', 'gasto', 1200000, 'Vivienda', '2026-12-05', 'Arriendo'),
    mov('3', 'gasto', 80000, 'Mercado', '2026-12-05', 'Plaza de Paloquemao'),
    mov('4', 'ingreso', 3000000, 'Salario', '2026-12-01'),
    mov('5', 'gasto', 120000, 'Mercado', '2026-12-20'),
    mov('6', 'gasto', 50000, 'Educación', '2026-10-02', 'Libro'),
  ],
});

describe('leer lo guardado', () => {
  it('sin nada guardado, arranca vacío y con las categorías de siempre', () => {
    for (const crudo of [undefined, null, 'x', 5, [], {}]) {
      const { datos } = leerFinanzas(crudo);
      expect(estaVacio(datos)).toBe(true);
      expect(sinTocar(datos)).toBe(true);
      expect(datos.categorias.gasto).toContain('Mercado');
    }
  });
  it('deja por fuera lo dañado y dice cuánto fue', () => {
    const { datos, descartados } = leerFinanzas({
      movimientos: [
        mov('1', 'gasto', 1000, 'Mercado', '2026-12-01'),
        { ...mov('2', 'gasto', 0, 'Mercado', '2026-12-01') },
        { ...mov('3', 'gasto', 10, 'Mercado', 'ayer') },
        { ...mov('4', 'gasto', 10, 'Mercado', '2026-12-01'), tipo: 'otro' },
        null,
      ],
      metas: [{ nombre: '' }, meta({ aportes: [{ fecha: 'mal', monto: 1 }, { fecha: '2026-12-01', monto: 50 }] })],
      deudas: [{}, deuda()],
      presupuestos: { Mercado: 100, Ropa: 0, Otros: 'nada' },
    });
    expect(datos.movimientos.map((m) => m.id)).toEqual(['1']);
    expect(descartados).toEqual({ movimientos: 4, metas: 1, deudas: 1, abonos: 1 });
    expect(datos.presupuestos).toEqual({ Mercado: 100 });
    expect(datos.metas[0].aportes).toEqual([{ fecha: '2026-12-01', monto: 50 }]);
  });
  it('los montos escritos como texto valen, y sin categoría queda en Otros', () => {
    const { datos } = leerFinanzas({ movimientos: [{ id: 7, tipo: 'gasto', monto: '1500', fecha: '2026-12-01' }] });
    expect(datos.movimientos[0]).toEqual(mov('7', 'gasto', 1500, 'Otros', '2026-12-01'));
  });
  it('sin id o con ids repetidos, da siempre los mismos: traerlo dos veces no duplica', () => {
    const crudo = { movimientos: [{ ...mov('a', 'gasto', 1, 'X', '2026-12-01'), id: '' }, { ...mov('a', 'gasto', 1, 'X', '2026-12-01'), id: undefined }, mov('a', 'gasto', 2, 'X', '2026-12-01'), mov('a', 'gasto', 3, 'X', '2026-12-01')] };
    const uno = leerFinanzas(crudo).datos;
    expect(new Set(uno.movimientos.map((m) => m.id)).size).toBe(4);
    expect(leerFinanzas(crudo).datos).toEqual(uno);
    expect(hayNuevo(juntar(uno, leerFinanzas(crudo).datos))).toBe(false);
  });
  it('no abre datos de una versión más nueva', () => {
    expect(() => leerFinanzas({ version: 2 })).toThrow(DatosMasNuevos);
  });
  it('leer lo ya leído no cambia nada', () => {
    expect(leerFinanzas(algunos).datos).toEqual(algunos);
  });
});

describe('cuentas', () => {
  it('el saldo suma todos los meses', () => {
    expect(saldo(algunos)).toBe(6000000 - 1450000);
    expect(saldo(vacio())).toBe(0);
  });
  it('resume cada mes por aparte', () => {
    expect(resumenMes(algunos, '2026-12')).toEqual({ mes: '2026-12', ingresos: 3000000, gastos: 1400000, balance: 1600000 });
    expect(resumenMes(algunos, '2026-09').balance).toBe(0);
    expect(ultimosMeses(algunos, '2026-12').map((m) => m.mes)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
  });
  it('reparte los gastos por categoría, de mayor a menor', () => {
    const l = gastosPorCategoria(delMes(algunos, '2026-12'));
    expect(l.map((g) => [g.categoria, g.monto])).toEqual([['Vivienda', 1200000], ['Mercado', 200000]]);
    expect(l.reduce((t, g) => t + g.parte, 0)).toBeCloseTo(1);
  });
  it('ordena lo más nuevo primero, y en un mismo día lo último anotado', () => {
    expect(ordenar(algunos.movimientos).map((m) => m.id)).toEqual(['5', '3', '2', '4', '1', '6']);
    expect(porDia(delMes(algunos, '2026-12')).map((d) => [d.fecha, d.neto])).toEqual([['2026-12-20', -120000], ['2026-12-05', -1280000], ['2026-12-01', 3000000]]);
  });
  it('busca por categoría y nota, sin fijarse en tildes ni mayúsculas', () => {
    expect(filtrar(algunos.movimientos, 'todos', 'educacion').map((m) => m.id)).toEqual(['6']);
    expect(filtrar(algunos.movimientos, 'todos', ' PLAZA ').map((m) => m.id)).toEqual(['3']);
    expect(filtrar(algunos.movimientos, 'ingreso', '').length).toBe(2);
    expect(filtrar(algunos.movimientos, 'ingreso', 'mercado')).toEqual([]);
  });
  it('avisa desde el 80 % del límite y cuando se pasa', () => {
    expect(estadoPresupuesto(79, 100)).toBe('bien');
    expect(estadoPresupuesto(80, 100)).toBe('cerca');
    expect(estadoPresupuesto(100, 100)).toBe('cerca');
    expect(estadoPresupuesto(101, 100)).toBe('pasado');
  });
  it('cuenta los límites del mes: los apretados primero y lo que falta por ponerle límite', () => {
    const p = presupuestosDelMes({ ...algunos, presupuestos: { Ropa: 100000, Mercado: 150000 } }, '2026-12');
    expect(p.conLimite.map((x) => [x.categoria, x.gastado, x.queda, x.estado])).toEqual([['Mercado', 200000, -50000, 'pasado'], ['Ropa', 0, 100000, 'bien']]);
    expect(p.total).toMatchObject({ limite: 250000, gastado: 200000 });
    expect(p.sinLimite.find((x) => x.categoria === 'Vivienda')?.gastado).toBe(1200000);
    expect(p.sinLimite.some((x) => x.categoria === 'Mercado')).toBe(false);
    expect(presupuestosDelMes(algunos, '2026-12').total).toBeNull();
  });
  it('dice cuánto apartar al mes para llegar a una meta', () => {
    const m = meta({ fechaLimite: '2027-02-15', aportes: [{ fecha: '2026-12-01', monto: 400000 }] });
    // Diciembre, enero y febrero: tres meses.
    expect(avanceMeta(m, '2026-12-22')).toMatchObject({ ahorrado: 400000, falta: 600000, porMes: 200000, cumplida: false, vencida: false });
    expect(avanceMeta(m, '2027-03-01')).toMatchObject({ porMes: null, vencida: true });
    expect(avanceMeta(meta({ aportes: [{ fecha: '2026-12-01', monto: 1200000 }] }), '2026-12-22')).toMatchObject({ cumplida: true, parte: 1, falta: 0 });
    expect(avanceMeta(meta({ aportes: [{ fecha: '2026-12-01', monto: 500 }, { fecha: '2026-12-02', monto: -500 }] }), '2026-12-22').ahorrado).toBe(0);
  });
  it('lleva lo que falta de cada deuda y pone las pagadas de últimas', () => {
    const pagada = deuda({ id: 'x', abonos: [{ fecha: '2026-12-01', monto: 500000 }] });
    const d = con({ deudas: [pagada, deuda(), deuda({ id: 'y', tipo: 'medeben', monto: 90000 })] });
    expect(avanceDeuda(pagada)).toMatchObject({ pagada: true, falta: 0 });
    expect(deudasDe(d, 'debo').lista.map((x) => x.deuda.id)).toEqual(['d', 'x']);
    expect(deudasDe(d, 'debo').pendiente).toBe(500000);
    expect(deudasDe(d, 'medeben').pendiente).toBe(90000);
  });
  it('pone marcas redondas en la gráfica sin dejar barras por fuera', () => {
    expect(escala(0)).toEqual([0]);
    expect(escala(3200000)).toEqual([0, 1000000, 2000000, 3000000, 4000000]);
    for (const max of [1, 999, 45000, 1234567, 98765432, 9e12]) {
      const marcas = escala(max);
      expect(marcas.at(-1)).toBeGreaterThanOrEqual(max);
      expect(marcas.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('cambios y cómo se deshacen', () => {
  it('anotar, cambiar y eliminar un movimiento', () => {
    const nuevo = mov('n', 'gasto', 5000, 'Transporte', '2026-12-22');
    const puesto = ponerMovimiento(algunos, nuevo);
    expect(saldo(puesto)).toBe(saldo(algunos) - 5000);
    expect(quitarMovimiento(puesto, 'n')).toEqual(algunos);
    const cambiado = ponerMovimiento(puesto, { ...nuevo, monto: 7000 });
    expect(cambiado.movimientos.length).toBe(puesto.movimientos.length);
    // Al deshacer un borrado vuelve a su mismo lugar.
    expect(ponerMovimiento(quitarMovimiento(algunos, '3'), algunos.movimientos[2], 2)).toEqual(algunos);
  });
  it('no toca los datos de antes', () => {
    const copia = structuredClone(algunos);
    ponerMovimiento(algunos, mov('n', 'gasto', 1, 'X', '2026-12-22'));
    quitarCategoria(algunos, 'gasto', 'Mercado');
    ponerLimite(algunos, 'Mercado', 10);
    expect(algunos).toEqual(copia);
  });
  it('aportar, retirar y pagar se pueden deshacer sin tocar lo demás', () => {
    const a = { fecha: '2026-12-22', monto: 100 };
    const d = con({ metas: [meta({ aportes: [a] })], deudas: [deuda({ abonos: [a] })] });
    expect(deshacerAporte(aportar(d, 'm', a), 'm', a)).toEqual(d);
    expect(deshacerAporte(aportar(d, 'm', { ...a, monto: -50 }), 'm', { ...a, monto: -50 })).toEqual(d);
    expect(deshacerAbono(abonar(d, 'd', a), 'd', a)).toEqual(d);
    expect(ponerMeta(d, meta({ nombre: 'Otra' })).metas).toHaveLength(1);
    expect(ponerDeuda(d, deuda({ id: 'z' })).deudas).toHaveLength(2);
  });
  it('poner, cambiar y quitar un límite', () => {
    const uno = ponerLimite(ponerLimite(algunos, 'Mercado', 100), 'Ropa', 50);
    expect(Object.keys(ponerLimite(uno, 'Mercado', 300).presupuestos)).toEqual(['Mercado', 'Ropa']);
    expect(ponerLimite(uno, 'Mercado', 0).presupuestos).toEqual({ Ropa: 50 });
  });
  it('quitar una categoría se lleva su límite, no sus movimientos', () => {
    const d = ponerLimite(algunos, 'Mercado', 100);
    const sin = quitarCategoria(d, 'gasto', 'Mercado');
    expect(sin.categorias.gasto).not.toContain('Mercado');
    expect(sin.presupuestos).toEqual({});
    expect(sin.movimientos).toEqual(d.movimientos);
    expect(ponerCategoria(sin, 'gasto', 'Mercado', 0).categorias).toEqual(d.categorias);
  });
  it('no repite categorías ni deja la lista vacía', () => {
    expect(existeCategoria(algunos, 'gasto', 'educacion')).toBe(true);
    expect(ponerCategoria(algunos, 'gasto', 'Mercado')).toBe(algunos);
    const una = con({ categorias: { gasto: ['Solo esta'], ingreso: ['Salario'] } });
    expect(quitarCategoria(una, 'gasto', 'Solo esta')).toBe(una);
  });
});

describe('juntar lo de aquí con lo de un archivo', () => {
  it('traer el mismo archivo otra vez no cambia nada', () => {
    const j = juntar(algunos, structuredClone(algunos));
    expect(hayNuevo(j)).toBe(false);
    expect(j.distintos).toBe(0);
    expect(j.datos).toEqual(algunos);
  });
  it('agrega lo que falta y respeta lo que se cambió aquí', () => {
    const aqui = con({ movimientos: [mov('1', 'gasto', 999, 'Mercado', '2026-12-01'), mov('mio', 'gasto', 1, 'Otros', '2026-12-02')], presupuestos: { Mercado: 5 } });
    const archivo = con({
      movimientos: [mov('1', 'gasto', 1000, 'Mercado', '2026-12-01'), mov('suyo', 'ingreso', 7, 'Salario', '2026-12-03')],
      presupuestos: { Mercado: 8, Ropa: 9 },
      categorias: { gasto: ['Mercado', 'Mascotas'], ingreso: ['Salario'] },
    });
    const j = juntar(aqui, archivo);
    expect(j.datos.movimientos.map((m) => [m.id, m.monto])).toEqual([['1', 999], ['mio', 1], ['suyo', 7]]);
    expect(j.datos.presupuestos).toEqual({ Mercado: 5, Ropa: 9 });
    expect(j.nuevos).toEqual({ movimientos: 1, metas: 0, deudas: 0, abonos: 0, presupuestos: 1, categorias: 1 });
    expect(j.distintos).toBe(2); // el movimiento 1 y el límite de Mercado
  });
  it('suma los aportes y pagos nuevos sin repetir los que ya están', () => {
    const a = (monto: number) => ({ fecha: '2026-12-01', monto });
    const aqui = con({ metas: [meta({ aportes: [a(1), a(2)] })], deudas: [deuda({ abonos: [a(1), a(9)] })] });
    const archivo = con({ metas: [meta({ aportes: [a(1), a(2), a(3)] })], deudas: [deuda({ abonos: [a(1), a(2)] })] });
    const j = juntar(aqui, archivo);
    expect(j.datos.metas[0].aportes).toEqual([a(1), a(2), a(3)]);
    expect(j.datos.deudas[0].abonos).toEqual([a(1), a(9)]);
    expect(j.nuevos.abonos).toBe(1);
    expect(j.distintos).toBe(1);
  });
});

describe('tabla para Excel', () => {
  it('separa con punto y coma, protege comillas y fórmulas', () => {
    const csv = csvMovimientos([mov('1', 'gasto', 1500.5, 'Mercado; plaza', '2026-12-01', 'dijo "hola"'), mov('2', 'ingreso', 20, '=SUMA(A1)', '2026-12-02', '-5')]);
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv.slice(1).split('\r\n')).toEqual([
      'Fecha;Tipo;Categoría;Monto;Nota',
      "2026-12-02;Ingreso;'=SUMA(A1);20;'-5",
      '2026-12-01;Gasto;"Mercado; plaza";1500,5;"dijo ""hola"""',
    ]);
  });
});

it('los totales para comparar con Mis Finanzas', () => {
  expect(totales(algunos)).toMatchObject({ movimientos: 6, saldo: 4550000, primera: '2026-10-02', ultima: '2026-12-20', metas: 0, debo: 0 });
});
