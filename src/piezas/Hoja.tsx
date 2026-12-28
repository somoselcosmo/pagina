import { useEffect, useLayoutEffect, useRef, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { sinRodar } from '../base/dedo';
import { despedir, sinMovimiento } from '../base/movimiento';
import { vigilarAlto, volverA } from '../base/pantalla';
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
  /** Hay algo a medio escribir: un toque por fuera no la cierra, y bajarla tampoco */
  aMedias?: boolean;
  clase?: string;
}

const abiertas: HTMLElement[] = [];
/** Lo que tarda en subir. Un toque por fuera mientras tanto es el segundo de un toque doble: no la cierra. */
const SUBE = 350;

/** Lo que queda debajo de una hoja no se puede tocar ni leer hasta que se cierre. */
function acomodar() {
  document.getElementById('raiz')!.inert = abiertas.length > 0;
  abiertas.forEach((h, i) => {
    h.inert = i !== abiertas.length - 1;
  });
  document.documentElement.classList.toggle('con-hoja', abiertas.length > 0);
}

/** Hoja que sube desde abajo. Se cierra con la X, con «atrás», con Escape, tocando por fuera o bajándola con el dedo. */
export default function Hoja({ titulo, subtitulo, alCerrar, children, pie, cabeza, foco, aMedias, clase = '' }: Props) {
  const fondo = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;
  const desde = useRef(0);
  useCapa(true, 'hoja', alCerrar);

  useEffect(() => {
    const yo = fondo.current!;
    const antes = document.activeElement as HTMLElement | null;
    abiertas.push(yo);
    acomodar();
    desde.current = performance.now();
    (foco?.current ?? hoja.current)?.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && abiertas[abiertas.length - 1] === yo) cerrar.current();
    };
    window.addEventListener('keydown', alTeclear);
    const parar = sinRodar(hoja.current!, () => !!dedo.current);
    const dejarDeMirar = vigilarAlto(hoja.current!);
    return () => {
      window.removeEventListener('keydown', alTeclear);
      parar();
      dejarDeMirar();
      abiertas.splice(abiertas.indexOf(yo), 1);
      acomodar();
      volverA(antes);
    };
    // Solo al abrir y al cerrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const yo = fondo.current!;
    return () => despedir(yo);
  }, []);

  /** Desde dónde se está bajando con el dedo, y si ya va bajando o puede ser un toque. */
  const dedo = useRef<{ y: number; hora: number; baja: boolean } | null>(null);
  const bajar = (y: number, volver = false) => {
    const { style } = hoja.current!;
    style.transition = volver && !sinMovimiento() ? 'transform 0.25s var(--suave)' : 'none';
    style.transform = y > 0 ? `translateY(${y}px)` : '';
  };
  const soltar = (e: PointerEvent, cuenta: boolean) => {
    const de = dedo.current;
    dedo.current = null;
    if (!de?.baja) return;
    const y = e.clientY - de.y;
    // Se cierra si bajó bastante, o poco pero rápido. La copia que se ve salir sigue desde donde quedó.
    if (cuenta && !aMedias && (y > 120 || (y > 36 && y / (e.timeStamp - de.hora) > 0.5))) alCerrar();
    else bajar(0, true);
  };

  return createPortal(
    <div
      className="hoja-fondo"
      ref={fondo}
      onClick={(e) => {
        if (e.target === e.currentTarget && !aMedias && e.timeStamp - desde.current > SUBE) alCerrar();
      }}
    >
      <div className={`hoja ${clase}`} ref={hoja} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo}>
        <div
          className="hoja-cabeza"
          onPointerDown={(e) => {
            dedo.current = e.isPrimary && e.pointerType !== 'mouse' ? { y: e.clientY, hora: e.timeStamp, baja: false } : null;
          }}
          onPointerMove={(e) => {
            const de = dedo.current;
            if (!de) return;
            const y = e.clientY - de.y;
            if (!de.baja && y > 10) {
              de.baja = true;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
            if (de.baja) bajar(aMedias ? y / 4 : y);
          }}
          onPointerUp={(e) => soltar(e, true)}
          onPointerCancel={(e) => soltar(e, false)}
        >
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
