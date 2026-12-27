import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Icono from '../../src/piezas/Icono';
import { quieto } from './Corazon';

/** Una hoja que sube desde abajo. En la app ya existe: esta es una copia sencilla, para el boceto. */
export function Hoja({ titulo, abajo, alCerrar, children, pie, clase = '' }: { titulo: string; abajo?: ReactNode; alCerrar: () => void; children: ReactNode; pie?: ReactNode; clase?: string }) {
  const [sale, setSale] = useState(false);
  const cerrar = () => {
    if (quieto()) return alCerrar();
    setSale(true);
    setTimeout(alCerrar, 200);
  };
  const ultimo = useRef(cerrar);
  ultimo.current = cerrar;
  useEffect(() => {
    document.documentElement.classList.add('con-hoja');
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && ultimo.current();
    addEventListener('keydown', tecla);
    return () => {
      document.documentElement.classList.remove('con-hoja');
      removeEventListener('keydown', tecla);
    };
  }, []);
  return (
    <div className={`hoja-fondo${sale ? ' saliendo' : ''}`} onClick={(e) => e.target === e.currentTarget && cerrar()}>
      <section className={`hoja ${clase}`} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="hoja-cabeza">
          <div>
            <h2>{titulo}</h2>
            {abajo}
          </div>
          <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar"><Icono nombre="cerrar" /></button>
        </div>
        <div className="hoja-cuerpo">{children}</div>
        {pie && <div className="hoja-pie">{pie}</div>}
      </section>
    </div>
  );
}

/** Unas opciones con su dibujo encima, en un renglón. */
export function Caras<T extends string>({ opciones, valor, alCambiar, titulo }: { opciones: readonly { id: T; dice: string; dibujo: ReactNode }[]; valor: T | undefined; alCambiar: (v: T) => void; titulo: string }) {
  return (
    <div className="s-caras" role="group" aria-label={titulo} style={{ '--de': opciones.length } as CSSProperties}>
      {opciones.map((o) => (
        <button type="button" key={o.id} aria-pressed={o.id === valor} onClick={() => alCambiar(o.id)}>
          {o.dibujo}
          <span>{o.dice}</span>
        </button>
      ))}
    </div>
  );
}

/** Subir y bajar un número con el dedo, desde donde se ponga. `mide` es cuánto se corre el dedo por cada paso. */
export function useSubir(valor: number, alCambiar: (v: number) => void, { paso, mide, min, max }: { paso: number; mide: number; min: number; max: number }) {
  const de = useRef<{ y: number; v: number } | undefined>(undefined);
  const poner = (v: number) => alCambiar(Math.min(max, Math.max(min, Math.round(v / paso) * paso)));
  return {
    mas: () => poner(valor + paso),
    menos: () => poner(valor - paso),
    dedo: {
      onPointerDown: (e: React.PointerEvent) => {
        if ((e.target as Element).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        de.current = { y: e.clientY, v: valor };
      },
      onPointerMove: (e: React.PointerEvent) => de.current && poner(de.current.v + ((de.current.y - e.clientY) / mide) * paso),
      onPointerUp: () => (de.current = undefined),
      onPointerCancel: () => (de.current = undefined),
    },
  };
}
