/* La mensajería pesa: se carga después de abrir la app, para que Inicio no se demore por ella. */
import type { ComponentType } from 'react';
import type { IdModulo } from '../modulos/catalogo';

export interface DeAnotar {
  modulos: readonly IdModulo[];
  alEscoger: (id: IdModulo) => void;
  alCerrar: () => void;
}
let pedida: Promise<ComponentType<DeAnotar> | null> | undefined;
/** La hoja de La mensajería. null si no se pudo cargar: la próxima vez se vuelve a intentar. */
export const cargarMensajeria = () =>
  (pedida ??= import('./Mensajeria').then(
    (m) => m.default,
    (e) => {
      console.warn('No cargó La mensajería:', e);
      pedida = undefined;
      return null;
    },
  ));
