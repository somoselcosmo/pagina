import { createContext, useContext } from 'react';
import type { IdModulo } from '../catalogo';
import type { Pago } from '../gastos';
import type { LoDeCita, LoDeNoche, LoDeRemedio, LoDeSentido, LoSuyo } from './cambios';
import type { DatosSalud, Emergencia, Id, MetaDeSueno, Que, Zona } from './tipos';

/** Las cuatro de la barra, y las que cuelgan de ellas: el pulso y la fuerza, Tu cuerpo y Médico. */
export type VistaSalud = 'voy' | 'registros' | 'dormir' | 'info' | 'medir' | 'cuerpo' | 'medico';

/** Una cita a medio escribir: lo escrito, y lo que se escogió con el dedo. */
export type CitaAMedias = { texto: string; donde: string } & Partial<Pick<LoDeCita, 'fecha' | 'hora'>>;

export type HojaSalud =
  /** Anotar algo de una semana o, con `id`, corregirlo. `borrador` es lo que ya se había escogido, y `cronometro`, si se quedó prendido */
  | { que: 'anotar'; id?: string; fecha?: string; borrador?: LoSuyo; cronometro?: true }
  /** Una noche: la que falta o, con `fecha`, la de ese día */
  | { que: 'noche'; fecha?: string; borrador?: LoDeNoche }
  /** Escoger qué se va a hacer, y arrancar el cronómetro */
  | { que: 'cronometro' }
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

/** Lo que se hace apenas se llega. Desde Inicio se pidió ver algo que queda más abajo: lo de la comida, en Cómo voy, o lo que toma, en Médico. O se dijo que ya se va a dormir, o que ya despertó. Con `escribir`, el campo de Registros queda listo. */
export const alLlegar: { escribir?: true; enComida?: true; enLoQueToma?: true; meAcuesto?: true; yaDesperte?: true } = {};

export const Contexto = createContext<EnSalud>(null!);
export const useSalud = () => useContext(Contexto);
