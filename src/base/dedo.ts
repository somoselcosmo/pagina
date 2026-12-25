/**
 * Lo que se arrastra con el dedo a veces se suelta con impulso. Entonces Chrome cree que la pantalla sigue rodando, y
 * se come el toque que viene. Mientras `arrastra` diga que sí, no rueda nada. Devuelve la función para parar.
 */
export function sinRodar(el: HTMLElement, arrastra: () => boolean): () => void {
  const impedir = (e: TouchEvent) => {
    if (arrastra() && e.cancelable) e.preventDefault();
  };
  el.addEventListener('touchmove', impedir, { passive: false });
  return () => el.removeEventListener('touchmove', impedir);
}
