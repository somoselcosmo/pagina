import type { Alimento } from './tipos';

/** Las hojas que se pueden abrir en Alimentación. Los registros van por id: así siempre muestran lo último guardado. */
export type HojaAlimentacion =
  | { que: 'registro'; id: string }
  | { que: 'alimento'; alimento: Alimento }
  | { que: 'meta' }
  | { que: 'meta-agua' }
  | { que: 'peso'; fecha: string }
  | { que: 'suplemento'; id?: string }
  | { que: 'nombre' };

export type Abrir = (h: HojaAlimentacion) => void;

/** Lo que ya viene puesto al crear un alimento, o el propio que se va a cambiar. */
export interface AlimentoPorCrear {
  alimento?: Alimento;
  nombre?: string;
  categoria?: string;
}
