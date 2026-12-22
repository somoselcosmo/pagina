import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useCapa } from '../base/useCapa';
import Icono from './Icono';

interface Props {
  titulo: string;
  subtitulo?: ReactNode;
  alCerrar: () => void;
  children: ReactNode;
  /** Botones fijos abajo: siempre a la vista, también con el teclado abierto */
  pie?: ReactNode;
  /** Reemplaza al título visible (el título se sigue leyendo en voz alta) */
  cabeza?: ReactNode;
  /** Qué queda listo para escribir al abrir */
  foco?: RefObject<HTMLElement | null>;
  /** Hay algo a medio escribir: un toque por fuera no la cierra */
  aMedias?: boolean;
  clase?: string;
}

const abiertas: HTMLElement[] = [];

/** Lo que queda debajo de una hoja no se puede tocar ni leer hasta que se cierre. */
function acomodar() {
  document.getElementById('raiz')!.inert = abiertas.length > 0;
  abiertas.forEach((h, i) => {
    h.inert = i !== abiertas.length - 1;
  });
  document.documentElement.classList.toggle('con-hoja', abiertas.length > 0);
}

/** Hoja que sube desde abajo. Se cierra con la X, con «atrás», con Escape o tocando por fuera. */
export default function Hoja({ titulo, subtitulo, alCerrar, children, pie, cabeza, foco, aMedias, clase = '' }: Props) {
  const fondo = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  useCapa(true, 'hoja', alCerrar);

  useEffect(() => {
    const yo = fondo.current!;
    const antes = document.activeElement as HTMLElement | null;
    abiertas.push(yo);
    acomodar();
    (foco?.current ?? hoja.current)?.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && abiertas[abiertas.length - 1] === yo) cerrar.current();
    };
    window.addEventListener('keydown', alTeclear);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      abiertas.splice(abiertas.indexOf(yo), 1);
      acomodar();
      // El foco vuelve al botón que la abrió, pero no a un campo: eso abriría el teclado otra vez.
      if (antes?.isConnected && !(antes instanceof HTMLInputElement) && !(antes instanceof HTMLTextAreaElement)) {
        antes.focus({ preventScroll: true });
      }
    };
    // Solo al abrir y al cerrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div
      className="hoja-fondo"
      ref={fondo}
      onClick={(e) => {
        if (e.target === e.currentTarget && !aMedias) alCerrar();
      }}
    >
      <div className={`hoja ${clase}`} ref={hoja} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="hoja-cabeza">
          {cabeza ?? (
            <div>
              <h2>{titulo}</h2>
              {subtitulo && <p className="suave">{subtitulo}</p>}
            </div>
          )}
          <button type="button" className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </div>
        <div className="hoja-cuerpo">{children}</div>
        {pie && <div className="hoja-pie">{pie}</div>}
      </div>
    </div>,
    document.getElementById('hojas')!,
  );
}
