import { describe, expect, it } from 'vitest';
import { ajustarCifra } from '../src/base/cifra';
import {
  deFechaAFecha, diaCercano, diaCorto, diasEntre, esFecha, fechaCercana, fechaCorta, inicialDia, mesDe, mesEnFrase, mesesEntre, momento, nombreDia, nombreMes, saludo, semanaDe,
  sumarDias, sumarMeses,
} from '../src/base/fechas';
import { compacto, conPuntos, conSigno, cuantos, dinero, enLista, leerMonto, limpiar, minuscula, porciento, sinTildes } from '../src/base/formato';

/** El espacio de «$ 1.000» es de los que no se parten; aquí se compara como uno normal. */
const plano = (t: string) => t.replace(/\s/g, ' ');

describe('fechas', () => {
  it('la semana va de lunes a domingo, también cuando cambia el mes o el año', () => {
    const semana = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
    for (const dia of semana) expect(semanaDe(dia)).toEqual(semana);
    expect(semana.map(inicialDia).join('')).toBe('LMMJVSD');
  });
  it('suma y resta días pasando de mes, de año y por febrero', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(sumarDias('2026-03-01', -1)).toBe('2026-02-28');
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29');
  });
  it('suma y resta meses', () => {
    expect(sumarMeses('2026-12', 1)).toBe('2027-01');
    expect(sumarMeses('2026-01', -1)).toBe('2025-12');
    expect(sumarMeses('2026-05', -12)).toBe('2025-05');
  });
  it('cuenta meses y días entre fechas', () => {
    expect(mesesEntre('2026-11', '2027-01')).toBe(2);
    expect(mesesEntre('2027-01', '2026-11')).toBe(-2);
    expect(diasEntre('2026-12-01', '2027-01-01')).toBe(31);
    expect(diasEntre('2026-12-22', '2026-12-20')).toBe(-2);
  });
  it('escribe las fechas como se dicen', () => {
    expect(mesDe('2026-12-22')).toBe('2026-12');
    expect(nombreMes('2026-12')).toBe('Diciembre de 2026');
    expect(mesEnFrase('2026-12', '2026-12-22')).toBe('diciembre');
    expect(mesEnFrase('2025-12', '2026-12-22')).toBe('diciembre de 2025');
    expect(nombreDia('2026-12-22')).toBe('Martes, 22 de diciembre');
    expect(diaCercano('2026-12-22', '2026-12-22')).toBe('Hoy');
    expect(diaCercano('2026-12-21', '2026-12-22')).toBe('Ayer');
    expect(diaCercano('2026-12-20', '2026-12-22')).toBe('Domingo, 20 de diciembre');
    expect(fechaCercana('2026-12-21', '2026-12-22')).toBe('Ayer');
    expect(fechaCercana('2026-12-19', '2026-12-22')).toBe('19 de diciembre');
    expect(fechaCorta('2025-03-04', '2026-12-22')).toBe('4 de marzo de 2025');
    expect(diaCorto('2026-12-02')).toBe('2 dic');
    expect(deFechaAFecha('2026-10-03', '2026-12-22', '2026-12-22')).toBe('3 de octubre a 22 de diciembre');
    expect(deFechaAFecha('2025-10-03', '2025-10-03', '2026-12-22')).toBe('3 de octubre de 2025');
  });
  it('escribe la hora de una copia', () => {
    const tarde = new Date(2026, 11, 22, 15, 5).toISOString();
    expect(momento(tarde, '2026-12-22')).toBe('22 de diciembre, 3:05 p. m.');
    const medianoche = new Date(2026, 11, 22, 0, 9).toISOString();
    expect(momento(medianoche, '2026-12-22')).toBe('22 de diciembre, 12:09 a. m.');
    expect(momento('no es fecha', '2026-12-22')).toBe('');
  });
  it('saluda según la hora', () => {
    const a = (hora: number) => saludo(new Date(2026, 11, 22, hora, 59));
    expect([0, 4, 5, 11, 12, 18, 19, 23].map(a)).toEqual([
      'Buenas noches', 'Buenas noches', 'Buenos días', 'Buenos días', 'Buenas tardes', 'Buenas tardes', 'Buenas noches', 'Buenas noches',
    ]);
  });
  it('reconoce una fecha bien escrita', () => {
    expect(esFecha('2026-12-22')).toBe(true);
    for (const x of ['22/12/2026', '2026-1-2', '', null, 20261222]) expect(esFecha(x)).toBe(false);
  });
});

describe('plata y textos', () => {
  it('escribe pesos con puntos y con el signo adelante', () => {
    expect(plano(dinero(1234567))).toBe('$ 1.234.567');
    expect(plano(dinero(0))).toBe('$ 0');
    expect(plano(dinero(-5000))).toBe('−$ 5.000');
    expect(plano(dinero(-0.2))).toBe('$ 0');
    expect(plano(conSigno(5000))).toBe('+$ 5.000');
    expect(plano(conSigno(-5000))).toBe('−$ 5.000');
    expect(plano(conSigno(0))).toBe('$ 0');
  });
  it('lee lo que se escribe en un campo de plata', () => {
    expect(leerMonto('45.000')).toBe(45000);
    expect(leerMonto('$ 1.250.000 ')).toBe(1250000);
    expect(leerMonto('')).toBe(0);
    expect(leerMonto('abc')).toBe(0);
    expect(leerMonto('12345678901234567')).toBe(1234567890123); // hasta 13 cifras
    expect(conPuntos(1234567890123)).toBe('1.234.567.890.123');
    expect(conPuntos(0)).toBe('');
  });
  it('acorta los números del eje de la gráfica', () => {
    expect(plano(compacto(500000))).toBe('500 mil');
    expect(plano(compacto(2500000))).toBe('2,5 M');
  });
  it('arma frases', () => {
    expect(cuantos(1, 'movimiento', 'movimientos')).toBe('1 movimiento');
    expect(cuantos(1200, 'movimiento', 'movimientos')).toBe('1.200 movimientos');
    expect(enLista([])).toBe('');
    expect(enLista(['a', 'b', 'c'])).toBe('a, b y c');
    expect(enLista(['arroz', 'hígado'])).toBe('arroz e hígado');
    expect(enLista(['limonada', 'hielo'])).toBe('limonada y hielo');
    expect(minuscula('Ñame cocido')).toBe('ñame cocido');
    expect(minuscula('BBQ')).toBe('BBQ');
    expect(porciento(0.856)).toBe('86 %');
    expect(sinTildes('  EducaciÓn ')).toBe('educacion');
    expect(limpiar('  Fondo   de viaje ')).toBe('Fondo de viaje');
  });
});

describe('el saldo grande siempre cabe', () => {
  it('se estira cuando es corto y se aprieta cuando es largo', () => {
    const corto = ajustarCifra('$ 45.000', 328, 60);
    const largo = ajustarCifra('$ 1.234.567.890', 328, 60);
    expect(corto).toEqual({ tamano: 60, estirado: 125 });
    expect(largo.estirado).toBeLessThan(corto.estirado);
  });
  it('si ni apretado cabe, se achica en vez de salirse', () => {
    const enorme = ajustarCifra('−$ 9.999.999.999.999', 288, 60);
    expect(enorme.estirado).toBe(62);
    expect(enorme.tamano).toBeLessThan(60);
    expect(enorme.tamano).toBeGreaterThan(24);
  });
  it('nunca se queda sin tamaño, ni siquiera sin saber el ancho', () => {
    expect(ajustarCifra('$ 0', 0, 60).tamano).toBe(60);
    for (let ancho = 200; ancho < 560; ancho += 7) {
      const a = ajustarCifra('−$ 12.345.678', ancho, 60);
      expect(a.estirado).toBeGreaterThanOrEqual(62);
      expect(a.estirado).toBeLessThanOrEqual(125);
    }
  });
});
