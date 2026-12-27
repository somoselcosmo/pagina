import { useCallback } from 'react';
import { hoyISO } from '../../base/fechas';
import { useGuardar } from '../../piezas/avisos';
import { verCartelera } from '../cartelera';
import { encargar, hayQuien, useHayQuien } from '../encargos';
import { conVasos } from './cambios';
import type { Cambiar } from './contexto';
import { habitos } from './datos';
import type { DatosHabitos, Habito } from './tipos';
import { conLoVisto } from './vistos';

/*
 * El agua se marca aquí o en Alimentación, y es una sola cuenta: la de Alimentación. Lo que se toca en Hábitos se le encarga
 * a ella. Sin Alimentación, o en un día de antes de sembrarlo, se guarda aquí como lo de cualquier hábito.
 */

const vaAlla = (h: Habito, fecha: string) => h.solo === 'agua' && fecha >= h.planes[0].desde && hayQuien('agua');

/** Cada toque cuenta desde lo que dejó el anterior, por seguidos que vayan. */
let cola: Promise<unknown> = Promise.resolve();

export function anotarAgua(id: string, fecha: string, hacer: (d: DatosHabitos) => DatosHabitos): Promise<unknown> {
  const este = cola.then(() => {
    const quedaria = hacer(conLoVisto(habitos.valor(), { agua: verCartelera('agua'), movimientos: null }, hoyISO()));
    const vasos = quedaria.habitos.find((h) => h.id === id)?.hechos[fecha] ?? 0;
    return encargar(habitos, (d) => conVasos(d, id, fecha, vasos), 'agua', { id: fecha, fecha, vasos });
  });
  cola = este.catch(() => {});
  return este;
}

/** Para marcar un hábito desde una pantalla. `hacer` es el cambio, como si todo se guardara aquí. */
export function useAnotar(cambiar: Cambiar) {
  const guardar = useGuardar({ seguidos: true });
  return useCallback(
    (h: Habito, fecha: string, hacer: (d: DatosHabitos) => DatosHabitos) => (vaAlla(h, fecha) ? guardar(() => anotarAgua(h.id, fecha, hacer)) : cambiar(hacer)),
    [guardar, cambiar],
  );
}

/** Si lo de este hábito es una sola cuenta con Alimentación. */
export const useJuntos = (h: Pick<Habito, 'solo'>) => useHayQuien('agua') && h.solo === 'agua';
