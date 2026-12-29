/* Las pantallas de la cosecha se usan una vez al mes: se cargan cuando se van a abrir, y no con Inicio. */
import type { ComponentType } from 'react';

export interface PorAbrir {
  mes: string;
  /** El frasco vuelve, al año. Sin eso, se cuenta el mes */
  recuerda?: true;
  /** De dónde sale: el sitio donde se tocó */
  x: number;
  y: number;
}
export interface DeCosecha extends PorAbrir {
  /** Se abrió desde Mi panal: la repisa ya está debajo */
  enPanal: boolean;
  alCerrar: () => void;
  /** A Mi panal, donde está la repisa */
  alVerRepisa: () => void;
}
let pedida: Promise<ComponentType<DeCosecha> | null> | undefined;
/** null si no se pudo cargar: la próxima vez se vuelve a intentar. */
export const cargarCosecha = () =>
  (pedida ??= import('./Cosecha').then(
    (m) => m.default,
    (e) => {
      console.warn('No cargó la cosecha:', e);
      pedida = undefined;
      return null;
    },
  ));

/** El centro de lo que se tocó: de ahí sale la pantalla. */
export const desde = (e: Element) => {
  const r = e.getBoundingClientRect();
  return { x: Math.round(r.left + Math.min(r.width / 2, 60)), y: Math.round(r.top + r.height / 2) };
};
