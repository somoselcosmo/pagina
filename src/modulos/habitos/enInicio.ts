import { useSyncExternalStore } from 'react';
import type { ControlMatera } from '../dibujos/Matera';

/*
 * En Inicio, los hábitos se marcan en «Lo de hoy» y la matera está en su celda, en otra parte de la pantalla. Por aquí se
 * encuentran: las marcas saben a dónde vuela la flor, y la celda, si hay una llegando.
 */

export const laMatera = {
  sitio: { current: null as HTMLElement | null },
  control: { current: null as ControlMatera | null },
};

interface Vuelo {
  llegando: boolean;
  sonrie: boolean;
}
let vuelo: Vuelo = { llegando: false, sonrie: false };
const oyentes = new Set<() => void>();

export function contarVuelo(v: Vuelo) {
  if (v.llegando === vuelo.llegando && v.sonrie === vuelo.sonrie) return;
  vuelo = v;
  for (const f of oyentes) f();
}
export const useVuelo = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => vuelo,
  );
