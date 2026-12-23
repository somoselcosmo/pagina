import { describe, expect, it } from 'vitest';
import { calcularMeta, edad, kilosAlMes, tmb } from './calculos';
import type { Perfil } from './tipos';

const hoy = new Date(2026, 11, 21);

describe('edad', () => {
  it('cuenta años cumplidos', () => {
    expect(edad('1998-12-21', hoy)).toBe(28);
    expect(edad('1998-12-22', hoy)).toBe(27);
  });
});

describe('tmb', () => {
  it('Mifflin-St Jeor', () => {
    expect(tmb('hombre', 80, 175, 28)).toBeCloseTo(1758.75);
    expect(tmb('mujer', 60, 160, 30)).toBeCloseTo(1289);
  });
});

describe('calcularMeta', () => {
  const base: Perfil = {
    nombre: 'Prueba', sexo: 'hombre', nacimiento: '1998-01-01', alturaCm: 175,
    pesoKg: 80, actividad: 'moderado', objetivo: 'bajar',
  };

  it('ejemplo de las notas (bajar grasa)', () => {
    const m = calcularMeta(base, hoy);
    expect(m.kcal).toBe(2181);
    expect(m.proteinasG).toBe(144);
    expect(m.grasasG).toBe(61);
    expect(m.carbohidratosG).toBe(265);
  });

  it('subir de peso suma 10 % (despacio, si no se escoge ritmo)', () => {
    const m = calcularMeta({ ...base, objetivo: 'subir' }, hoy);
    expect(m.kcal).toBe(Math.round(m.gasto * 1.1));
    expect(calcularMeta({ ...base, objetivo: 'subir', ritmo: 'despacio' }, hoy).kcal).toBe(m.kcal);
  });

  it('subir más rápido suma 20 %', () => {
    const m = calcularMeta({ ...base, objetivo: 'subir', ritmo: 'rapido' }, hoy);
    expect(m.kcal).toBe(Math.round(m.gasto * 1.2));
  });

  it('el ritmo solo cuenta al subir', () => {
    expect(calcularMeta({ ...base, ritmo: 'rapido' }, hoy).kcal).toBe(calcularMeta(base, hoy).kcal);
    expect(calcularMeta({ ...base, objetivo: 'mantener', ritmo: 'rapido' }, hoy).kcal).toBe(calcularMeta(base, hoy).gasto);
  });

  it('kilos al mes, más o menos', () => {
    expect(kilosAlMes(270)).toBe(1);
    expect(kilosAlMes(540)).toBe(2);
    expect(kilosAlMes(400)).toBe(1.5);
    expect(kilosAlMes(100)).toBe(0.5);
  });

  it('nunca baja del mínimo de seguridad', () => {
    const m = calcularMeta({ ...base, sexo: 'mujer', pesoKg: 45, alturaCm: 150, actividad: 'sedentario' }, hoy);
    expect(m.kcal).toBe(1200);
  });

  it('respeta la meta manual', () => {
    expect(calcularMeta({ ...base, metaManualKcal: 2500 }, hoy).kcal).toBe(2500);
  });
});
