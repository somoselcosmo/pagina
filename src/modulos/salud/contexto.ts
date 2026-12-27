import { createContext, useContext } from 'react';
import type { LoSuyo } from './cambios';
import type { DatosSalud, Id, Que } from './tipos';

export type VistaSalud = 'voy' | 'mover' | 'medir';

export type HojaSalud =
  /** Anotar algo o, con `id`, corregirlo. `borrador` es lo que ya se había escogido, y `cronometro`, si se quedó prendido */
  | { que: 'anotar'; id?: string; fecha?: string; borrador?: LoSuyo; cronometro?: true }
  | { que: 'meta' }
  /** Lo de una semana, por su lunes */
  | { que: 'semana'; lunes: string }
  /** Una medida, mes por mes */
  | { que: 'medida'; id: Id }
  /** Corregir lo que se midió un día */
  | { que: 'corregir'; id: Id; fecha: string };

/** Lo que tapa toda la pantalla: el cronómetro, o la medición. */
export type LoDeEncima = { que: 'marcha' } | { que: 'medicion'; ids: Id[] };

export interface EnSalud {
  datos: DatosSalud;
  hoy: string;
  /** Lo que se escogió para moverse, o lo último que se anotó */
  que: Que;
  setQue: (q: Que) => void;
  ir: (v: VistaSalud) => void;
  abrir: (h: HojaSalud) => void;
  /** Abre el cronómetro o la medición y cierra las hojas. Sin nada, vuelve a lo que estaba */
  tapar: (x?: LoDeEncima) => void;
  /** Se cerró algo sin guardar: lo dice, y deja volver */
  dejar: (h: HojaSalud) => void;
  /** Guarda un cambio. Con `aviso`, lo dice y deja deshacerlo: vuelve a como estaba o, si fueron varios, a `desde`. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosSalud) => DatosSalud, aviso?: string, desde?: DatosSalud) => Promise<boolean>;
}

export const Contexto = createContext<EnSalud>(null!);
export const useSalud = () => useContext(Contexto);
