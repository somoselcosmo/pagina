import { useCartelera, type Colgado } from '../cartelera';
import { VASO_ML } from './avocado/lib/agua';

/** La meta de agua de un día, en ml: la del hábito de tomar agua que se sembró en Hábitos. 0 si ese día no hay: entonces el agua no sale. */
export const metaDelHabito = (vasos: Colgado<'vasos'>, fecha: string): number =>
  Math.max(0, ...(vasos ?? []).filter((v) => v.desde <= fecha && (!v.hasta || fecha < v.hasta)).map((v) => v.meta)) * VASO_ML;

export const useMetaDeAgua = (fecha: string) => metaDelHabito(useCartelera('vasos'), fecha);
