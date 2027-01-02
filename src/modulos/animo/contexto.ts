import { createContext, useContext } from 'react';
import { nuevoId } from '../../base/formato';
import type { IdModulo } from '../catalogo';
import type { DatosAnimo, Punto, Que } from './tipos';

/** El fondo de Ánimo (porFuera.css), para la barra del celular. */
export const BARRA = { claro: '#E9F5F7', oscuro: '#0A171B' };

export type VistaAnimo = 'hoy' | 'diario' | 'ruana' | 'dormir' | 'mapa' | 'respirar';

export type HojaAnimo =
  /** Lo que hace bien */
  | { que: 'paraguas' }
  /** Algo para el paraguas, sin marcar el cielo */
  | { que: 'cosa' }
  /** Lo que se escribe con la marca que se está haciendo */
  | { que: 'escribir' }
  /** Lo que se marcó un día */
  | { que: 'dia'; fecha: string }
  /** Corregir una marca. Sin `id`, marcar de memoria ese día */
  | { que: 'marca'; fecha: string; id?: string }
  /** Escoger qué frase del diario pasa al paraguas */
  | { que: 'frase'; fecha: string; texto: string };

/** Lo que se está marcando y todavía no se ha guardado. */
export interface Borrador extends Punto {
  id: string;
  que: Que[];
  texto: string;
}
/** La cometa se movió hasta ahí: lo que ya se había escogido y escrito se conserva. */
export const moverA = (b: Borrador | null, { viento, altura }: Punto): Borrador => ({ ...(b ?? { id: nuevoId(), que: [], texto: '' }), viento, altura });

export interface EnAnimo {
  datos: DatosAnimo;
  hoy: string;
  /** Afuera es de noche: el cielo también */
  noche: boolean;
  abrir: (h: HojaAnimo) => void;
  /** Guarda un cambio, lo dice y deja deshacerlo. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosAnimo) => DatosAnimo, aviso?: string) => Promise<boolean>;
  ir: (v: VistaAnimo) => void;
  /** A otro módulo, derecho a una de sus vistas. Al salir de él se vuelve aquí */
  irA: (id: IdModulo, vista: string) => void;
  /** Vuelve a donde estaba: a la pantalla de antes o, desde la principal, a Inicio. Si se llegó de otro módulo, a él */
  volver: () => void;
  borrador: Borrador | null;
  setBorrador: (hacer: (b: Borrador | null) => Borrador | null) => void;
  /** Deja lo que se estaba marcando, sin guardarlo */
  dejar: () => void;
}

export const Contexto = createContext<EnAnimo>(null!);
export const useAnimo = () => useContext(Contexto);
