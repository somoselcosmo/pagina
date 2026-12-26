import { createContext, useContext } from 'react';

/** Si la Cocina está abierta, encima de Avocado. */
interface Lugar {
  abierta: boolean;
  abrir: () => void;
  cerrar: () => void;
}
export const Lugar = createContext<Lugar>({ abierta: false, abrir: () => {}, cerrar: () => {} });
export const useLugar = () => useContext(Lugar);

/** Si ya entró a la Cocina en este celular. Mientras no, un punto en la barra dice que es nueva. */
const YA = 'alimentacion.cocina';
export const yaEntro = () => window.localStorage.getItem(YA) !== null;
export const entro = () => window.localStorage.setItem(YA, 'si');
