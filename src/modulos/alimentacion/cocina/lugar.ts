import { createContext, useContext } from 'react';

/** Si la Cocina está abierta, encima de Avocado. */
interface Lugar {
  abierta: boolean;
  abrir: () => void;
  cerrar: () => void;
}
export const Lugar = createContext<Lugar>({ abierta: false, abrir: () => {}, cerrar: () => {} });
export const useLugar = () => useContext(Lugar);
