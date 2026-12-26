import { useEffect, type RefObject } from 'react';

/**
 * Al abrir una pantalla, quien la oye en vez de verla empieza por su título. Al cerrarla, el foco vuelve al botón desde
 * el que se abrió.
 */
export function useTitulo(titulo: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      // Lo de atrás se puede volver a tocar solo después de cerrar.
      queueMicrotask(() => antes?.isConnected && antes.focus({ preventScroll: true, focusVisible: false } as FocusOptions));
    };
  }, [titulo]);
}
