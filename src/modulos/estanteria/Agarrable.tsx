import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { sinRodar } from '../../base/dedo';
import { CLASES } from './clases';
import { Cinta, Tapa } from './Cosas';
import { dondeVa } from './textos';
import type { Cosa } from './tipos';

/** La tapa, con la cinta que se agarra. Con el teclado se mueve con las flechas. */
export default function Agarrable({ x, va, ir }: { x: Cosa; va: number; ir: (n: number) => void }) {
  const { paso } = CLASES[x.clase];
  const agarre = useRef<HTMLDivElement>(null);
  const dedo = useRef<{ y: number; va: number; alto: number } | null>(null);
  const [agarrada, setAgarrada] = useState(false);
  useEffect(() => sinRodar(agarre.current!, () => !!dedo.current), []);

  const agarrar = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dedo.current = { y: e.clientY, va, alto: e.currentTarget.parentElement!.offsetHeight };
    setAgarrada(true);
  };
  const soltar = () => {
    dedo.current = null;
    setAgarrada(false);
  };
  const conTecla = (e: KeyboardEvent) => {
    const corre = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, PageDown: paso * 2, PageUp: -paso * 2 }[e.key];
    const a = e.key === 'Home' ? 0 : e.key === 'End' ? x.largo : corre && va + corre;
    if (a === undefined) return;
    e.preventDefault();
    ir(a);
  };
  const { largo, de } = dondeVa(x, va);
  return (
    <Tapa x={x} conCinta>
      <Cinta parte={va / x.largo} />
      <div
        className="e-agarre"
        ref={agarre}
        data-agarrada={agarrada || undefined}
        style={{ '--va': va / x.largo } as CSSProperties}
        role="slider"
        tabIndex={0}
        aria-label="La cinta: hasta dónde vas"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={x.largo}
        aria-valuenow={va}
        aria-valuetext={`${largo} ${de}`}
        onPointerDown={agarrar}
        onPointerMove={(e) => dedo.current && ir(dedo.current.va + ((e.clientY - dedo.current.y) / dedo.current.alto) * x.largo)}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onKeyDown={conTecla}
      />
    </Tapa>
  );
}
