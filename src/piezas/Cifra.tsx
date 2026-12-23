import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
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

interface Props {
  texto: string;
  /** Lo que se dibuja mientras el número cuenta hasta `texto`, que es el que se acomoda en el espacio */
  children?: ReactNode;
  tamano?: number;
  /** Va después del número, en letra normal: «kcal», «kg» */
  unidad?: string;
}

/** Un número grande que se estira o se aprieta para llenar su espacio sin salirse. */
export default function Cifra({ texto, children = texto, tamano = 60, unidad }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const ancho = useAncho(ref);
  const letra = escalaLetra();
  // La unidad va de un tamaño fijo: se le aparta su espacio y el número se acomoda en el resto.
  const apartado = unidad ? (unidad.length * 12 + 8) * letra : 0;
  const a = ajustarCifra(texto, ancho - apartado, tamano * letra);
  return (
    <p ref={ref} className="cifra" style={{ fontSize: a.tamano, fontStretch: `${a.estirado}%` }}>
      {children}
      {unidad && <span className="unidad"> {unidad}</span>}
    </p>
  );
}
