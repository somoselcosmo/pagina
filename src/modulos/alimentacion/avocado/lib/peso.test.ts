import { describe, expect, it } from 'vitest';
import { escalaPeso, listaPesos, pesosRecientes, ultimoPeso } from './peso';

describe('registro de peso', () => {
  const pesos = { '2026-12-15': 79.2, '2026-09-01': 76, '2026-12-01': 78.5 };

  it('ordena del más viejo al más nuevo y sabe cuál es el último', () => {
    expect(listaPesos(pesos).map((r) => r.fecha)).toEqual(['2026-09-01', '2026-12-01', '2026-12-15']);
    expect(ultimoPeso(listaPesos(pesos), '2026-12-22')).toEqual({ fecha: '2026-12-15', kg: 79.2 });
    expect(ultimoPeso([], '2026-12-22')).toBeUndefined();
  });

  it('un peso con fecha futura no le gana al de hoy', () => {
    const lista = listaPesos({ ...pesos, '2027-01-10': 90 });
    expect(ultimoPeso(lista, '2026-12-22')?.kg).toBe(79.2);
    expect(ultimoPeso(listaPesos({ '2027-01-10': 90 }), '2026-12-22')?.kg).toBe(90);
  });

  it('la gráfica toma los últimos 90 días', () => {
    expect(pesosRecientes(listaPesos(pesos), '2026-12-22').map((r) => r.fecha)).toEqual(['2026-12-01', '2026-12-15']);
  });

  it('el eje usa números redondos y deja aire arriba y abajo', () => {
    expect(escalaPeso([78.5, 80.1])).toEqual({ desde: 78.5, hasta: 80.5, marcas: [78.5, 79, 79.5, 80, 80.5] });
    expect(escalaPeso([78.5, 78.5])).toEqual({ desde: 78, hasta: 79, marcas: [78, 78.5, 79] });
    expect(escalaPeso([78.6, 78.9]).marcas).toEqual([78, 78.5, 79, 79.5]);
    expect(escalaPeso([70, 80]).marcas).toEqual([70, 75, 80]);
  });
});
