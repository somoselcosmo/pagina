import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Dibujo from './Dibujo';
import type { Cosa } from './tipos';

const VUELA_MS = 520;
const LADO = 46;

export interface Viaje {
  id: string;
  cosa: Cosa;
  /** Dónde está el chulo que se tocó, y dónde está la bolsa. */
  desde: DOMRect;
  hasta: DOMRect;
}

/** Lo que se marca salta de su renglón a la bolsa: hace un arco y cae adentro. */
export default function Vuelo({ viaje, alCaer, alAcabar }: { viaje: Viaje; alCaer: () => void; alAcabar: () => void }) {
  const yo = useRef<HTMLDivElement>(null);
  const avisos = useRef({ alCaer, alAcabar });
  avisos.current = { alCaer, alAcabar };
  const { desde: a, hasta: b, cosa } = viaje;
  useEffect(() => {
    // La boca de la bolsa queda a un poco más de la tercera parte de su alto.
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height * 0.36 - (a.top + a.height / 2);
    const alza = Math.min(-60, y * 0.18 - 60);
    const paso = yo.current!.animate(
      [
        { transform: 'translate(0, 0) scale(0.55) rotate(0deg)', opacity: 0.4 },
        { transform: `translate(${x * 0.42}px, ${y * 0.5 + alza}px) scale(1.25) rotate(-14deg)`, opacity: 1, offset: 0.42 },
        { transform: `translate(${x}px, ${y - 34}px) scale(1) rotate(10deg)`, opacity: 1, offset: 0.8 },
        { transform: `translate(${x}px, ${y - 4}px) scale(0.75) rotate(4deg)`, opacity: 0 },
      ],
      { duration: VUELA_MS, easing: 'cubic-bezier(0.35, 0, 0.45, 1)', fill: 'forwards' },
    );
    const cae = window.setTimeout(() => avisos.current.alCaer(), VUELA_MS * 0.86);
    paso.onfinish = () => avisos.current.alAcabar();
    return () => {
      window.clearTimeout(cae);
      paso.onfinish = null;
      paso.cancel();
    };
  }, [a, b]);
  return createPortal(
    <div ref={yo} className="volando" aria-hidden="true" style={{ left: a.left + a.width / 2 - LADO / 2, top: a.top + a.height / 2 - LADO / 2 }}>
      <Dibujo cosa={cosa} />
    </div>,
    document.body,
  );
}
