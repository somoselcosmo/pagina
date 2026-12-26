import { createContext, useContext } from 'react';
import type { Recetario } from './recetas';
import type { DatosCocina } from './tipos';

/** Lo que comparten las pantallas de la Cocina. */
export interface Taller {
  datos: DatosCocina;
  recetas: Recetario;
  hoy: string;
  /** Guarda un cambio. Con `aviso`, lo dice y deja deshacerlo. */
  cambiar: (hacer: (c: DatosCocina) => DatosCocina, aviso?: string) => Promise<boolean>;
}
export const Taller = createContext<Taller | null>(null);
export const useTaller = () => useContext(Taller)!;
