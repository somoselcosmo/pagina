import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { sinMovimiento } from '../../base/movimiento';

export type Clima = 'despejado' | 'sol' | 'neblina' | 'nublado' | 'ventarron' | 'lluvia' | 'tormenta';

/** La lana de cada clima. A la izquierda del cielo, frías; a la derecha, cálidas. Entre peor el día, más oscuras: se entienden sin distinguir colores. */
export const LANAS: Record<Clima, string> = {
  despejado: '#8fd0e6',
  sol: '#f6bf3c',
  neblina: '#7fae9f',
  nublado: '#b5b2aa',
  ventarron: '#dd7d46',
  lluvia: '#355f98',
  tormenta: '#7a3b69',
};
/** Lana sin teñir: un día sin marcar. */
export const CRUDA = '#efe4cf';

/** Empieza arriba en el centro, baja por un lado hasta la punta y sube por el otro. */
const CONTORNO = 'M150 16C156 16 161 19 165 24L254 117C261 125 261 133 255 141L164 267C157 277 143 277 136 267L45 141C39 133 39 125 46 117L135 24C139 19 144 16 150 16';

const puntos = (y = 0) => (
  <>
    <circle className="k-ojo" cx="-27" cy={y} r="6.6" />
    <circle className="k-ojo" cx="27" cy={y} r="6.6" />
    <circle className="k-brillo" cx="-24.7" cy={y - 2.3} r="2" />
    <circle className="k-brillo" cx="29.3" cy={y - 2.3} r="2" />
  </>
);
const linea = (d: string) => <path className="k-tinta" d={d} strokeWidth="4.6" />;

/** Cada clima, con su cara. */
const CARAS: Record<Clima, ReactNode> = {
  despejado: linea('M-36-1C-33 6-23 6-20-1M20-1C23 6 33 6 36-1M-12 9C-7 22 7 22 12 9'),
  sol: (
    <>
      {linea('M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3')}
      <path className="k-boca" d="M-14 8C-13 28 13 28 14 8Z" />
    </>
  ),
  neblina: (
    <>
      <path className="k-ojo" d="M-34 0A7 7 0 0 0-20 0ZM20 0A7 7 0 0 0 34 0Z" />
      {linea('M-37 0H-17M17 0H37')}
      <ellipse className="k-boca" cx="0" cy="16" rx="5.5" ry="7" />
    </>
  ),
  nublado: (
    <>
      {puntos()}
      {linea('M-10 14C-5 16 5 16 10 14')}
    </>
  ),
  ventarron: (
    <>
      <circle className="k-blanco" cx="-27" cy="0" r="9.5" />
      <circle className="k-blanco" cx="27" cy="0" r="9.5" />
      <circle className="k-ojo" cx="-25" cy="1" r="3.8" />
      <circle className="k-ojo" cx="29" cy="1" r="3.8" />
      {linea('M-39-19C-34-25-25-25-20-21M39-19C34-25 25-25 20-21M-14 17C-10 10-6 10-3 16S4 22 7 16 12 11 15 15')}
    </>
  ),
  lluvia: (
    <>
      {puntos(1)}
      {linea('M-39-9L-22-16M39-9L22-16M-10 20C-6 11 6 11 10 20')}
      <path className="k-gota" d="M-33 12C-40 22-38 29-32 29S-25 22-33 12Z" />
    </>
  ),
  tormenta: (
    <>
      {puntos(3)}
      {linea('M-40-15L-19-6M40-15L19-6M-15 20l6-7 6 7 6-7 6 7 6-7')}
    </>
  ),
};

/** Un moño de la cola, centrado en 0,0. Cada uno es un día y lleva el color de su lana. */
export const Mono = ({ color, ...p }: { color: string; transform?: string }) => (
  <g className="k-mono" style={{ '--mono': color } as CSSProperties} {...p}>
    <path d="M0 0L-15-9Q-20-11-20-5V5Q-20 11-15 9ZM0 0L15-9Q20-11 20-5V5Q20 11 15 9Z" />
    <circle r="4.6" />
  </g>
);

/** Por dónde va cada moño cuando la cometa está quieta: sitio y giro. */
const PUESTOS = [[123, 296, -14], [133, 319, -52], [159, 327, -92], [185, 323, -104], [209, 330, -50], [215, 353, 8], [199, 374, 48]] as const;
/** la de su presentación: un moño de cada clima. */
export const DE_TODOS: readonly string[] = [LANAS.sol, LANAS.despejado, LANAS.ventarron, LANAS.neblina, LANAS.nublado, LANAS.lluvia, LANAS.tormenta];

interface Props {
  clima?: Clima;
  /** Qué parte del contorno va pintada, de 0 a 1. Sube por los dos lados, desde la punta. */
  parte?: number;
  /** Los siete últimos días, del más nuevo al más viejo. Sin ellos, va sin cola */
  cola?: readonly string[];
  /** Cuántas veces se ha pintado aquí mismo: cada una, alza el vuelo */
  veces?: number;
}

/** La cometa de Ánimo: su cara es el clima de hoy, y los moños de la cola, los últimos siete días. Al tocarla se mece. */
export default function Cometa({ clima = 'despejado', parte = 1, cola, veces = 0 }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const mecer = (alto = 6) => {
    if (sinMovimiento()) return;
    raiz.current?.animate([{ transform: 'none' }, { transform: `translateY(-${alto}%) rotate(-9deg)` }, { transform: `translateY(-${alto / 2}%) rotate(6deg)` }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
    raiz.current?.querySelector('.k-cara')?.animate([{ transform: 'none' }, { transform: 'scaleY(0.1)' }, { transform: 'none' }], { duration: 380, delay: 90, easing: 'ease-in-out' });
  };
  useEffect(() => {
    if (veces) mecer(12);
  }, [veces]);

  const p = Math.min(1, parte) * 100;
  const cuerpo = (
    <>
      <path className="k-papel" d={`${CONTORNO}Z`} />
      <path className="k-tela" d="M150 22L48 129H150ZM150 129H252L150 268Z" />
      <path className="k-pista" d={`${CONTORNO}Z`} strokeWidth="14" />
      {p > 0 && <path className="k-avance" d={CONTORNO} strokeWidth="14" pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} />}
      <g transform="translate(150 124) scale(1.3)">
        <ellipse className="k-mejilla" cx="-43" cy="12" rx="8.5" ry="5.5" />
        <ellipse className="k-mejilla" cx="43" cy="12" rx="8.5" ry="5.5" />
        <g key={clima} className="k-cara">
          {CARAS[clima]}
        </g>
      </g>
    </>
  );
  return (
    <div className="cometa" data-clima={clima} ref={raiz} onClick={() => mecer()}>
      {cola ? (
        <svg viewBox="22 0 260 400" aria-hidden="true" focusable="false">
          <path className="k-cola" d="M126 272C118 292 122 312 142 322 162 332 180 318 198 324 220 332 222 356 206 370 200 376 194 382 192 392" strokeWidth="5" />
          {PUESTOS.map(([x, y, giro], i) => (
            <Mono key={i} color={cola[i] ?? CRUDA} transform={`translate(${x} ${y}) rotate(${giro}) scale(.82)`} />
          ))}
          <g transform="rotate(10 150 140)">{cuerpo}</g>
        </svg>
      ) : (
        <svg viewBox="30 4 240 284" aria-hidden="true" focusable="false">
          {cuerpo}
        </svg>
      )}
    </div>
  );
}
