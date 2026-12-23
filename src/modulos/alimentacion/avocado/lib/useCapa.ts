import { useEffect, useRef } from 'react';
import { abrirCapa } from '../../puente';

/** Mientras `activa` sea true, el gesto "atrás" llama a `alAtras` en vez de salir de la app. */
export function useCapa(activa: boolean, alAtras: () => boolean | void) {
  const ref = useRef(alAtras);
  ref.current = alAtras;
  useEffect(() => {
    if (!activa) return;
    return abrirCapa(() => ref.current());
  }, [activa]);
}
