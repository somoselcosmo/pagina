/*
 * El molde de las instrucciones: sirve para todos los módulos, y cada uno pone sus pasos y su color.
 * Un paso a la vez, con «Saltar». Si hay un paso importante, «Saltar» lleva a él: es lo único que siempre se ve.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { IdModulo } from '../../src/modulos/catalogo';
import Icono from '../../src/piezas/Icono';

export interface Paso {
  id: string;
  titulo: string;
  dice: string;
  que: ReactNode;
  /** No se salta */
  importante?: true;
  boton?: string;
}

interface Props {
  de: IdModulo;
  /** Las clases del módulo, si tiene letra propia */
  clase?: string;
  pasos: readonly Paso[];
  alTerminar: () => void;
}

export default function Instrucciones({ de, clase = '', pasos, alTerminar }: Props) {
  const [n, setN] = useState(0);
  const [atras, setAtras] = useState(false);
  const [salto, setSalto] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const cuerpo = useRef<HTMLElement>(null);
  /** En un celular pequeño queda algo más abajo: se nota, y en lo importante el botón primero lleva hasta allá. */
  const [hayMas, setHayMas] = useState(false);
  useEffect(() => {
    const c = cuerpo.current!;
    const mira = () => setHayMas(c.scrollHeight - c.clientHeight - c.scrollTop > 24);
    const o = new ResizeObserver(mira);
    for (const x of [c, ...c.children]) o.observe(x);
    c.addEventListener('scroll', mira, { passive: true });
    mira();
    return () => {
      o.disconnect();
      c.removeEventListener('scroll', mira);
    };
  }, [n]);
  const paso = pasos[n];
  const importante = pasos.findIndex((p) => p.importante);
  const ultimo = salto || n === pasos.length - 1;
  const ir = (a: number) => {
    setAtras(a < n);
    setN(a);
    // Con lector de pantalla, se sigue leyendo desde el título nuevo.
    requestAnimationFrame(() => titulo.current?.focus({ preventScroll: true }));
  };
  const volver = () => {
    setSalto(false);
    ir(n - 1);
  };
  const saltar = () => {
    if (importante <= n) return alTerminar();
    setSalto(true);
    ir(importante);
  };
  const faltaLeer = !!paso.importante && hayMas;
  const seguir = () => {
    if (faltaLeer) cuerpo.current!.scrollBy({ top: cuerpo.current!.clientHeight * 0.8, behavior: 'smooth' });
    else if (ultimo) alTerminar();
    else ir(n + 1);
  };
  return (
    <div className={`app modulo-${de} ${clase} ins`}>
      <header className="ins-cabeza">
        {n > 0 ? (
          <button type="button" className="boton-icono" onClick={volver} aria-label="Paso anterior">
            <Icono nombre="atras" />
          </button>
        ) : (
          <i />
        )}
        <div className="ins-pasos" role="progressbar" aria-label="Instrucciones" aria-valuemin={1} aria-valuemax={pasos.length} aria-valuenow={n + 1}>
          {pasos.map((p, i) => (
            <i key={p.id} className={i <= n ? 'ya' : ''} />
          ))}
        </div>
        {paso.importante || n === pasos.length - 1 ? (
          <i />
        ) : (
          <button type="button" className="ins-saltar" onClick={saltar}>
            Saltar
          </button>
        )}
      </header>
      <main className={`ins-cuerpo paso-${paso.id}${atras ? ' atras' : ''}`} key={paso.id} ref={cuerpo}>
        <h1 ref={titulo} tabIndex={-1}>
          {paso.titulo}
        </h1>
        <p className="ins-dice">{paso.dice}</p>
        {paso.que}
      </main>
      <footer className={`ins-pie${hayMas ? ' hay-mas' : ''}`}>
        <button type="button" className="boton" onClick={seguir}>
          {faltaLeer ? 'Seguir leyendo' : salto ? 'Entendido, entrar' : (paso.boton ?? 'Siguiente')}
        </button>
      </footer>
    </div>
  );
}
