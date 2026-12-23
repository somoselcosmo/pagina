import { describe, expect, it } from 'vitest';
import { alternarToma, racha } from './suplementos';

describe('suplementos', () => {
  it('marcar y desmarcar; un día vacío no se guarda', () => {
    const t1 = alternarToma({}, '2026-12-22', 'c');
    expect(t1).toEqual({ '2026-12-22': ['c'] });
    expect(alternarToma(t1, '2026-12-22', 'v')).toEqual({ '2026-12-22': ['c', 'v'] });
    expect(alternarToma(t1, '2026-12-22', 'c')).toEqual({});
  });

  it('cuenta los días seguidos hasta hoy, o hasta ayer si hoy aún no se marca', () => {
    const tomas = { '2026-12-19': ['c'], '2026-12-20': ['c'], '2026-12-21': ['c', 'v'] };
    expect(racha(tomas, 'c', '2026-12-22')).toBe(3);
    expect(racha({ ...tomas, '2026-12-22': ['c'] }, 'c', '2026-12-22')).toBe(4);
    expect(racha(tomas, 'v', '2026-12-22')).toBe(1);
    expect(racha(tomas, 'c', '2026-12-24')).toBe(0);
    expect(racha({}, 'c', '2026-12-22')).toBe(0);
  });

  it('la racha cruza el cambio de mes y de año', () => {
    const tomas = { '2026-12-31': ['c'], '2027-01-01': ['c'] };
    expect(racha(tomas, 'c', '2027-01-01')).toBe(2);
  });
});
