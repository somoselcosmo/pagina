/* Los minutos como una pista: se corre el cuerpo con el dedo hasta donde llegó. */
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { sinMovimiento } from '../../../base/movimiento';
import { ACTIVIDADES } from '../actividades';
import { useDeLado } from '../deLado';
import { CuerpoVivo, dCosas, pinta, useAncho } from '../Dibujo';
import { curva, figura } from '../figura';
import type { Que } from '../tipos';

const [ALTO, X0, PISO, DERECHA] = [88, 30, 116, 40];
/** Cada cuántos pixeles queda una estela. */
const CADA = 7;
/** Hasta dónde llega la pista: dos horas, y si es más, lo que haga falta. */
const topeDe = (min: number) => Math.max(120, Math.ceil(min / 60) * 60);

export default function Pista({ que, min, max, alMin }: { que: Que; min: number; max: number; alMin: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [elCuerpo, susCosas, huellas, linea] = [useRef<SVGGElement>(null), useRef<SVGPathElement>(null), useRef<SVGGElement>(null), useRef<SVGPathElement>(null)];
  const x = useRef(X0);
  const w = useAncho(caja);
  const a = ACTIVIDADES[que];
  // Se alarga, pero no se encoge: se movería debajo del dedo.
  const [tope, setTope] = useState(() => topeDe(min));
  if (min > tope) setTope(topeDe(min));
  const cabe = w - X0 - DERECHA;
  const k = cabe / tope;
  const numeros = tope <= 180 ? 30 : tope <= 360 ? 60 : 120;

  /** En qué momento va el cuerpo al llegar a ese punto. */
  const en = useMemo(() => (px: number) => Math.max(0, a.foto + (px - X0) / (ALTO * (a.avanza || 0.8))), [a]);
  const estela = useMemo(() => (cabe > 0 ? Array.from({ length: Math.floor(cabe / CADA) + 1 }, (_, i) => X0 + i * CADA).map((px) => ({ px, d: figura(a.en(en(px)), 2).estela.map((l) => curva(l, ALTO, px, PISO)).join('') })) : []), [cabe, a, en]);

  // Con «useLayoutEffect» se apaga en el mismo momento en que se quita el dibujo, sin alcanzar a pintar un cuadro de más.
  useLayoutEffect(() => {
    if (!w) return;
    const meta = X0 + min * k;
    let id = 0;
    const cuadro = () => {
      const falta = meta - x.current;
      x.current = Math.abs(falta) < 0.4 || sinMovimiento() ? meta : x.current + falta * 0.24;
      const llego = x.current === meta;
      const t = llego && a.foto < 0 ? a.foto : en(x.current);
      pinta(elCuerpo.current!, figura(a.en(t)), ALTO, x.current, PISO);
      susCosas.current!.setAttribute('d', dCosas(a.cosas?.(t), ALTO, x.current, PISO));
      linea.current!.setAttribute('d', `M${X0} ${PISO + 0.5}H${x.current.toFixed(1)}`);
      estela.forEach(({ px }, i) => huellas.current!.children[i].setAttribute('opacity', px < x.current - 5 ? String(0.12 + 0.38 * ((px - X0) / (x.current - X0 || 1)) ** 1.5) : '0'));
      if (!llego) id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, min, k, a, en, estela]);

  const llevar = (px: number) => alMin(Math.min(tope, Math.max(5, Math.round((px - X0) / k / 5) * 5)));
  const conDedo = useDeLado(caja, { mover: llevar, tocar: llevar });
  const conTecla = (e: KeyboardEvent) => {
    const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
    if (!d) return;
    e.preventDefault();
    alMin(Math.min(max, Math.max(5, min + d)));
  };
  return (
    <div className="sa-pista" ref={caja} style={{ height: PISO + 30 }} role="slider" tabIndex={0} aria-label="Minutos" aria-valuemin={5} aria-valuemax={max} aria-valuenow={min} aria-valuetext={`${min} minutos`} onKeyDown={conTecla} {...conDedo}>
      {w > 0 && (
        <svg width={w} height={PISO + 30} aria-hidden="true">
          <path className="piso" d={`M0 ${PISO + 0.5}H${w}${Array.from({ length: (tope / numeros) * 6 + 1 }, (_, i) => `M${(X0 + ((i * numeros) / 6) * k).toFixed(1)} ${PISO + 1}v${i % 6 ? 5 : 10}`).join('')}`} />
          {Array.from({ length: Math.floor(tope / numeros) + 1 }, (_, i) => (
            <text key={i} x={X0 + i * numeros * k} y={PISO + 26} textAnchor="middle">
              {i * numeros}
            </text>
          ))}
          <g ref={huellas} className="sa-deja">
            {estela.map((e) => (
              <path key={e.px} d={e.d} opacity="0" />
            ))}
          </g>
          <path ref={linea} className="sa-recorrido" />
          <path ref={susCosas} className="sa-cosas" />
          <CuerpoVivo ref={elCuerpo} alto={ALTO} className="yo" />
        </svg>
      )}
    </div>
  );
}
