import type { Colgado } from '../cartelera';
import { elDe } from '../ejercicio';
import type { DatosHabitos, Habito } from './tipos';

/*
 * Lo que se marca solo. Se mira la cartelera y se guarda aquí lo que se vio: así, si el otro módulo se quita, lo que ya se
 * cumplió no se pierde. Nunca se toca lo del otro módulo.
 */

/** Un vaso, como en Alimentación. */
const ML_VASO = 250;

export interface EnLaCartelera {
  agua: Colgado<'agua'>;
  ejercicio: Colgado<'ejercicio'>;
  movimientos: Colgado<'movimientos'>;
}

/** Con qué id le pide un hábito a Salud que anote su ejercicio de un día. */
export const idAlla = (id: string, fecha: string) => `${id} ${fecha}`;

/** Los días en que se hizo el ejercicio de un hábito: 1 si solo está lo que él mismo anotó, y se puede devolver con un toque; 2 si se anotó allá. */
function deEjercicio({ id, nombre }: Habito, hechos: NonNullable<Colgado<'ejercicio'>>) {
  const { que, cualquiera } = elDe(nombre);
  const dias = new Map<string, number>();
  for (const x of hechos) {
    const suyo = x.id === idAlla(id, x.fecha);
    if (suyo || cualquiera || (que !== 'otro' && x.que === que)) dias.set(x.fecha, suyo && x.deHabito && dias.get(x.fecha) !== 2 ? 1 : 2);
  }
  return dias;
}

/** Pone al día lo que se marca solo. Si nada cambió, devuelve los mismos datos. */
export function conLoVisto(d: DatosHabitos, { agua, ejercicio, movimientos }: EnLaCartelera, hoy: string): DatosHabitos {
  if (!d.habitos.some((h) => h.solo)) return d;
  /** Cuánto hay en cada día. null: ningún módulo lo lleva. */
  const deTodos = {
    agua: agua && new Map(agua.map((a) => [a.fecha, Math.floor(a.ml / ML_VASO)])),
    gastos: movimientos && new Map(movimientos.map((m) => [m.fecha, 1])),
  };
  /** El primer día en que hay algo allá. */
  const empieza = (l: Colgado<'agua' | 'ejercicio' | 'movimientos'>) => (l ?? []).reduce((a, { fecha }) => (a < fecha ? a : fecha), hoy);
  const primeros = { agua: empieza(agua), ejercicio: empieza(ejercicio), gastos: empieza(movimientos) };
  const habitos = d.habitos.map((h) => {
    const dias = h.solo === 'ejercicio' ? ejercicio && deEjercicio(h, ejercicio) : h.solo && deTodos[h.solo];
    if (!h.solo || !dias || h.hasta) return h;
    const primero = primeros[h.solo];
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
