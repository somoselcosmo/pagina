import { describe, expect, it } from 'vitest';
import { entero, fraccion, textoPorcion } from './formato';
import { diasDelMes, diasSemana, haceCuanto, inicioSemana, saludo } from './fechas';
import { calcularMeta, REPARTO_COMIDAS } from './calculos';

describe('formato', () => {
  it('fracciones', () => {
    expect(fraccion(1)).toBe('1');
    expect(fraccion(0.5)).toBe('½');
    expect(fraccion(1.5)).toBe('1½');
    expect(fraccion(2.25)).toBe('2¼');
    expect(fraccion(1.3)).toBe('1,3');
  });
  it('texto de porción', () => {
    expect(textoPorcion('arepa mediana', 1, 60)).toBe('arepa mediana (60 g)');
    expect(textoPorcion('arepa mediana', 1.5, 90)).toBe('arepa mediana × 1½ (90 g)');
    expect(textoPorcion('g', 500, 500)).toBe('500 g');
  });
  it('miles con punto', () => {
    expect(entero(2658.4)).toBe('2.658');
  });
});

describe('fechas', () => {
  it('semana de lunes a domingo', () => {
    expect(inicioSemana('2026-12-21')).toBe('2026-12-21'); // lunes
    expect(inicioSemana('2026-12-27')).toBe('2026-12-21'); // domingo
    expect(diasSemana('2026-12-31')[0]).toBe('2026-12-28');
    expect(diasSemana('2026-12-31')[6]).toBe('2027-01-03');
  });
  it('días del mes', () => {
    expect(diasDelMes(1, 2024)).toBe(29);
    expect(diasDelMes(1, 2026)).toBe(28);
    expect(diasDelMes(11, 2026)).toBe(31);
  });
  it('saludo según la hora', () => {
    expect(saludo(7)).toBe('Buenos días');
    expect(saludo(15)).toBe('Buenas tardes');
    expect(saludo(22)).toBe('Buenas noches');
    expect(saludo(2)).toBe('Buenas noches');
  });
  it('hace cuánto', () => {
    const ahora = new Date(2026, 11, 21, 10);
    expect(haceCuanto(new Date(2026, 11, 21, 8).toISOString(), ahora)).toBe('hoy');
    expect(haceCuanto(new Date(2026, 11, 20, 23).toISOString(), ahora)).toBe('ayer');
    expect(haceCuanto(new Date(2026, 11, 14, 9).toISOString(), ahora)).toBe('hace 7 días');
  });
});

describe('meta', () => {
  it('el reparto por comidas suma 100 %', () => {
    expect(Object.values(REPARTO_COMIDAS).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
  it('explica de dónde sale la meta', () => {
    const m = calcularMeta({ nombre: 'x', sexo: 'mujer', nacimiento: '1990-01-01', alturaCm: 150, pesoKg: 45, actividad: 'sedentario', objetivo: 'bajar' }, new Date(2026, 11, 21));
    expect(m.minimoAplicado).toBe(true);
    expect(m.manual).toBe(false);
    expect(m.calculadaKcal).toBe(1200);
  });
});
