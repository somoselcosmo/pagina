import { createContext, useContext, useMemo } from 'react';
import { useCartelera } from '../cartelera';
import type { IdModulo } from '../catalogo';
import type { DeOtros } from './cuentas';
import type { DatosAlmanaque, Repite } from './tipos';

export type VistaAlmanaque = 'hoja' | 'mes' | 'semana';

/** Lo que la persona escogió con el dedo. Manda sobre lo que se entendió de lo escrito. */
export interface Toque {
  fecha?: string;
  hora?: string;
  repite?: '' | Repite;
  dias?: number[];
}
/** Lo que se dejó a medio escribir. */
export interface Borrador {
  texto: string;
  toque: Toque;
  literal: boolean;
}

export type HojaAlmanaque =
  /** Escribir algo nuevo, o cambiar una nota. `dia` es el que se estaba viendo o, de una nota, el día en que toca */
  | { que: 'anotar'; dia: string; nota?: string; borrador?: Borrador }
  /** Qué módulos ponen su sello, y el aviso */
  | { que: 'sellos' };

export interface EnElAlmanaque {
  datos: DatosAlmanaque;
  otros: DeOtros;
  hoy: string;
  /** La hoja que se está viendo */
  dia: string;
  verDia: (fecha: string) => void;
  vista: VistaAlmanaque;
  ir: (v: VistaAlmanaque) => void;
  /** Abrir el módulo que puso un sello. Al salir de él se vuelve aquí */
  irA: (id: IdModulo) => void;
  /** Un paso atrás: a la hoja y, desde ahí, a Inicio */
  volver: () => void;
  abrir: (h: HojaAlmanaque) => void;
  /** Se cerró algo sin guardar: lo dice, y deja volver */
  dejar: (h: HojaAlmanaque) => void;
  /** Guarda un cambio, lo dice y deja deshacerlo. Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosAlmanaque) => DatosAlmanaque, aviso: string | ((d: DatosAlmanaque) => string)) => Promise<boolean>;
  tachar: (id: string, hoja: string) => void;
}

export const Contexto = createContext<EnElAlmanaque>(null!);
export const useAlmanaque = () => useContext(Contexto);

/** Lo que los otros módulos dejan ver, siempre al día. */
export function useOtros(): DeOtros {
  const [pagos, tareas, hechos] = [useCartelera('pagos'), useCartelera('tareas'), useCartelera('hechos')];
  const [movimientos, agua, comidas] = [useCartelera('movimientos'), useCartelera('agua'), useCartelera('comidas')];
  const [cumplidos, cielos, recuerdos] = [useCartelera('cumplidos'), useCartelera('cielos'), useCartelera('recuerdos')];
  return useMemo(
    () => ({ pagos, tareas, hechos, movimientos, agua, comidas, cumplidos, cielos, recuerdos }),
    [pagos, tareas, hechos, movimientos, agua, comidas, cumplidos, cielos, recuerdos],
  );
}
