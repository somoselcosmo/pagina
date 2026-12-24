import { useLayoutEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { despedir, sinMovimiento } from '../../../base/movimiento';

const HACE_FALTA = 56;

/** Pasar al anterior o al siguiente corriendo algo con el dedo, como una página. Lo que se mueve sigue al dedo. */
export function usePasar(alPasar: (hacia: 1 | -1) => void) {
  const desde = useRef<{ x: number; y: number; lado: boolean } | null>(null);
  const correr = (el: HTMLElement, x: number, volver = false) => {
    el.style.transition = volver ? 'translate 0.25s var(--suave)' : 'none';
    el.style.translate = x ? `${x}px` : '';
  };
  const soltar = (e: PointerEvent<HTMLElement>, cuenta: boolean) => {
    const de = desde.current;
    desde.current = null;
    if (!de?.lado) return;
    const x = e.clientX - de.x;
    const el = e.currentTarget;
    if (cuenta && Math.abs(x) >= HACE_FALTA) {
      alPasar(x < 0 ? 1 : -1);
      // Lo que sigue entra por el otro lado.
      if (!sinMovimiento()) correr(el, x < 0 ? 48 : -48);
      void el.offsetWidth;
    }
    correr(el, 0, true);
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      desde.current = e.isPrimary && !e.button ? { x: e.clientX, y: e.clientY, lado: false } : null;
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const de = desde.current;
      if (!de) return;
      const [x, y] = [e.clientX - de.x, e.clientY - de.y];
      if (!de.lado && Math.abs(x) > 12 && Math.abs(x) > Math.abs(y) * 1.5) {
        de.lado = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      if (de.lado && !sinMovimiento()) correr(e.currentTarget, x * 0.4);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => soltar(e, true),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => soltar(e, false),
  };
}

/**
 * Cuando algo se quita de una lista, se ve salir (`despedir`, en src/base/movimiento.ts). `seFue` dice si de verdad se
 * quitó: lo que solo se deja de ver al buscar o al cambiar de mes sale de una vez.
 */
export function useDespedir(ref: RefObject<HTMLElement | null>, seFue: () => boolean) {
  const pregunta = useRef(seFue);
  pregunta.current = seFue;
  useLayoutEffect(() => {
    const yo = ref.current!;
    return () => {
      if (pregunta.current()) despedir(yo);
    };
  }, [ref]);
}
