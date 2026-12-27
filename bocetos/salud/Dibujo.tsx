/* El cuerpo en pantalla: el que se mueve, que se dibuja sin pasar por React, y el que se queda quieto. */
import { useLayoutEffect, useMemo, useState, type CSSProperties, type Ref, type RefObject } from 'react';
import type { Cosas } from './actividades';
import type { Cuerpo as ElCuerpo } from './cuerpo';
import { borde, curva, figura, type Figura, type Parte } from './figura';

export const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.includes('quieta');

/** Lo que mide algo, para dibujar en pixeles de verdad. */
export function useCaja(ref: RefObject<HTMLElement | null>): [w: number, h: number] {
  const [[w, h], setCaja] = useState([0, 0]);
  useLayoutEffect(() => {
    const mira = new ResizeObserver(([e]) => setCaja([Math.round(e.contentRect.width), Math.round(e.contentRect.height)]));
    mira.observe(ref.current!);
    return () => mira.disconnect();
  }, [ref]);
  return [w, h];
}
export const useAncho = (ref: RefObject<HTMLElement | null>) => useCaja(ref)[0];

export const CuerpoVivo = ({ alto, className = '', ref }: { alto: number; className?: string; ref?: Ref<SVGGElement> }) => (
  <g ref={ref} className={`f-cuerpo ${className}`}>
    {['lejos', 'lejos', 'cerca', 'cerca'].map((q, i) => <g key={i} className={q}><path className="pie" /><path className="tapa" /><path /></g>)}
    <g><circle className="late" r={Math.max(2.2, alto * 0.02)} /></g>
  </g>
);
export function pinta(g: SVGGElement, f: Figura, alto: number, x: number, piso: number) {
  const partes: Parte[] = [...f.lejos, f.cuerpo, f.brazo];
  partes.forEach((p, i) => {
    const [pie, tapa, lineas] = g.children[i].children;
    pie.setAttribute('d', p.pie ? curva(p.pie, alto, x, piso, true) : '');
    tapa.setAttribute('d', curva(borde(p), alto, x, piso, true));
    lineas.setAttribute('d', p.lineas.map((l) => curva(l, alto, x, piso)).join(''));
  });
  g.children[4].setAttribute('transform', `translate(${(x + f.corazon.x * alto).toFixed(1)} ${(piso + f.corazon.y * alto).toFixed(1)})`);
}

/** La bicicleta, el balón, la silla… listos para el atributo `d`. */
export function dCosas(c: Cosas | undefined, alto: number, x = 0, piso = 0): string {
  if (!c) return '';
  const p = (a: number, b: number) => `${(x + a * alto).toFixed(1)} ${(piso + b * alto).toFixed(1)}`;
  const n = (v: number) => (v * alto).toFixed(1);
  return (c.redondos ?? []).map((r) => `M${p(r.x - r.r, r.y)}a${n(r.r)} ${n(r.r)} 0 1 0 ${n(2 * r.r)} 0a${n(r.r)} ${n(r.r)} 0 1 0 ${n(-2 * r.r)} 0`).join('') + (c.lineas ?? []).map((l) => `M${l.map(([a, b]) => p(a, b)).join('L')}`).join('');
}

interface QuietoProps {
  c: ElCuerpo;
  cosas?: Cosas;
  /** Lo ancho y lo alto del cuadro, en estaturas. */
  cuadro?: [number, number];
  lineas?: number;
  className?: string;
  style?: CSSProperties;
  conCinta?: boolean;
}
/** El cuerpo quieto, centrado y con los pies en el borde de abajo. Si no cabe a lo ancho, se achica. */
export function Quieto({ c, cosas, cuadro = [0.9, 1.06], lineas = 4, className = '', style, conCinta }: QuietoProps) {
  const { caja, partes, corazon, cinta, otras } = useMemo(() => {
    const H = 100;
    const f = figura(c, lineas);
    const xs = [...f.lejos, f.cuerpo, f.brazo].flatMap((p) => [...p.lineas.flat(), ...(p.pie ?? [])]).map((p) => p.x)
      .concat((cosas?.redondos ?? []).flatMap((r) => [r.x - r.r, r.x + r.r]), (cosas?.lineas ?? []).flat().map(([x]) => x));
    const [a, b] = [Math.min(...xs), Math.max(...xs)];
    const z = Math.max(1, (b - a + 0.04) / cuadro[0]);
    const [w, h] = [cuadro[0] * z * H, cuadro[1] * z * H];
    const [i, j] = f.cintura;
    return {
      caja: `${(((a + b) / 2) * H - w / 2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`,
      partes: [...f.lejos, f.cuerpo, f.brazo].map((p) => ({ pie: p.pie && curva(p.pie, H, 0, 0, true), tapa: curva(borde(p), H, 0, 0, true), d: p.lineas.map((l) => curva(l, H)).join('') })),
      corazon: { cx: f.corazon.x * H, cy: f.corazon.y * H },
      cinta: `M${i.x * H - 1} ${i.y * H}Q${((i.x + j.x) / 2) * H} ${i.y * H + 3.4} ${j.x * H + 1} ${j.y * H}`,
      otras: dCosas(cosas, H),
    };
  }, [c, cosas, cuadro, lineas]);
  return (
    <svg viewBox={caja} preserveAspectRatio="xMidYMax meet" className={`f-quieto ${className}`} style={style} aria-hidden="true">
      {otras && <path className="f-cosas" d={otras} />}
      <g className="f-cuerpo">
        {partes.map((p, k) => <g key={k} className={k < 2 ? 'lejos' : 'cerca'}>{p.pie && <path className="pie" d={p.pie} />}<path className="tapa" d={p.tapa} /><path d={p.d} /></g>)}
        <circle className="late" r={conCinta ? 1.5 : 2.2} {...corazon} />
      </g>
      {conCinta && <path className="f-cinta" d={cinta} />}
    </svg>
  );
}
