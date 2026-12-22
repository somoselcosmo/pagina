import { useEffect, useRef } from 'react';
import { abrirCapa, type Nivel } from './atras';

/** Mientras `activa` sea true, el gesto «atrás» llama a `alAtras` en vez de salir de la app. */
export function useCapa(activa: boolean, nivel: Nivel, alAtras: () => boolean | void) {
  const ref = useRef(alAtras);
  ref.current = alAtras;
  useEffect(() => {
    if (!activa) return;
    return abrirCapa(nivel, () => ref.current());
  }, [activa, nivel]);
}
