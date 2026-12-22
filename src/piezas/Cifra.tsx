import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ajustarCifra } from '../base/cifra';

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

/** Cuánto agrandó la letra la persona en su celular (1 = normal). */
const escalaLetra = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;

/** Un número grande que se estira o se aprieta para llenar su espacio sin salirse. */
export default function Cifra({ texto, tamano = 60 }: { texto: string; tamano?: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const ancho = useAncho(ref);
  const a = ajustarCifra(texto, ancho, tamano * escalaLetra());
  return (
    <p ref={ref} className="cifra" style={{ fontSize: a.tamano, fontStretch: `${a.estirado}%` }}>
      {texto}
    </p>
  );
}
