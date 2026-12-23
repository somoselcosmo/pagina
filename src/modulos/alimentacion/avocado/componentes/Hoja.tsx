import { useEffect, useRef, type ReactNode } from 'react';
import { useCapa } from '../lib/useCapa';
import Icono from './Icono';

interface Props {
  titulo: string;
  subtitulo?: ReactNode;
  alCerrar: () => void;
  children: ReactNode;
  /** Botones fijos abajo (siempre visibles, también con el teclado abierto) */
  pie?: ReactNode;
}

/** Hoja que sube desde abajo. Se cierra tocando fuera, con la X, con Escape o con "atrás". */
export default function Hoja({ titulo, subtitulo, alCerrar, children, pie }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useCapa(true, alCerrar);

  // Solo al abrir: foco en la hoja (para lectores de pantalla) y cerrar con Escape.
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Con dos hojas abiertas, solo se cierra la de encima.
      const hojas = document.querySelectorAll('.hoja');
      if (hojas[hojas.length - 1] === ref.current) cerrar.current();
    };
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      // Devolver el foco al botón que abrió la hoja, pero no a un campo de texto
      // (en el celular eso volvería a abrir el teclado).
      if (previo && !(previo instanceof HTMLInputElement) && !(previo instanceof HTMLTextAreaElement)) {
        // Con el dedo no hace falta dibujar el marco del foco (sale después de escribir en un campo).
        const tactil = window.matchMedia('(pointer: coarse)').matches;
        previo.focus?.({ preventScroll: true, ...(tactil && { focusVisible: false }) });
      }
    };
  }, []);

  return (
    <div className="hoja-fondo" onClick={alCerrar}>
      <div
        className="hoja"
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="hoja-cabeza">
          <div>
            <h2>{titulo}</h2>
            {subtitulo && <p className="suave">{subtitulo}</p>}
          </div>
          <button className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="hoja-cuerpo">{children}</div>
        {pie && <div className="hoja-pie">{pie}</div>}
      </div>
    </div>
  );
}
