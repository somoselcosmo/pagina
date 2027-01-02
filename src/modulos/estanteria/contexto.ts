import { createContext, useContext, type RefObject } from 'react';
import type { Filtro, IdRato } from './cuentas';
import type { Escrita } from './nueva';
import type { DatosEstanteria, IdParecio } from './tipos';

/** Para la barra del celular. Sin nada puesto, la estantería es un dibujo a lápiz sobre el papel (porFuera.css). */
export const PAPEL = { claro: '#F4F5E1', oscuro: '#12140A' };

export type VistaEst = 'estante' | 'pila';

/** Lo que se dice al acabarla, sin guardar todavía. */
export interface DeTerminar {
  parecio: IdParecio;
  dejo: string;
}

export type HojaEst =
  /** Lo que se ve al tocarla: depende de dónde está. Con `va`, la cinta ya se había movido */
  | { que: 'cosa'; id: string; va?: number }
  | { que: 'terminar'; id: string; borrador?: DeTerminar }
  | { que: 'prestar'; id: string }
  /** Las que se dejaron por ahora */
  | { que: 'caja' }
  /** Poner una, o corregirla */
  | { que: 'poner'; id?: string; borrador?: Escrita }
  /** La que salió de la pila */
  | { que: 'escoge'; id: string };

/** Lo que se acaba de poner o de mover: se trae a la vista y se ve llegar. `antes` son los datos de cuando no había llegado. */
export interface Llega {
  id: string;
  antes: DatosEstanteria;
}

export interface EnEstanteria {
  datos: DatosEstanteria;
  hoy: string;
  vista: VistaEst;
  ir: (v: VistaEst) => void;
  alSalir: () => void;
  abrir: (h: HojaEst) => void;
  /** Cierra todas las hojas: lo que mostraban ya no está, o ya está en su sitio */
  cerrarTodo: () => void;
  /** Se cerró algo sin guardar: lo dice, y deja volver */
  dejar: (h: HojaEst) => void;
  /** Guarda un cambio, lo dice y deja deshacerlo. Con `llega`, esa se ve llegar. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosEstanteria) => DatosEstanteria, aviso: string, llega?: string) => Promise<boolean>;
  llega: RefObject<Llega | null>;
  filtro: Filtro;
  setFiltro: (f: Filtro) => void;
  rato: IdRato;
  setRato: (r: IdRato) => void;
}

export const Contexto = createContext<EnEstanteria>(null!);
export const useEstanteria = () => useContext(Contexto);
