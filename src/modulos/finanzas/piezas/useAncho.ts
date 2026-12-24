import { useLayoutEffect, useState, type RefObject } from 'react';

/** El ancho en píxeles de un elemento, al día cuando gira el celular o cambia el tamaño. */
export function useAncho(ref: RefObject<HTMLElement | null>): number {
  const [ancho, setAncho] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setAncho(el.clientWidth);
    const vigia = new ResizeObserver(() => setAncho(el.clientWidth));
    vigia.observe(el);
    return () => vigia.disconnect();
  }, [ref]);
  return ancho;
}
