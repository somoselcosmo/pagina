import { useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { sinRodar } from '../../base/dedo';

/** Con menos de esto todavía no se sabe si quiere correrlo de lado o bajar por la hoja. */
const EMPIEZA_PX = 6;

interface Alla {
  /** Al correr el dedo. `x` va desde el borde del cuadro, y `corrio`, desde donde se puso el dedo */
  mover: (x: number, corrio: number) => void;
  /** Al poner el dedo */
  agarrar?: () => void;
  /** Un toque, sin correrlo */
  tocar?: (x: number) => void;
}
/** Algo que se corre de lado con el dedo, dentro de una hoja que se baja. */
export function useDeLado(ref: RefObject<HTMLElement | null>, { mover, agarrar, tocar }: Alla) {
  const dedo = useRef<{ x: number; y: number; va: boolean } | null>(null);
  useEffect(() => sinRodar(ref.current!, () => !!dedo.current?.va), [ref]);
  const borde = (e: PointerEvent) => e.clientX - e.currentTarget.getBoundingClientRect().left;
  return {
    onPointerDown: (e: PointerEvent) => {
      if (!e.isPrimary || e.button) return;
      dedo.current = { x: e.clientX, y: e.clientY, va: false };
      agarrar?.();
    },
    onPointerMove: (e: PointerEvent) => {
      const d = dedo.current;
      if (!d) return;
      const [dx, dy] = [e.clientX - d.x, e.clientY - d.y];
      if (!d.va) {
        if (Math.abs(dx) < EMPIEZA_PX || Math.abs(dx) < Math.abs(dy)) return;
        d.va = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      mover(borde(e), dx);
    },
    onPointerUp: (e: PointerEvent) => {
      if (dedo.current && !dedo.current.va) tocar?.(borde(e));
      dedo.current = null;
    },
    onPointerCancel: () => void (dedo.current = null),
  };
}
