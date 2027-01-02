import { describe, expect, it } from 'vitest';
import { diasDelMes } from '../src/base/fechas';
import {
  abonar, ajustarSaldo, ponerApariencia, ponerCuenta, ponerFijo, ponerLimite, ponerMovimiento, ponerTope, ponerTraslado, quitarFijo, quitarMovimiento,
  renombrarCategoria, saltar, unirCuentas,
} from '../src/modulos/finanzas/cambios';
import { filtrar, porCategoria, porDia, resumenMes, saldo, totales, ultimosMeses } from '../src/modulos/finanzas/cuentas';
import { sinCambio } from '../src/modulos/finanzas/deshacer';
import { csvMovimientos } from '../src/modulos/finanzas/excel';
import { alMes, atrasadas, conPago, fechasDe, parecido, pendientes, porPagarEsteMes, proxima, proximoPago, volverFijo } from '../src/modulos/finanzas/fijos';
import { hayNuevo, juntar } from '../src/modulos/finanzas/juntar';
import { leerFinanzas, sinTocar } from '../src/modulos/finanzas/leer';
import { acumulado, contraElAnterior, historia, loQueHay, marcha, promedio, redondo } from '../src/modulos/finanzas/ritmo';
import { loDeSiempre, notasPara, porUso } from '../src/modulos/finanzas/sugerencias';
import { FUERA, PRINCIPAL, type Cada, type DatosFinanzas, type Deuda, type Fijo, type Movimiento } from '../src/modulos/finanzas/tipos';

/* Lo que Finanzas hace y Mis Finanzas no hacía: cuentas, pagos fijos, tope del mes, comparaciones y sugerencias. */

const HOY = '2026-12-23';
let n = 0;
const mov = (tipo: 'gasto' | 'ingreso', monto: number, categoria: string, fecha: string, mas: Partial<Movimiento> = {}): Movimiento => ({
  id: `m${++n}`, tipo, monto, categoria, fecha, nota: '', ...mas,
});
const con = (cambios: Partial<DatosFinanzas> = {}): DatosFinanzas => ({ ...leerFinanzas(undefined).datos, ...cambios });
const fijo = (cambios: Partial<Fijo> = {}): Fijo => ({
  id: 'f', tipo: 'gasto', monto: 1_200_000, categoria: 'Vivienda', nota: 'Arriendo', cada: 'mes', desde: '2026-11-05', hasta: '', saltos: [], ...cambios,
});
const conCuentas = con({
  cuentas: [{ id: PRINCIPAL, nombre: 'Efectivo', clase: 'efectivo' }, { id: 'nequi', nombre: 'Nequi', clase: 'ahorro' }],
  movimientos: [mov('ingreso', 1000, 'Salario', '2026-12-01'), mov('gasto', 300, 'Mercado', '2026-12-02', { cuenta: 'nequi' })],
  traslados: [{ id: 't', fecha: '2026-12-01', monto: 500, de: PRINCIPAL, a: 'nequi', nota: '' }],
});

describe('leer y juntar lo nuevo', () => {
  it('lo de la versión 1 se lee completo y queda con lo nuevo vacío', () => {
    const viejo = { version: 1, movimientos: [mov('gasto', 5, 'Mercado', '2026-12-01')], tope: 'x', cuentas: null };
    const { datos } = leerFinanzas(viejo);
    expect(datos).toEqual(con({ movimientos: viejo.movimientos }));
    expect(datos.movimientos[0]).not.toHaveProperty('cuenta');
  });
  it('leer lo ya leído no cambia nada, y juntarlo consigo mismo tampoco', () => {
    const d = con({
      ...conCuentas,
      fijos: [fijo({ cuenta: 'nequi', saltos: ['2026-11-05'] })],
      tope: 900,
      metas: [{ id: 'm', nombre: 'Viaje', objetivo: 9, fechaLimite: '', aportes: [{ fecha: HOY, monto: 1, inicial: true }], icono: 'viaje', color: 'azul' }],
      deudas: [{ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 9, nota: '', abonos: [{ fecha: HOY, monto: 1, mov: 'x' }], cuota: 3, pago: '2026-12-05' }],
      apariencia: { gasto: { Mercado: { icono: 'mercado', color: 'rojo' } }, ingreso: {} },
    });
    expect(leerFinanzas(structuredClone(d)).datos).toEqual(d);
    const j = juntar(d, structuredClone(d));
    expect([hayNuevo(j), j.distintos, j.datos]).toEqual([false, 0, d]);
    expect(juntar(con(), d).datos).toEqual(d);
    expect(sinTocar(con())).toBe(true);
    for (const parte of ['cuentas', 'traslados', 'fijos', 'tope', 'apariencia'] as const) expect([parte, sinTocar(con({ [parte]: d[parte] }))]).toEqual([parte, false]);
  });
  it('el archivo de Mis Finanzas no es distinto solo porque aquí se sabe más', () => {
    const a = { fecha: HOY, monto: 1 };
    const banco: Deuda = { id: 'd', nombre: 'Banco', tipo: 'debo', monto: 9, nota: '', abonos: [a, { ...a, monto: 2 }] };
    const [uno, { cuenta: _, ...dos }] = conCuentas.movimientos;
    const archivo = con({ movimientos: [uno, dos], deudas: [banco] });
    const aqui = { ...conCuentas, deudas: [{ ...banco, abonos: [{ ...a, mov: 'x' }], cuota: 3, pago: HOY }] };
    const j = juntar(aqui, archivo);
    expect([j.distintos, j.nuevos.abonos]).toEqual([0, 1]);
    expect(j.datos.deudas).toEqual([{ ...aqui.deudas[0], abonos: [{ ...a, mov: 'x' }, { ...a, monto: 2 }] }]);
    expect(hayNuevo(juntar(j.datos, archivo))).toBe(false);
    // Uno con cuentas sí dice en cuál está: en la principal.
    expect(juntar(aqui, { ...archivo, cuentas: conCuentas.cuentas }).distintos).toBe(1);
  });
  it('los pagos de una deuda se juntan aunque en la copia digan algo más', () => {
    const banco = (abonos: Deuda['abonos']): Deuda => ({ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500, nota: '', abonos });
    const aqui = con({ deudas: [banco([{ fecha: '2026-11-01', monto: 100 }])] });
    const copia = con({ deudas: [banco([{ fecha: '2026-11-01', monto: 100, previo: true }, { fecha: '2026-12-01', monto: 50 }])] });
    const j = juntar(aqui, copia);
    expect([j.nuevos.abonos, j.distintos, j.datos.deudas[0].abonos.length]).toEqual([1, 0, 2]);
    expect(juntar(copia, aqui)).toMatchObject({ distintos: 0, datos: { deudas: copia.deudas } });
  });
  it('si falta una cuenta, su plata pasa a la principal y el saldo no cambia', () => {
    const crudo = { ...structuredClone(conCuentas), cuentas: [{ id: 'otra', nombre: 'Banco', clase: 'nada' }] };
    const { datos } = leerFinanzas(crudo);
    expect(datos.cuentas).toEqual([{ id: PRINCIPAL, nombre: 'Principal', clase: 'efectivo' }, { id: 'otra', nombre: 'Banco', clase: 'banco' }]);
    expect(saldo(datos)).toBe(saldo(conCuentas));
    expect(saldo(datos, HOY, PRINCIPAL)).toBe(700);
  });
  it('lo dañado se deja por fuera y se cuenta', () => {
    const { datos, descartados } = leerFinanzas({
      traslados: [{ monto: 5, fecha: 'ayer', de: '', a: PRINCIPAL }, { monto: 5, fecha: HOY, de: 'a', a: 'b' }, { monto: 5, fecha: HOY, de: '', a: PRINCIPAL }],
      fijos: [fijo(), fijo({ cada: 'nunca' as Cada }), fijo({ monto: 0 })],
      apariencia: { gasto: { Mercado: { icono: '<b>', color: 'rojo' }, Ropa: 5 } },
    });
    expect([datos.traslados.length, datos.fijos.length]).toEqual([1, 1]);
    expect(descartados).toMatchObject({ traslados: 2, fijos: 2 });
    expect(datos.apariencia.gasto).toEqual({ Mercado: { color: 'rojo' } });
  });
});

describe('cuentas y traslados', () => {
  it('cada cuenta tiene su saldo, y entre todas suman el total', () => {
    expect([saldo(conCuentas, HOY, PRINCIPAL), saldo(conCuentas, HOY, 'nequi'), saldo(conCuentas)]).toEqual([500, 200, 700]);
  });
  it('se puede buscar un monto como se ve escrito', () => {
    const d = con({ movimientos: [mov('gasto', 45_000, 'Mercado', HOY), mov('gasto', 4_500, 'Mercado', HOY)] });
    const montos = (busqueda: string) => filtrar(d, { filtro: 'todos', categoria: '', cuenta: '', busqueda }).map((r) => r.monto);
    for (const b of ['$ 45.000', '$45.000', '45000', 'mercado $45.000']) expect(montos(b)).toEqual([45_000]);
    expect(montos('$')).toEqual([45_000, 4_500]);
  });
  it('un traslado no es gasto ni ingreso', () => {
    expect(resumenMes(conCuentas, '2026-12')).toMatchObject({ ingresos: 1000, gastos: 300 });
    expect(porDia(filtrar(conCuentas, { filtro: 'todos', categoria: '', cuenta: '', busqueda: '' })).map((d) => [d.fecha, d.renglones.length, d.neto])).toEqual([['2026-12-02', 1, -300], ['2026-12-01', 2, 1000]]);
  });
  it('ajustar el saldo lo deja en lo que es, sin tocar gastos ni ingresos', () => {
    for (const real of [2000, 0, -50, 700]) {
      const d = ajustarSaldo(conCuentas, 'nequi', real, HOY);
      expect(saldo(d, HOY, 'nequi')).toBe(real);
      expect(saldo(d, HOY, PRINCIPAL)).toBe(500);
      // Ni entra ni sale: cambia con lo que empezó el mes.
      const [es, era] = [resumenMes(d, '2026-12'), resumenMes(conCuentas, '2026-12')];
      expect([es.ingresos, es.gastos, es.balance]).toEqual([era.ingresos, era.gastos, era.balance]);
      expect(es.quedo - era.quedo).toBe(saldo(d) - saldo(conCuentas));
    }
    expect(ajustarSaldo(conCuentas, 'nequi', 200, HOY)).toBe(conCuentas);
    expect(saldo(ajustarSaldo(con(), PRINCIPAL, 80, HOY))).toBe(80);
  });
  it('si la plata de una cuenta nueva ya estaba contada, sale de la principal y el total no cambia', () => {
    const d = con({ movimientos: [mov('ingreso', 1000, 'Salario', HOY)] });
    const banco = ajustarSaldo(ponerCuenta(d, { id: 'b', nombre: 'Banco', clase: 'banco' }), 'b', 300, HOY, PRINCIPAL);
    expect([saldo(banco, HOY, PRINCIPAL), saldo(banco, HOY, 'b'), saldo(banco, HOY)]).toEqual([700, 300, 1000]);
    // Lo que se debe en la tarjeta por compras ya anotadas sigue en la principal hasta que se pague.
    const tarjeta = ajustarSaldo(ponerCuenta(d, { id: 't', nombre: 'Tarjeta', clase: 'tarjeta' }), 't', -300, HOY, PRINCIPAL);
    expect([saldo(tarjeta, HOY, PRINCIPAL), saldo(tarjeta, HOY, 't'), saldo(tarjeta, HOY)]).toEqual([1300, -300, 1000]);
  });
  it('lo anotado para después no cuenta en el saldo de hoy', () => {
    const d = ponerMovimiento(conCuentas, mov('gasto', 100, 'Ropa', '2026-12-30'));
    expect([saldo(d, HOY), saldo(d)]).toEqual([700, 600]);
  });
  it('la primera cuenta nueva deja en Principal lo que ya había', () => {
    const d = ponerCuenta(con({ movimientos: [mov('ingreso', 10, 'Salario', HOY)] }), { id: 'x', nombre: 'Banco', clase: 'banco' });
    expect(d.cuentas.map((c) => c.id)).toEqual([PRINCIPAL, 'x']);
    expect([saldo(d, HOY, PRINCIPAL), saldo(d, HOY, 'x')]).toEqual([10, 0]);
    expect(ponerCuenta(con(), { id: PRINCIPAL, nombre: 'Billetera', clase: 'efectivo' }).cuentas).toHaveLength(1);
  });
  it('quitar una cuenta pasa su plata a otra, y se puede deshacer', () => {
    for (const [sale, destino, quedan] of [['nequi', PRINCIPAL, 'Efectivo'], [PRINCIPAL, 'nequi', 'Nequi']]) {
      const d = unirCuentas(conCuentas, sale, destino);
      expect(d.cuentas.map((c) => [c.id, c.nombre])).toEqual([[PRINCIPAL, quedan]]);
      expect(saldo(d, HOY, PRINCIPAL)).toBe(700);
      expect(d.traslados).toEqual([]);
      expect(d.movimientos.every((m) => !('cuenta' in m))).toBe(true);
      expect(sinCambio(d, conCuentas, d)).toEqual(conCuentas);
    }
  });
  it('en la tabla de Excel, la cuenta sale solo si hay varias', () => {
    const filas = csvMovimientos(conCuentas).slice(1).split('\r\n');
    expect(filas).toEqual([
      'Fecha;Tipo;Categoría;Monto;Nota;Cuenta',
      '2026-12-02;Gasto;Mercado;300;;Nequi',
      '2026-12-01;Traslado;;500;;De Efectivo a Nequi',
      '2026-12-01;Ingreso;Salario;1000;;Efectivo',
    ]);
    const ajuste = csvMovimientos(ajustarSaldo(con(), PRINCIPAL, 80, HOY), '2026-12').slice(1).split('\r\n');
    expect(ajuste).toEqual(['Fecha;Tipo;Categoría;Monto;Nota', '2026-12-23;Ajuste de saldo;;80;']);
    expect(csvMovimientos(conCuentas, '2026-11').split('\r\n')).toHaveLength(1);
  });
});

describe('pagos fijos', () => {
  const fechas = (cada: Cada, desde: string, a: string, b: string, hasta = '') => fechasDe({ cada, desde, hasta }, a, b);
  it('sabe qué fechas le tocan a cada uno', () => {
    expect(fechas('mes', '2026-01-31', '2026-01-01', '2026-04-30')).toEqual(['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
    expect(fechas('quincena', '2026-01-20', '2026-01-01', '2026-03-16')).toEqual(['2026-01-30', '2026-02-15', '2026-02-28', '2026-03-15']);
    expect(fechas('semana', '2026-12-01', '2026-12-10', '2026-12-23')).toEqual(['2026-12-15', '2026-12-22']);
    expect(fechas('catorcena', '2026-12-01', '2026-11-01', '2026-12-31')).toEqual(['2026-12-01', '2026-12-15', '2026-12-29']);
    expect(fechas('bimestre', '2026-01-15', '2026-02-10', '2026-07-31')).toEqual(['2026-03-15', '2026-05-15', '2026-07-15']);
    expect(fechas('trimestre', '2026-01-15', '2026-04-16', '2026-12-31')).toEqual(['2026-07-15', '2026-10-15']);
    expect(fechas('semestre', '2026-01-15', '2026-01-15', '2026-07-15')).toEqual(['2026-01-15', '2026-07-15']);
    expect(fechas('anio', '2024-02-29', '2025-01-01', '2028-12-31')).toEqual(['2025-02-28', '2026-02-28', '2027-02-28', '2028-02-29']);
    expect(fechas('mes', '2026-01-10', '2026-01-01', '2026-12-31', '2026-02-10')).toEqual(['2026-01-10', '2026-02-10']);
    expect(fechas('mes', '2027-01-10', '2026-01-01', '2026-12-31')).toEqual([]);
  });
  it('recuerda lo que falta hasta que se anota o se deja pasar', () => {
    const d = con({ fijos: [fijo(), fijo({ id: 'luz', nota: 'Luz', monto: 90_000, desde: '2026-12-28' })] });
    const de = (x: DatosFinanzas) => pendientes(x, HOY, '2027-01-10').map((p) => [p.id, p.fecha, p.mas]);
    // Noviembre 5 quedó muy atrás: ya no se recuerda.
    expect(de(d)).toEqual([['f', '2026-12-05', 0], ['luz', '2026-12-28', 0]]);
    const pago = ponerMovimiento(d, mov('gasto', 1_250_000, 'Vivienda', HOY, { fijo: { id: 'f', fecha: '2026-12-05' } }));
    expect(de(pago)).toEqual([['luz', '2026-12-28', 0], ['f', '2027-01-05', 0]]);
    expect(proxima(pago, d.fijos[0], HOY)).toBe('2027-01-05');
    expect(de(saltar(d, 'f', ['2026-12-05']))).toEqual(de(pago));
    expect(de(quitarFijo(d, 'f'))).toEqual([['luz', '2026-12-28', 0]]);
    expect(de(quitarMovimiento(pago, pago.movimientos[0].id))).toEqual(de(d));
  });
  it('si hay varias atrasadas muestra la primera y cuenta las demás', () => {
    const f = fijo({ cada: 'semana', desde: '2026-12-01' });
    const d = con({ fijos: [f] });
    expect(pendientes(d, HOY, HOY)).toMatchObject([{ fecha: '2026-12-01', mas: 3 }]);
    expect(atrasadas(d, f, HOY)).toEqual(['2026-12-01', '2026-12-08', '2026-12-15', '2026-12-22']);
    expect(pendientes(saltar(d, 'f', atrasadas(d, f, HOY)), HOY, '2026-12-31')).toMatchObject([{ fecha: '2026-12-29', mas: 0 }]);
  });
  it('suma lo que falta por pagar en el mes', () => {
    const d = con({
      fijos: [fijo(), fijo({ id: 'q', cada: 'quincena', monto: 50_000, desde: '2026-12-01' }), fijo({ id: 's', tipo: 'ingreso', desde: '2026-12-30' })],
      deudas: [{ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500_000, nota: '', abonos: [], cuota: 100_000, pago: '2026-12-28' }],
    });
    expect(porPagarEsteMes(d, HOY)).toBe(1_200_000 + 2 * 50_000 + 100_000);
  });
  it('dice cuánto pesa al mes cada uno', () => {
    expect((['semana', 'catorcena', 'quincena', 'mes', 'bimestre', 'trimestre', 'semestre', 'anio'] as const).map((cada) => alMes(fijo({ cada, monto: 12_000 })))).toEqual([52143, 26071, 24000, 12000, 6000, 4000, 2000, 1000]);
  });
  it('cada pago de una deuda cubre la cuota más vieja que falte', () => {
    const deuda = { id: 'd', nombre: 'Banco', tipo: 'debo' as const, monto: 300, nota: '', abonos: [], cuota: 100, pago: '2026-12-05' };
    const de = (abonos: { fecha: string; monto: number }[], hoy = HOY) => pendientes(con({ deudas: [{ ...deuda, abonos }] }), hoy, '2027-01-31').map((p) => [p.fecha, p.monto]);
    expect(de([])).toEqual([['2026-12-05', 100]]);
    expect(de([{ fecha: '2026-12-03', monto: 100 }])).toEqual([['2027-01-05', 100]]);
    expect(de([{ fecha: '2026-12-03', monto: 250 }])).toEqual([['2027-01-05', 50]]);
    expect(de([{ fecha: '2026-12-03', monto: 300 }])).toEqual([]);
    // Con muchos días de atraso también cubre la atrasada, aunque la que sigue quede más cerca.
    expect(de([{ fecha: '2026-12-22', monto: 100 }])).toEqual([['2027-01-05', 100]]);
    // Con todo al día, un abono extra no tapa la próxima.
    expect(de([{ fecha: '2026-12-05', monto: 100 }, { fecha: '2026-12-12', monto: 50 }])).toEqual([['2027-01-05', 100]]);
    // En febrero, un pago queda a 14 días de dos cuotas: cubre solo una.
    const enFebrero = { ...deuda, pago: '2027-01-31', abonos: [{ fecha: '2027-02-14', monto: 100 }] };
    expect(pendientes(con({ deudas: [enFebrero] }), '2027-02-20', '2027-03-31').map((p) => p.fecha)).toEqual(['2027-02-28']);
  });
  it('reconoce un pago fijo que se anota a mano', () => {
    const d = con({ fijos: [fijo(), fijo({ id: 'luz', nota: 'Luz', categoria: 'Servicios', monto: 90_000, desde: '2026-12-28' })] });
    const cual = (m: Partial<Movimiento>, hoy = HOY) => {
      const p = parecido(d, { tipo: 'gasto', categoria: 'Servicios', monto: 1, nota: '', fecha: hoy, ...m }, hoy);
      return p && [p.id, p.fecha];
    };
    expect(cual({ monto: 90_000 })).toEqual(['luz', '2026-12-28']);
    expect(cual({ monto: 97_300, nota: 'luz' })).toEqual(['luz', '2026-12-28']);
    expect(cual({ categoria: 'Vivienda', monto: 1_200_000 })).toEqual(['f', '2026-12-05']);
    // Otra categoría, otro monto sin decir qué es, un ingreso o algo de hace meses no son ese pago.
    for (const m of [{ categoria: 'Mercado', monto: 90_000 }, { monto: 97_300 }, { tipo: 'ingreso' as const, monto: 90_000 }, { monto: 90_000, fecha: '2026-09-28' }]) expect(cual(m)).toBeUndefined();
    // Si falta mucho para que toque, tampoco. Y uno que ya se anotó no vuelve a salir.
    expect(cual({ monto: 90_000 }, '2026-12-10')).toBeUndefined();
    expect(parecido(ponerMovimiento(d, mov('gasto', 90_000, 'Servicios', HOY, { fijo: { id: 'luz', fecha: '2026-12-28' } })), { tipo: 'gasto', categoria: 'Servicios', monto: 90_000, nota: '', fecha: HOY }, HOY)).toBeUndefined();
  });
  it('dice cuándo toca el próximo pago de una deuda, aunque sea uno atrasado o falte mucho', () => {
    const deuda = { id: 'd', nombre: 'Banco', tipo: 'debo' as const, monto: 300, nota: '', abonos: [], pago: '2026-12-05' };
    expect(proximoPago(deuda, HOY)).toBe('2026-12-05');
    expect(proximoPago({ ...deuda, abonos: [{ fecha: '2026-12-08', monto: 1 }] }, HOY)).toBe('2027-01-05');
    expect(proximoPago({ ...deuda, abonos: [{ fecha: '2026-12-08', monto: 300 }] }, HOY)).toBe('');
    expect(proximoPago({ ...deuda, pago: '2027-06-30' }, HOY)).toBe('2027-06-30');
    expect(proximoPago({ ...deuda, pago: undefined }, HOY)).toBe('');
  });
  it('al decir cuándo es el próximo pago, lo que ya se pagó no es de esa cuota', () => {
    const deuda: Deuda = { id: 'd', nombre: 'Banco', tipo: 'debo', monto: 300, nota: '', abonos: [{ fecha: '2026-12-22', monto: 50 }] };
    const proxima5 = conPago(deuda, '2027-01-05', HOY);
    expect(proximoPago(proxima5, HOY)).toBe('2027-01-05');
    // Lo que se paga después sí es de esa cuota, aunque sea el mismo día.
    expect(proximoPago({ ...proxima5, abonos: [...proxima5.abonos, { fecha: HOY, monto: 50 }] }, HOY)).toBe('2027-02-05');
    // Con una fecha que ya pasó, se mira si alguno de los pagos la cubre.
    expect(proximoPago(conPago(proxima5, '2026-12-20', HOY), HOY)).toBe('2027-01-20');
    expect(conPago(proxima5, '2026-12-20', HOY).abonos).toEqual(deuda.abonos);
    expect(conPago(proxima5, '', HOY)).not.toHaveProperty('pago');
    // Se guarda y se vuelve a leer igual.
    expect(leerFinanzas(con({ deudas: [proxima5] })).datos.deudas).toEqual([proxima5]);
  });
  it('un gasto se vuelve pago fijo y cuenta como el primero', () => {
    const m = mov('gasto', 40_000, 'Servicios', '2026-12-17', { nota: 'Internet', cuenta: 'nequi' });
    const { fijo: f, movimiento } = volverFijo(m, 'mes', 'nuevo');
    expect(f).toEqual({ id: 'nuevo', tipo: 'gasto', monto: 40_000, categoria: 'Servicios', nota: 'Internet', cuenta: 'nequi', cada: 'mes', desde: '2026-12-17', hasta: '', saltos: [] });
    expect(movimiento).toEqual({ ...m, fijo: { id: 'nuevo', fecha: '2026-12-17' } });
    const d = ponerFijo(ponerMovimiento(con(), movimiento), f);
    expect(proxima(d, f, HOY)).toBe('2027-01-17');
    // La quincena que llegó antes o después es la del 15 o el 30 que le queda más cerca.
    const quincena = (fecha: string) => volverFijo(mov('ingreso', 1, 'Salario', fecha), 'quincena', 'q').movimiento.fijo!.fecha;
    expect(['2026-12-14', '2026-12-17', '2026-12-23', '2026-12-31', '2027-03-01', '2027-02-27'].map(quincena)).toEqual(['2026-12-15', '2026-12-15', '2026-12-30', '2026-12-30', '2027-02-28', '2027-02-28']);
  });
});

describe('cómo va el mes', () => {
  const d = con({
    movimientos: [
      mov('ingreso', 3_000_000, 'Salario', '2026-12-01'), mov('gasto', 1_000_000, 'Vivienda', '2026-12-05'), mov('gasto', 200_000, 'Mercado', '2026-12-20'),
      mov('gasto', 900_000, 'Vivienda', '2026-11-05'), mov('gasto', 400_000, 'Mercado', '2026-11-28'), mov('gasto', 100_000, 'Mercado', '2026-10-31'),
    ],
  });
  it('dice cuánto queda y cuánto se puede gastar al día', () => {
    const nueva = { ...d, movimientos: d.movimientos.filter((m) => m.fecha > '2026-12') };
    expect(marcha(nueva, '2026-12', HOY)).toMatchObject({ queda: 1_800_000, parte: 0.6, estado: 'bien', dias: 9, alDia: 200_000, conTope: false });
    // Lo de los pagos fijos ya tiene dueño.
    expect(marcha(ponerFijo(nueva, fijo({ monto: 900_000, desde: '2026-12-28' })), '2026-12', HOY)).toMatchObject({ porPagar: 900_000, alDia: 100_000 });
  });
  it('cada mes empieza con lo que quedó del anterior', () => {
    // Un mes en el que solo sale plata, pero había de antes.
    const x = con({ movimientos: [mov('ingreso', 248_200, 'Salario', '2026-11-10'), mov('gasto', 40_800, 'Otros', '2026-11-12'), mov('gasto', 150_000, 'Otros', '2026-12-02')] });
    expect(ultimosMeses(x, '2026-12', 3).map((m) => [m.empezo, m.quedo])).toEqual([[0, 0], [0, 207_400], [207_400, 57_400]]);
    expect(marcha(x, '2026-12', HOY)).toMatchObject({ base: 207_400, queda: 57_400, estado: 'bien' });
    // Si sale más de lo que había, se dice por cuánto. Un mes nuevo ya tiene plata, sin anotar nada.
    expect(marcha(ponerMovimiento(x, mov('gasto', 100_000, 'Otros', '2026-12-03')), '2026-12', HOY)).toMatchObject({ queda: -42_600, estado: 'pasado' });
    expect(marcha(x, '2027-01', '2027-01-01')).toMatchObject({ base: 57_400, parte: 1, estado: 'bien' });
    // Los saldos puestos cuentan desde el mes en que se pusieron, y el final de uno es el comienzo del otro.
    const y = ajustarSaldo(x, 'principal', 500_000, HOY);
    expect(marcha(y, '2026-12', HOY)).toMatchObject({ queda: 500_000, quedo: 500_000, balance: -150_000 });
    const [dic, ene] = ultimosMeses(y, '2027-01', 2);
    expect([dic.quedo, ene.empezo]).toEqual([500_000, 500_000]);
  });
  it('con un tope, se mide contra el tope y no contra lo que entró', () => {
    expect(marcha(ponerTope(d, 1_500_000), '2026-12', HOY)).toMatchObject({ base: 1_500_000, queda: 300_000, conTope: true, alDia: 33_300, balance: 1_800_000 });
    expect(marcha(ponerTope(d, 1_000_000), '2026-12', HOY)).toMatchObject({ queda: -200_000, parte: 0, estado: 'pasado', alDia: null });
    // El mes que empieza tiene el tope completo. Uno sin nada anotado, de antes o de después, no.
    expect(marcha(ponerTope(con(), 500), '2026-12', HOY)).toMatchObject({ queda: 500, parte: 1, estado: 'bien' });
    expect(['2026-03', '2027-01'].map((mes) => marcha(ponerTope(d, 500), mes, HOY).estado)).toEqual(['vacio', 'vacio']);
  });
  it('lo que hay hoy cuadra con lo de antes, los saldos que se pusieron y lo del mes', () => {
    const cuadra = (x: typeof d) => {
      const [l, m] = [loQueHay(x, HOY), marcha(x, '2026-12', HOY)];
      expect(l.antes + l.ajustes + m.balance - l.despues).toBe(l.hay);
      return l;
    };
    expect(cuadra(d)).toEqual({ hay: 400_000, antes: -1_400_000, ajustes: 0, despues: 0 });
    // Un saldo puesto no es ingreso, y lo de después de hoy todavía no está.
    const conSaldo = ajustarSaldo(d, 'principal', 2_500_000, HOY);
    expect(cuadra(conSaldo)).toMatchObject({ hay: 2_500_000, ajustes: 2_100_000 });
    expect(cuadra(ponerMovimiento(conSaldo, mov('gasto', 50_000, 'Mercado', '2026-12-31')))).toMatchObject({ hay: 2_500_000, despues: -50_000 });
  });
  it('dice de dónde sale y a dónde llega la plata, cada cosa por su lado', () => {
    const l = ponerMovimiento(d, mov('ingreso', 1_000_000, 'Vivienda', '2026-12-10')).movimientos.filter((m) => m.fecha.startsWith('2026-12'));
    expect(porCategoria(l).map((x) => [x.categoria, x.monto])).toEqual([['Vivienda', 1_000_000], ['Mercado', 200_000]]);
    expect(porCategoria(l, 'ingreso')).toEqual([{ categoria: 'Salario', monto: 3_000_000, parte: 0.75 }, { categoria: 'Vivienda', monto: 1_000_000, parte: 0.25 }]);
  });
  it('sin saber cuánto había, no inventa cuánto queda', () => {
    expect(marcha(d, '2026-11', HOY)).toMatchObject({ estado: 'sinbase', base: -100_000, alDia: null, dias: 0 });
    expect(marcha(d, '2027-01', HOY)).toMatchObject({ estado: 'vacio' });
  });
  it('compara con el mes anterior al mismo día', () => {
    expect(contraElAnterior(d, '2026-12', HOY)).toEqual({ va: 1_200_000, iba: 900_000, diferencia: 300_000, dia: 23 });
    expect(contraElAnterior(d, '2026-11', HOY)).toEqual({ va: 1_300_000, iba: 100_000, diferencia: 1_200_000, dia: 30 });
    expect(contraElAnterior(d, '2026-10', HOY)).toBeNull();
    expect(acumulado(d, '2026-11').at(-1)).toBe(1_300_000);
  });
  it('promedia solo los meses en que ya se anotaba', () => {
    // En octubre se empezó el 31: ese día solo no dice cuánto se gasta en un mes.
    expect(promedio(d, '2026-12')).toBe(1_300_000);
    expect(promedio(d, '2026-12', 'Mercado')).toBe(400_000);
    const desdeElComienzo = ponerMovimiento(d, mov('gasto', 100_000, 'Mercado', '2026-10-02'));
    expect(promedio(desdeElComienzo, '2026-12')).toBe(750_000);
    expect(promedio(d, '2026-11')).toBeNull();
    expect(promedio(d, '2026-10')).toBeNull();
    expect(promedio(ponerMovimiento(d, mov('ingreso', 2_600_000, 'Salario', '2026-11-01')), '2026-12', 'Salario', 'ingreso')).toBe(2_600_000);
    expect(historia(d, 'gasto', 'Mercado', '2026-12', 3)).toEqual([{ mes: '2026-10', monto: 100_000 }, { mes: '2026-11', monto: 400_000 }, { mes: '2026-12', monto: 200_000 }]);
  });
  it('propone límites redondos que alcancen', () => {
    expect([1, 12_300, 250_000, 251_000, 730_000, 2_010_000].map(redondo)).toEqual([5_000, 15_000, 250_000, 260_000, 750_000, 2_100_000]);
  });
  it('sabe cuántos días tiene cada mes', () => {
    expect(['2026-02', '2028-02', '2026-04', '2026-12'].map(diasDelMes)).toEqual([28, 29, 30, 31]);
  });
});

describe('anotar con menos toques', () => {
  const bus = (fecha: string) => mov('gasto', 2_950, 'Transporte', fecha, { nota: 'Bus' });
  const d = con({
    movimientos: [bus('2026-12-01'), bus('2026-12-10'), { ...bus('2026-12-15'), nota: 'bus' }, mov('gasto', 9_000, 'Transporte', HOY, { nota: 'Taxi' }), mov('gasto', 5, 'Ropa', '2025-01-01')],
  });
  it('pone de primeras las categorías que más se usan', () => {
    expect(porUso(d, 'gasto', HOY).slice(0, 3)).toEqual(['Transporte', 'Mercado', 'Restaurantes']);
    expect(porUso(d, 'gasto', HOY)).toHaveLength(d.categorias.gasto.length);
  });
  it('recuerda las notas de cada categoría', () => {
    expect(notasPara(d, 'gasto', 'Transporte', '', HOY)).toEqual(['bus', 'Taxi']);
    expect(notasPara(d, 'gasto', 'Transporte', 'ta', HOY)).toEqual(['Taxi']);
    expect(notasPara(d, 'gasto', 'Transporte', 'taxi', HOY)).toEqual([]);
  });
  it('ofrece repetir lo que se anota igual una y otra vez', () => {
    expect(loDeSiempre(d, 'gasto', HOY).map((m) => [m.nota, m.monto])).toEqual([['bus', 2_950]]);
    expect(loDeSiempre(d, 'ingreso', HOY)).toEqual([]);
  });
});

describe('cambiar categorías', () => {
  const d = ponerApariencia(
    ponerLimite(ponerLimite(con({ movimientos: [mov('gasto', 5, 'Ropa', HOY), mov('ingreso', 7, 'Otros', HOY)], fijos: [fijo({ categoria: 'Ropa' })] }), 'Ropa', 100), 'Salud', 50),
    'gasto', 'Ropa', { color: 'rojo' },
  );
  it('el nombre cambia en todas partes y sigue en su lugar', () => {
    const x = renombrarCategoria(d, 'gasto', 'Ropa', '  Ropa y  zapatos ');
    expect(x.movimientos[0].categoria).toBe('Ropa y zapatos');
    expect(x.fijos[0].categoria).toBe('Ropa y zapatos');
    expect(x.categorias.gasto.indexOf('Ropa y zapatos')).toBe(d.categorias.gasto.indexOf('Ropa'));
    expect(Object.entries(x.presupuestos)).toEqual([['Ropa y zapatos', 100], ['Salud', 50]]);
    expect(x.apariencia.gasto).toEqual({ 'Ropa y zapatos': { color: 'rojo' } });
    expect(sinCambio(x, d, x)).toEqual(d);
  });
  it('si ya existe, se unen y los límites se suman', () => {
    const x = renombrarCategoria(d, 'gasto', 'Ropa', 'salud');
    expect(x.movimientos[0].categoria).toBe('Salud');
    expect(x.presupuestos).toEqual({ Salud: 150 });
    expect(x.categorias.gasto).not.toContain('Ropa');
    expect(sinCambio(x, d, x)).toEqual(d);
  });
  it('gastos e ingresos van por aparte', () => {
    const x = renombrarCategoria(d, 'gasto', 'Otros', 'Varios');
    expect(x.movimientos[1].categoria).toBe('Otros');
    expect(x.categorias.ingreso).toContain('Otros');
    expect(renombrarCategoria(d, 'gasto', 'Ropa', 'Ropa')).toBe(d);
  });
});

describe('pagar una deuda y anotarlo como gasto', () => {
  const d = con({ deudas: [{ id: 'd', nombre: 'Banco', tipo: 'debo', monto: 500, nota: '', abonos: [] }] });
  const gasto = mov('gasto', 100, 'Otros', HOY, { id: 'g', nota: 'Pago a Banco' });
  const x = abonar(d, 'd', { fecha: HOY, monto: 100, mov: 'g' }, undefined, gasto);
  it('quedan los dos y van juntos', () => {
    expect([x.movimientos.length, x.deudas[0].abonos.length]).toEqual([1, 1]);
    expect(ponerMovimiento(x, { ...gasto, monto: 70, fecha: '2026-12-20' }).deudas[0].abonos).toEqual([{ fecha: '2026-12-20', monto: 70, mov: 'g' }]);
    expect(abonar(x, 'd', { fecha: HOY, monto: 40, mov: 'g' }, 0).movimientos[0]).toMatchObject({ monto: 40 });
    expect(quitarMovimiento(x, 'g')).toEqual(d);
    expect(abonar(x, 'd', null, 0)).toEqual(d);
    expect(sinCambio(x, d, x)).toEqual(d);
  });
});

describe('deshacer', () => {
  it('devuelve solo lo que cambió: lo que se anotó después se queda', () => {
    const antes = con({ movimientos: [mov('gasto', 1, 'Mercado', HOY, { id: 'a' }), mov('gasto', 2, 'Mercado', HOY, { id: 'b' }), mov('gasto', 3, 'Mercado', HOY, { id: 'c' })] });
    const despues = quitarMovimiento(ponerMovimiento(antes, { ...antes.movimientos[0], monto: 10 }), 'b');
    const otro = mov('gasto', 4, 'Ropa', HOY, { id: 'z' });
    // Entretanto se guardó y se leyó otra vez: ya no son los mismos objetos.
    const ahora = ponerTope(ponerMovimiento(leerFinanzas(structuredClone(despues)).datos, otro), 77);
    const x = sinCambio(ahora, antes, despues);
    expect(x.movimientos.map((m) => [m.id, m.monto])).toEqual([['a', 1], ['b', 2], ['c', 3], ['z', 4]]);
    expect(x.tope).toBe(77);
    expect(sinCambio(ponerTope(antes, 5), antes, ponerTope(antes, 5))).toEqual(antes);
  });
  it('un traslado se quita y vuelve', () => {
    const d = ponerTraslado(conCuentas, { id: 'u', fecha: HOY, monto: 9, de: FUERA, a: 'nequi', nota: '' });
    expect(sinCambio(d, conCuentas, d)).toEqual(conCuentas);
  });
});

it('los totales siguen contando todas las fechas, como en Mis Finanzas', () => {
  expect(totales(ponerMovimiento(conCuentas, mov('gasto', 100, 'Ropa', '2027-05-01')))).toMatchObject({ saldo: 600, cuentas: 2, fijos: 0 });
});
