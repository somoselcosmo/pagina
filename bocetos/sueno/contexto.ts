/* Lo que saben las pantallas del boceto, además de lo de Salud. */
import { createContext, useContext } from 'react';
import type { Noche } from './cuentas';
import type { Medidas, Quiere, Zona } from './zonas';

/** De día, antes de acostarse, o ya acostado. */
export type Momento = 'dia' | 'noche' | 'dormido';
export type HojaSueno =
  /** Una noche: la que falta o, con `de`, una que se corrige */
  | { que: 'noche'; de?: Noche }
  | { que: 'meta' }
  | { que: 'zona'; z: Zona }
  | { que: 'zonas' }
  /** La moneda: lo que me moví o lo que dormí. Con `id`, corregir lo que me moví */
  | { que: 'anotar'; cual: 'movi' | 'dormi'; id?: string; fecha?: string };
export interface EnSueno {
  /** De la más vieja a la más nueva */
  noches: readonly Noche[];
  meta: number;
  /** A qué hora se levanta casi siempre */
  levanta: number;
  momento: Momento;
  /** La noche que está pasando: a qué hora tocó «Me voy a dormir», y el día en que se va a despertar */
  estaNoche: { desde: number; fecha: string };
  acostarse: (si: boolean) => void;
  mostrar: (h: HojaSueno) => void;
  ponerNoche: (n: Noche, era?: Noche) => void;
  quitarNoche: (n: Noche) => void;
  conMeta: (meta: number, levanta: number) => void;
  /** Lo que se mide con el metro, y las zonas que se siguen */
  medidas: Medidas;
  zonas: readonly Zona[];
  ponerZona: (z: Zona, n: number) => void;
  conZonas: (z: readonly Zona[]) => void;
  verCuerpo: () => void;
  /** Subir, mantener o bajar de peso: lo dice Alimentación */
  quiere: Quiere;
  /** Solo en el boceto, para ver las tres */
  probar: (q: Quiere) => void;
  /** Esta mañana toca el pulso del mes */
  tocaElPulso: boolean;
  /** Lo que en el boceto no se puede hacer */
  noSePuede: (texto: string) => void;
}
export const Sueno = createContext<EnSueno>(null!);
export const useSueno = () => useContext(Sueno);
