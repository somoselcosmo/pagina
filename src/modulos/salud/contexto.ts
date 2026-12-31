import { createContext, useContext } from 'react';
import type { IdModulo } from '../catalogo';
import type { Pago } from '../gastos';
import type { LoDeCita, LoDeNoche, LoDeRemedio, LoDeSentido, LoSuyo } from './cambios';
import type { DatosSalud, Emergencia, Id, MetaDeSueno, Que, Zona } from './tipos';

/** Médico, Medirme y Tu cuerpo no están en la barra: cuelgan de Cómo voy. */
export type VistaSalud = 'voy' | 'mover' | 'dormir' | 'medir' | 'cuerpo' | 'medico';

/** Una cita a medio escribir: lo escrito, y lo que se escogió con el dedo. */
export type CitaAMedias = { texto: string; donde: string } & Partial<Pick<LoDeCita, 'fecha' | 'hora'>>;

export type HojaSalud =
  /** Anotar algo o, con `id`, corregirlo. `borrador` es lo que ya se había escogido, y `cronometro`, si se quedó prendido */
  | { que: 'anotar'; id?: string; fecha?: string; borrador?: LoSuyo; cronometro?: true }
  /** Una noche: la que falta o, con `fecha`, la de ese día. `conMovi` es si se llegó por la moneda de anotar, donde también se escoge lo que me moví */
  | { que: 'noche'; fecha?: string; borrador?: LoDeNoche; conMovi?: true }
  | { que: 'sueno'; borrador?: MetaDeSueno }
  /** Medir una zona del cuerpo, y escoger cuáles se siguen */
  | { que: 'zona'; zona: Zona; borrador?: number }
  | { que: 'zonas' }
  | { que: 'meta' }
  /** Lo de una semana, por su lunes */
  | { que: 'semana'; lunes: string }
  /** Una medida, mes por mes */
  | { que: 'medida'; id: Id }
  /** Corregir lo que se midió un día */
  | { que: 'corregir'; id: Id; fecha: string }
  /** Anotar una cita o, con `id`, cambiarla */
  | { que: 'cita'; id?: string; borrador?: CitaAMedias }
  /** La hoja para llevar a una cita */
  | { que: 'llevar'; id: string; borrador?: string }
  /** Cuánto costó algo, para que quede como un gasto en otro módulo */
  | { que: 'costo'; pago: Pago; alListo: (p: Pago) => void }
  /** Algo que toma: agregarlo o, con `id`, cambiarlo */
  | { que: 'remedio'; id?: string; borrador?: LoDeRemedio }
  /** Compró más de algo que toma */
  | { que: 'compre'; id: string; borrador?: { trae: number; pago: Pago } }
  /** Corregir algo que sintió */
  | { que: 'senti'; id: string; borrador?: LoDeSentido }
  | { que: 'emergencia'; borrador?: Emergencia };

/** Lo que tapa toda la pantalla: el cronómetro, o la medición. */
export type LoDeEncima = { que: 'marcha' } | { que: 'medicion'; ids: Id[] };

export interface EnSalud {
  datos: DatosSalud;
  hoy: string;
  /** Lo que se escogió para moverse, o lo último que se anotó */
  que: Que;
  setQue: (q: Que) => void;
  ir: (v: VistaSalud) => void;
  /** A otro módulo, derecho a una de sus vistas. Al salir de él se vuelve aquí */
  irA: (id: IdModulo, vista: string) => void;
  abrir: (h: HojaSalud) => void;
  /** Abre el cronómetro o la medición y cierra las hojas. Sin nada, vuelve a lo que estaba */
  tapar: (x?: LoDeEncima) => void;
  /** Se cerró algo sin guardar: lo dice, y deja volver */
  dejar: (h: HojaSalud) => void;
  /** Guarda un cambio. Con `aviso`, lo dice y deja deshacerlo: vuelve a como estaba o, si fueron varios, a `desde`. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosSalud) => DatosSalud, aviso?: string, desde?: DatosSalud) => Promise<boolean>;
  /** Guarda algo que también queda en otro módulo (conOtros.ts). `hacer` devuelve cómo deshacerlo en los dos. */
  conOtro: (hacer: () => Promise<() => Promise<unknown>>, aviso: string) => Promise<boolean>;
}

/** Desde Inicio se pidió ver algo que queda más abajo: lo de la comida, en Moverme, o lo que toma, en Médico. O se dijo que ya se va a dormir, o que ya despertó. */
export const alLlegar: { enComida?: true; enLoQueToma?: true; meAcuesto?: true; yaDesperte?: true } = {};

export const Contexto = createContext<EnSalud>(null!);
export const useSalud = () => useContext(Contexto);
