import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { despedir } from '../base/movimiento';
import { volverA } from '../base/pantalla';
import { useCapa } from '../base/useCapa';

interface Props {
  titulo: string;
  /** De dónde sale: se abre en un círculo desde ahí, y ahí se vuelve a cerrar */
  x: number;
  y: number;
  clase?: string;
  /** Hay una hoja encima */
  tapada?: boolean;
  alCerrar: () => void;
  alTeclear?: (tecla: string) => void;
  children: ReactNode;
}

/** Una pantalla completa que se abre desde donde se tocó. Se deja con su botón, con «atrás» o con Escape. */
export default function Encima({ titulo, x, y, clase = '', tapada = false, alCerrar, alTeclear, children }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const que = useRef({ alCerrar, alTeclear, tapada });
  que.current = { alCerrar, alTeclear, tapada };
  useCapa(true, 'hoja', alCerrar);
  useEffect(() => {
    const [raiz, antes] = [document.getElementById('raiz')!, document.activeElement];
    caja.current!.focus({ preventScroll: true });
    const alPulsar = (e: KeyboardEvent) => {
      if (que.current.tapada) return;
      if (e.key === 'Escape') que.current.alCerrar();
      else if (!(e.target instanceof HTMLInputElement)) que.current.alTeclear?.(e.key);
    };
    window.addEventListener('keydown', alPulsar);
    return () => {
      window.removeEventListener('keydown', alPulsar);
      raiz.inert = document.documentElement.classList.contains('con-hoja');
      volverA(antes);
    };
  }, []);
  // Cada hoja que se cierra le devuelve los toques a lo de abajo: aquí se le vuelven a quitar.
  useEffect(() => {
    document.getElementById('raiz')!.inert = true;
  }, [tapada]);
  useLayoutEffect(() => {
    const yo = caja.current!;
    return () => despedir(yo);
  }, []);
  return createPortal(
    <div className={`cosecha ${clase}`} ref={caja} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo} inert={tapada} style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
      {children}
    </div>,
    document.getElementById('hojas')!,
  );
}
