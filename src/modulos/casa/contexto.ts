import { createContext, useContext } from 'react';
import type { Pago } from '../gastos';
import type { Nueva } from './nueva';
import type { DatosCasa, IdCosa } from './tipos';

/** El fondo de Casa (porFuera.css), para la barra del celular. */
export const BARRA = { claro: '#FDF5DF', oscuro: '#17120A' };

export type VistaCasa = 'casa' | 'agregar' | 'nevera';

/** Lo que se dice después de pasarle el trapo, sin guardar todavía. */
export interface Borrador extends Pago {
  fecha: string;
  quien: string;
}

export type HojaCasa =
  /** Pasarle el trapo a algo. Con `borrador`, ya se le pasó */
  | { que: 'limpiar'; tarea: string; borrador?: Borrador }
  /** Todo lo que le toca a una cosa, si es más de una */
  | { que: 'varias'; cosa: IdCosa }
  /** Cambiar qué se hace y cada cuánto, y ver las veces que se ha hecho */
  | { que: 'cambiar'; tarea: string }
  /** Corregir una de esas veces */
  | { que: 'vez'; tarea: string; vez: string }
  | { que: 'costo'; pago: Pago; laUltima: number; categoria: string; alListo: (p: Pago) => void }
  /** Escoger a alguien de la nevera, menos los que ya se ven */
  | { que: 'quien'; menos: readonly string[]; alEscoger: (contacto: string) => void }
  /** Un imán: llamar, escribir y lo que ha hecho */
  | { que: 'contacto'; id: string }
  /** Ponerlo o cambiarlo */
  | { que: 'telefono'; id?: string; alGuardar?: (contacto: string) => void }
  | { que: 'garantia'; id?: string }
  /** Qué se va a poner en la nevera */
  | { que: 'pegar' };

export interface EnCasita {
  datos: DatosCasa;
  hoy: string;
  /** Afuera es de noche: en la casa también */
  noche: boolean;
  abrir: (h: HojaCasa) => void;
  /** Cierra todas las hojas: lo que mostraban ya no está */
  cerrarTodo: () => void;
  /** Se cerró algo sin guardar: lo dice, y deja volver */
  dejar: (h: HojaCasa) => void;
  /** Guarda un cambio, lo dice y deja deshacerlo. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosCasa) => DatosCasa, aviso: string) => Promise<boolean>;
  ir: (v: VistaCasa) => void;
  /** Un paso atrás: de lo que se está agregando a la casa y, desde ahí, a Inicio */
  volver: () => void;
  /** Lo que se está agregando */
  nueva: Nueva | null;
  setNueva: (n: Nueva | null) => void;
  /** Ir a agregar algo que ya se escogió */
  agregar: (cosa: IdCosa) => void;
}

export const Contexto = createContext<EnCasita>(null!);
export const useCasa = () => useContext(Contexto);
