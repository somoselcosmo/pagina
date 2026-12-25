/* La semana colgada en el patio. Cada hoja pesa lo que tiene escrito: la cuerda baja donde el día viene cargado. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { DIAS, diaSemana, enRojo } from './dias';
import { GARABATO } from './dibujos';
import type { Cosa } from './HojaDia';

export interface Dia {
  fecha: string;
  cosas: readonly Cosa[];
}
const ANCHO = 360, DESDE = -8, HASTA = 368, MEDIA = 35, GANCHO = 24;
/** Las dos cuerdas: dónde se amarran y en qué punto cuelga cada hoja. */
const CUERDAS = [
  { y: 78, xs: [48, 136, 224, 312] },
  { y: 208, xs: [50, 142, 234] },
];
export const peso = (n: number) => 1 + n * 1.15;
const altoDe = (n: number) => 62 + Math.max(1, n) * 8;

/** Los pesos llegan rebotando, como cuando se cuelga algo de una cuerda. */
function useResorte(meta: readonly number[], quieta: boolean) {
  const [va, setVa] = useState(() => meta.map((m) => (quieta ? m : 0)));
  const fisica = useRef({ x: va.slice(), v: meta.map(() => 0) });
  const llave = meta.join();
  useEffect(() => {
    if (quieta || matchMedia('(prefers-reduced-motion: reduce)').matches) return setVa([...meta]);
    let id = 0, antes = performance.now();
    const paso = (t: number) => {
      const dt = Math.min(0.032, (t - antes) / 1000), f = fisica.current;
      antes = t;
      let mueve = false;
      meta.forEach((m, i) => {
        f.v[i] += ((m - f.x[i]) * 190 - f.v[i] * 9) * dt;
        f.x[i] += f.v[i] * dt;
        mueve ||= Math.abs(m - f.x[i]) > 0.01 || Math.abs(f.v[i]) > 0.02;
      });
      setVa(f.x.slice());
      if (mueve) id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [llave, quieta]);
  return va;
}

/** Cuánto baja una cuerda en cada punto: un poco en la mitad, y más donde cuelga lo pesado. */
function curva(y0: number, cuelgan: { x: number; p: number }[]) {
  return (x: number) => {
    const t = (x - DESDE) / (HASTA - DESDE);
    return y0 + 30 * t * (1 - t) + cuelgan.reduce((s, c) => s + c.p * 4.4 * Math.exp(-(((x - c.x) / 47) ** 2)), 0);
  };
}

const Media = () => (
  <g className="t-media">
    <path d="M-9-4H9V30C9 36 14 38 20 40C28 43 27 54 18 54H2C-5 54-9 49-9 43Z" fill="#e5484f" />
    <path d="M-11-6H11V6H-11Z" fill="#fff4ea" />
    <path d="M-9 20H9M-9 28H9" stroke="#fff4ea" strokeWidth="3" />
  </g>
);
const Gancho = ({ x, y }: { x: number; y: number }) => <path className="t-gancho" transform={`translate(${x} ${y})`} d="M-3-9H3L2.200 7H-2.200Z" />;

function Patio({ noche }: { noche: boolean }) {
  const hojas = [[352, 236, 15], [334, 250, 13], [350, 262, 17], [316, 262, 11], [330, 274, 14], [352, 286, 15], [306, 276, 9], [338, 296, 12], [318, 290, 10], [356, 214, 12], [340, 226, 10]];
  return (
    <g>
      <rect className="t-cielo" y="-200" width={ANCHO} height="560" fill="url(#t-cielo)" />
      {noche && <g className="r-estrellas" fill="#fff">{[[150, 24, 1.2], [196, 46, 1], [236, 20, 1.5], [272, 52, 1.1], [336, 30, 1.3], [118, 58, 1], [30, 72, 1.1], [300, 78, 1], [88, 128, 1], [262, 120, 1.2]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>}
      {!noche && <path d="M196 40c3-13 23-14 27-2 12-5 21 11 9 16H192c-13-1-9-15 4-14zM40 62c2-9 16-10 19-1 9-3 14 8 6 11H38c-9-1-6-11 2-10z" fill="#fff" opacity="0.900" />}
      <path className="t-monte" d="M0 176C46 140 84 150 124 164C170 132 214 140 250 146C292 122 330 132 360 146V360H0Z" />
      <path className="t-monte-2" d="M0 216C60 188 110 200 170 208S290 184 360 202V360H0Z" />
      {noche && <g fill="#ffd27a">{[[22, 186], [48, 172], [70, 190], [96, 176], [122, 192], [150, 180], [184, 170], [206, 188], [236, 172], [262, 186], [288, 166], [318, 182], [342, 170], [38, 204], [110, 208], [196, 204], [276, 202]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.2 : 1.7} opacity={i % 2 ? 0.95 : 0.55} />)}</g>}
      <path className="t-muro" d="M0 262H360V400H0Z" />
      <path className="t-teja" d={`M-4 262${Array.from({ length: 21 }, () => 'a9 8 0 0 1 18 0').join('')}V252H-4Z`} />
      <path className="t-ladrillo" d="M20 296H56M84 318H118M24 340H52M146 296H176M196 330H232M250 304H278M118 350H150M40 366H72M210 360H246" />
      <g className="t-veranera">
        {hojas.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} data-tono={i % 3} />)}
        {hojas.map(([x, y], i) => <circle key={`f${i}`} cx={x - 3} cy={y - 2} r="2" fill="#fff3c9" />)}
      </g>
    </g>
  );
}

interface Props {
  dias: readonly Dia[];
  hoy: string;
  noche: boolean;
  quieta: boolean;
  /** Se está pasando algo a otro día: las hojas esperan */
  esperan: boolean;
  alTocar: (fecha: string) => void;
}
export default function Tendedero({ dias, hoy, noche, quieta, esperan, alTocar }: Props) {
  const pesos = useResorte(dias.map((d) => peso(d.cosas.length)), quieta);
  let i = 0;
  return (
    <svg className="t-patio" viewBox={`0 0 ${ANCHO} 372`} data-esperan={esperan || undefined}>
      <defs>
        <linearGradient id="t-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.350" stopColor={noche ? '#231a52' : '#8fcdf0'} />
          <stop offset="0.620" stopColor={noche ? '#5b3f98' : '#cdeaf6'} />
          <stop offset="0.800" stopColor={noche ? '#b06aa4' : '#f3ece0'} />
        </linearGradient>
      </defs>
      <Patio noche={noche} />
      {CUERDAS.map(({ y: y0, xs }, fila) => {
        const aqui = xs.map((x, k) => ({ x, d: dias[i + k], p: pesos[i + k] }));
        i += xs.length;
        const extra = fila ? [{ x: 314, p: 0.9 }] : [];
        const y = curva(y0, [...aqui, ...extra]);
        const puntos = Array.from({ length: 48 }, (_, k) => DESDE + (k * (HASTA - DESDE)) / 47);
        const luces = Array.from({ length: 13 }, (_, k) => 6 + k * 29).filter((x) => aqui.every((a) => Math.abs(a.x - x) > GANCHO + 6) && Math.abs(x - 314) > 12);
        return (
          <g key={fila}>
            <path className="t-cuerda" d={`M${puntos.map((x) => `${x.toFixed(1)} ${y(x).toFixed(1)}`).join('L')}`} />
            {luces.map((x, k) => <circle key={x} className="r-bombillo" cx={x} cy={y(x) + 5} r="4" fill={['#ffd45c', '#ff7f9f', '#7fe3d0'][(k + fila) % 3]} style={{ animationDelay: `${(k * 0.43) % 2}s` }} />)}
            {aqui.map(({ x, d }, k) => {
              const a = y(x - GANCHO), b = y(x + GANCHO), n = d.cosas.length, alto = altoDe(n), rojo = enRojo(d.fecha);
              const dia = DIAS[diaSemana(d.fecha)];
              return (
                <g key={d.fecha} transform={`translate(${x} ${(a + b) / 2}) rotate(${(Math.atan2(b - a, GANCHO * 2) * 180) / Math.PI})`}>
                  <g className="t-hoja" role="button" tabIndex={0} aria-label={`${dia} ${+d.fecha.slice(8)}: ${n === 1 ? 'una cosa' : n ? `${n} cosas` : 'libre'}`} data-hoy={d.fecha === hoy || undefined} data-pesada={n > 3 || undefined} style={{ '--n': k + fila * 4 } as CSSProperties} onClick={() => alTocar(d.fecha)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && alTocar(d.fecha)}>
                    <path className="t-sombra" d={`M${-MEDIA + 3}-1H${MEDIA + 3}V${alto + 3}H${-MEDIA + 3}Z`} />
                    <path className="t-papel" d={`M${-MEDIA}-5H${MEDIA}V${alto - 12}L${MEDIA - 12} ${alto}H${-MEDIA}Z`} />
                    <path className="t-doblez" d={`M${MEDIA} ${alto - 12}H${MEDIA - 12}V${alto}Z`} />
                    <text className="t-dia" y="17">{d.fecha === hoy ? 'hoy' : dia}</text>
                    <text className="t-numero" y="49" data-rojo={rojo || undefined}>{+d.fecha.slice(8)}</text>
                    {d.cosas.slice(0, 6).map((c, j) => (
                      <g key={c.id} className="t-renglon" data-de={c.de} data-hecha={c.hecha || undefined} transform={`translate(-22 ${60 + j * 8})`}>
                        <circle r="2.300" cx="-2" />
                        <path d={GARABATO} transform={`translate(5 0) scale(${0.95 + ((c.que.length * 7) % 9) / 14} 0.420)`} />
                      </g>
                    ))}
                    {!n && <text className="t-libre" y="65">libre</text>}
                  </g>
                </g>
              );
            })}
            {aqui.flatMap(({ x }) => [x - GANCHO, x + GANCHO]).map((x) => <Gancho key={x} x={x} y={y(x)} />)}
            {!!fila && <g transform={`translate(314 ${y(314)})`}><Media /><Gancho x={0} y={0} /></g>}
          </g>
        );
      })}
    </svg>
  );
}
