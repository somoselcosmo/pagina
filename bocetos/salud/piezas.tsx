/* Lo que usan varias pantallas del boceto. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import Icono from '../../src/piezas/Icono';
import { quieto } from './Dibujo';

export function Hoja({ titulo, bajo, alCerrar, children, pie, clase = '' }: { titulo: string; bajo?: ReactNode; alCerrar: () => void; children: ReactNode; pie?: ReactNode; clase?: string }) {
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
          <div><h2>{titulo}</h2>{bajo && <p className="suave">{bajo}</p>}</div>
          <button type="button" className="boton-icono" onClick={cerrar} aria-label="Cerrar"><Icono nombre="cerrar" /></button>
        </div>
        <div className="hoja-cuerpo">{children}</div>
        {pie && <div className="hoja-pie">{pie}</div>}
      </section>
    </div>
  );
}

/** Más y menos, con el número en la mitad. En `que` va lo que cambia cada toque: «5 minutos». */
export function MasMenos({ n, dice, de, alCambiar, paso = 1, min = 0, max = 999, que }: { n: number; dice?: string; de: string; alCambiar: (n: number) => void; paso?: number; min?: number; max?: number; que: string }) {
  const va = (d: number) => alCambiar(Math.min(max, Math.max(min, Math.round((n + d) * 10) / 10)));
  return (
    <div className="f-masmenos">
      <button type="button" onClick={() => va(-paso)} disabled={n <= min} aria-label={`Quitar ${que}`}><Icono nombre="menos" grosor={2.4} /></button>
      <p aria-live="polite"><b>{dice ?? String(n).replace('.', ',')}</b> {de}</p>
      <button type="button" onClick={() => va(paso)} disabled={n >= max} aria-label={`Sumar ${que}`}><Icono nombre="mas" grosor={2.4} /></button>
    </div>
  );
}

export const Fuente = ({ de }: { de: readonly [string, string] }) => <p className="f-fuente">Sale de: <a href={de[1]} target="_blank" rel="noreferrer">{de[0]}</a>.</p>;

/** Un texto grande, en dos renglones que no se parten. */
export const Grande = ({ en, abre }: { en: readonly string[]; abre?: boolean }) => <p className={`f-respuesta${abre ? ' f-abre' : ''}`}>{en.map((r, i) => <span key={i}>{r} </span>)}</p>;
