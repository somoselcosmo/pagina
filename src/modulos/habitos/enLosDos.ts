import { useCallback } from 'react';
import { hoyISO } from '../../base/fechas';
import { useGuardar } from '../../piezas/avisos';
import { useCartelera, verCartelera, type Colgado } from '../cartelera';
import { deDormir } from '../dormir';
import { encargar, hayQuien, useHayQuien } from '../encargos';
import { quedoAlla } from './cambios';
import type { Cambiar } from './contexto';
import { cuantoLleva, planEn, seMarcoSolo } from './cuentas';
import { habitos } from './datos';
import { elDe } from '../ejercicio';
import type { DatosHabitos, Habito, Solo } from './tipos';
import { conLoVisto, idAlla } from './vistos';

/*
 * Lo que se marca aquí o en otro módulo, y es una sola cuenta: la del otro. El agua es la de Alimentación, y el ejercicio
 * y las noches, los de Salud. Lo que se toca en Hábitos se le encarga a él. Si no está agregado, o en un día de antes de sembrarlo, se
 * guarda aquí como lo de cualquier hábito.
 */

type EnDos = 'agua' | 'ejercicio';
const enDos = (solo: Solo): solo is EnDos => solo === 'agua' || solo === 'ejercicio';
const vaAlla = (h: Habito, fecha: string) => enDos(h.solo) && fecha >= h.planes[0].desde && hayQuien(h.solo);

/** Cada toque cuenta desde lo que dejó el anterior, por seguidos que vayan. */
let cola: Promise<unknown> = Promise.resolve();

export function anotarAlla(id: string, fecha: string, hacer: (d: DatosHabitos) => DatosHabitos): Promise<unknown> {
  const este = cola.then(() => {
    const ahora = conLoVisto(habitos.valor(), { agua: verCartelera('agua'), ejercicio: verCartelera('ejercicio') }, hoyISO());
    const veces = hacer(ahora).habitos.find((h) => h.id === id)?.hechos[fecha] ?? 0;
    const h = ahora.habitos.find((x) => x.id === id);
    if (h?.solo !== 'ejercicio') return encargar(habitos, (d) => quedoAlla(d, id, fecha, veces), 'agua', { id: fecha, fecha, vasos: veces });
    // Lo que se anotó allá, allá se corrige.
    if (seMarcoSolo(h, fecha) && cuantoLleva(h, fecha) > 1) return;
    const { que, min } = elDe(h.nombre);
    return encargar(habitos, (d) => quedoAlla(d, id, fecha, Math.min(1, veces)), 'ejercicio', { id: idAlla(id, fecha), fecha, que, min, hecho: veces > 0 });
  });
  cola = este.catch(() => {});
  return este;
}

/** Al marcarlo no se dijo cuánto duró: queda en Salud, en el que ese hábito anotó. */
export function conMinutos(h: Habito, fecha: string, min: number): Promise<unknown> {
  const este = cola.then(() => encargar(habitos, (d) => d, 'ejercicio', { id: idAlla(h.id, fecha), fecha, que: elDe(h.nombre).que, min, hecho: true }));
  cola = este.catch(() => {});
  return este;
}

// ---------- El de dormir ----------

/** Una noche: queda en Salud, y de ahí se marca el hábito. Devuelve cómo deshacerla. */
export async function anotarNoche(fecha: string, { dormi, desperto }: { dormi: number; desperto: number }): Promise<() => Promise<void>> {
  const alReves = await encargar(habitos, (d) => d, 'noche', { id: fecha, fecha, dormi, desperto });
  return () => alReves((d) => d);
}
/** Cuánto quiere dormir es una sola meta: si el nombre dice otras horas, Salud queda con esas. */
export async function conSuMeta({ nombre, solo }: Pick<Habito, 'nombre' | 'solo'>): Promise<void> {
  const min = metaQueCambia({ nombre, solo }, verCartelera('metaDeSueno'));
  if (min) await encargar(habitos, (d) => d, 'metaDeSueno', { id: 'meta', min });
}
/** Las horas con las que quedaría la meta de Salud. 0 si se queda como está. */
export function metaQueCambia({ nombre, solo }: Pick<Habito, 'nombre' | 'solo'>, meta: Colgado<'metaDeSueno'>): number {
  const suyo = solo === 'sueno' ? deDormir(nombre) : null;
  return suyo?.que === 'horas' && suyo.min && meta?.[0] && meta[0].min !== suyo.min ? suyo.min : 0;
}

export type LaNoche = NonNullable<Colgado<'noches'>>[number];
/**
 * La noche de un día, para un hábito de dormir. null: no está anotada. undefined: no la mira, y se marca a mano, porque no hay quien
 * lleve las noches o porque ese día todavía no se marcaba solo.
 */
export function useNocheDe(): (h: Habito, fecha: string) => LaNoche | null | undefined {
  const [hay, noches] = [useHayQuien('noche'), useCartelera('noches')];
  return (h, fecha) => (hay && noches && h.solo === 'sueno' && planEn(h, fecha)?.pide ? (noches.find((n) => n.fecha === fecha) ?? null) : undefined);
}

/** Para marcar un hábito desde una pantalla. `hacer` es el cambio, como si todo se guardara aquí. */
export function useAnotar(cambiar: Cambiar) {
  const guardar = useGuardar({ seguidos: true });
  return useCallback(
    (h: Habito, fecha: string, hacer: (d: DatosHabitos) => DatosHabitos) => (vaAlla(h, fecha) ? guardar(() => anotarAlla(h.id, fecha, hacer)) : cambiar(hacer)),
    [guardar, cambiar],
  );
}

/** Dice si lo de un hábito es una sola cuenta con otro módulo que esté agregado. */
export function useJuntos(): (h: Pick<Habito, 'solo'>) => boolean {
  const hay: Record<EnDos, boolean> = { agua: useHayQuien('agua'), ejercicio: useHayQuien('ejercicio') };
  return ({ solo }) => enDos(solo) && hay[solo];
}
