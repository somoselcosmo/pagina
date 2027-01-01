import type { Colgado } from '../cartelera';
import { alcanza, loQuePide } from '../dormir';
import { elDe } from '../ejercicio';
import { conPlan } from './cambios';
import { cumplido, planEn } from './cuentas';
import type { DatosHabitos, Habito } from './tipos';

/*
 * Lo que se marca solo. Se mira la cartelera y se guarda aquí lo que se vio: así, si el otro módulo se quita, lo que ya se
 * cumplió no se pierde. Nunca se toca lo del otro módulo.
 */

/** Un vaso, como en Alimentación. */
const ML_VASO = 250;

/** Lo que no está, o es null, ningún módulo lo lleva. */
export type EnLaCartelera = { [T in 'agua' | 'ejercicio' | 'movimientos' | 'noches' | 'metaDeSueno']?: Colgado<T> };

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

/** Lo que pide el hábito de dormir, según su nombre y la meta de Salud. Si cambió, cambia desde hoy: las noches de antes se miden como eran. */
const conLoQuePide = (h: Habito, meta: EnLaCartelera['metaDeSueno'], hoy: string) => (h.solo === 'sueno' && !h.hasta && meta?.[0] ? conPlan(h, hoy, { pide: loQuePide(h.nombre, meta[0]) }) : h);

/** Las noches que alcanzaron para un hábito, en el día en que se despertó. */
function deSueno(h: Habito, noches: NonNullable<Colgado<'noches'>>) {
  const dias = new Map<string, number>();
  for (const n of noches) {
    const pide = planEn(h, n.fecha)?.pide;
    if (pide && alcanza(n, pide)) dias.set(n.fecha, 1);
  }
  return dias;
}

/** Los de dormir que ese día ya no se pueden cumplir: la noche está anotada, y no alcanzó. */
export const yaNoAlcanza = (d: DatosHabitos, noches: Colgado<'noches'>, fecha: string): ReadonlySet<string> =>
  new Set(noches?.some((n) => n.fecha === fecha) ? d.habitos.filter((h) => h.solo === 'sueno' && !cumplido(h, fecha)).map((h) => h.id) : []);

/** Pone al día lo que se marca solo. Si nada cambió, devuelve los mismos datos. */
export function conLoVisto(d: DatosHabitos, { agua, ejercicio, movimientos, noches, metaDeSueno }: EnLaCartelera, hoy: string): DatosHabitos {
  if (!d.habitos.some((h) => h.solo)) return d;
  /** Cuánto hay en cada día. null: ningún módulo lo lleva. */
  const deTodos = {
    agua: agua && new Map(agua.map((a) => [a.fecha, Math.floor(a.ml / ML_VASO)])),
    gastos: movimientos && new Map(movimientos.map((m) => [m.fecha, 1])),
  };
  /** El primer día en que hay algo allá. */
  const empieza = (l?: Colgado<'agua' | 'ejercicio' | 'movimientos' | 'noches'>) => (l ?? []).reduce((a, { fecha }) => (a < fecha ? a : fecha), hoy);
  const primeros = { agua: empieza(agua), ejercicio: empieza(ejercicio), gastos: empieza(movimientos), sueno: empieza(noches) };
  const habitos = d.habitos.map((x) => {
    const h = conLoQuePide(x, metaDeSueno, hoy);
    const dias = h.solo === 'ejercicio' ? ejercicio && deEjercicio(h, ejercicio) : h.solo === 'sueno' ? noches && deSueno(h, noches) : h.solo && deTodos[h.solo];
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
