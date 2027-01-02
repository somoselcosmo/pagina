import { createContext, useContext } from 'react';
import type { DatosMercado } from './tipos';

/** El fondo de Mercado (porFuera.css), para la barra del celular. */
export const BARRA = { claro: '#F9F1F7', oscuro: '#180F16' };

export type VistaMercado = 'lista' | 'compras';

export type HojaMercado =
  | { que: 'agregar' }
  /** Una cosa de la lista: cuánto, a cómo y en qué pasillo */
  | { que: 'cosa'; id: string }
  | { que: 'terminar' }
  | { que: 'compra'; id: string };

export interface EnMercado {
  datos: DatosMercado;
  hoy: string;
  abrir: (h: HojaMercado) => void;
  /** Guarda un cambio. Con `aviso`, lo dice y deja deshacerlo. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosMercado) => DatosMercado, aviso?: string) => Promise<boolean>;
  ir: (v: VistaMercado) => void;
  /** Hay una hoja encima de la pantalla */
  conHoja: boolean;
  /** Lo que se acaba de poner en la lista: se ve pintado un momento */
  recien: ReadonlySet<string>;
}

export const Contexto = createContext<EnMercado>(null!);
export const useMercado = () => useContext(Contexto);
