import type { Colgado } from '../cartelera';
import type { DatosHabitos, Habito } from './tipos';

/*
 * Lo que se marca solo. Se mira la cartelera y se guarda aquí lo que se vio: así, si el otro módulo se quita, lo que ya se
 * cumplió no se pierde. Nunca se toca lo del otro módulo.
 */

/** Un vaso, como en Alimentación. */
const ML_VASO = 250;

export interface EnLaCartelera {
  agua: Colgado<'agua'>;
  movimientos: Colgado<'movimientos'>;
}

/** Cuánto hay en cada día. null: ningún módulo lo lleva. */
function porDia({ agua, movimientos }: EnLaCartelera): Record<Exclude<Habito['solo'], ''>, Map<string, number> | null> {
  return {
    agua: agua && new Map(agua.map((a) => [a.fecha, Math.floor(a.ml / ML_VASO)])),
    gastos: movimientos && new Map(movimientos.map((m) => [m.fecha, 1])),
  };
}

/** Pone al día lo que se marca solo. Si nada cambió, devuelve los mismos datos. */
export function conLoVisto(d: DatosHabitos, cartelera: EnLaCartelera, hoy: string): DatosHabitos {
  if (!d.habitos.some((h) => h.solo)) return d;
  const hay = porDia(cartelera);
  const habitos = d.habitos.map((h) => {
    const dias = h.solo && hay[h.solo];
    if (!dias || h.hasta) return h;
    const primero = [...dias.keys()].reduce((a, b) => (a < b ? a : b), hoy);
    // Desde lo primero que hay allá, manda lo de allá: si se corrigió, aquí también. Lo de antes de eso se queda como se vio.
    const vistos = Object.fromEntries([
      ...Object.entries(h.vistos).filter(([fecha]) => fecha < primero),
      ...[...dias].filter(([fecha, n]) => n > 0 && fecha >= h.planes[0].desde && fecha <= hoy),
    ]);
    const eran = Object.keys(h.vistos);
    const igual = eran.length === Object.keys(vistos).length && eran.every((f) => h.vistos[f] === vistos[f]);
    return igual ? h : { ...h, vistos };
  });
  return habitos.some((h, i) => h !== d.habitos[i]) ? { ...d, habitos } : d;
}
