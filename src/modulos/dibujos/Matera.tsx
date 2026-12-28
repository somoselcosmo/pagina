import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import { Capullo, Petalos, type CualFlor } from './Flor';

/** Empieza arriba en el centro, baja por un lado, pasa por el fondo y sube por el otro. */
const CONTORNO =
  'M150 236H76C63 236 56 244 57 254L58 262C59 272 66 277 75 278L90 364C92 378 102 386 116 386H184C198 386 208 378 210 364L225 278C234 277 241 272 242 262L243 254C244 244 237 236 224 236H150';
/** Hasta dónde llega el borde de la matera: de ahí para abajo, los tallos no se ven. */
const TIERRA = 262;

/** Lo que va pintado en el borde. */
const ADORNOS = {
  liso: null,
  zigzag: <path d="M80 257l10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8" />,
  puntos: Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${83 + i * 19.2} 257h.01`} strokeWidth="7" />),
  ondas: <path d="M78 257c6-9 12-9 18 0s12 9 18 0 12-9 18 0 12 9 18 0 12-9 18 0 12 9 18 0 12-9 18 0 12 9 18 0" />,
  rayas: Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${82 + i * 17} 249v16`} />),
} satisfies Record<string, ReactNode>;

export type Adorno = keyof typeof ADORNOS;
/** Con qué va pintada. 'barro' es sin pintar. */
export type Pintura = 'barro' | 'anil' | 'mostaza' | 'menta' | 'coral' | 'lila';

export interface EnMatera extends CualFlor {
  id: string;
  /** Abierta, en capullo, o verde si hoy no toca */
  como: 'abierta' | 'capullo' | 'verde';
  /** Qué tanto ha crecido, de 0 a 1 */
  crece: number;
}

// ---------- Dónde va cada flor ----------

/** Arriba quedan de esta altura la más alta y, recién sembradas, todas. */
const [ALTA, BAJA] = [44, 194];
/** Entre dos vecinas cabe una flor grande. */
const ENTRE = 53;

/** Del centro hacia los lados: la que más ha crecido va en la mitad, y así de lejos se ve como un ramo. */
function acomodar(flores: readonly EnMatera[]) {
  const n = flores.length;
  const entre = Math.min(ENTRE, 212 / Math.max(1, n - 1));
  const escalon = Math.min(41, 108 / Math.max(1, Math.ceil((n - 1) / 2)));
  const talla = n < 4 ? 1.04 : Math.min(0.94, Math.max(0.5, entre / 56));
  return flores.map((f, i) => {
    const lado = i % 2 ? -1 : 1;
    const nivel = Math.ceil(i / 2);
    // Si son pares, no hay una en la mitad: todas se corren medio puesto.
    const x = 150 + (lado * nivel + (n % 2 ? 0 : 0.5)) * entre;
    // Las de un lado van un poquito más bajas: que no parezcan formadas.
    const arriba = ALTA + nivel * escalon + (lado < 0 ? 9 : 0);
    const y = BAJA - (BAJA - arriba) * Math.min(1, Math.max(0, f.crece)) + (nivel % 2) * 6;
    return { ...f, x, y, talla, gira: ((x - 150) / 106) * 11 + (f.como === 'abierta' ? 0 : lado * 6) };
  });
}

const HOJA = 'M0 0C5-15 23-21 38-14C31 3 14 9 0 0Z';

/** Con una sola cifra decimal alcanza. */
const r = (n: number) => Math.round(n * 10) / 10;

function Tallo({ x, y, cual }: { x: number; y: number; cual: number }) {
  // Todos salen juntos de la tierra y se abren hacia arriba.
  const de = 150 + (x - 150) * 0.52;
  const puntos = [
    [de, TIERRA],
    [de + (x - de) * 0.1, TIERRA - (TIERRA - y) * 0.45],
    [x, y + (TIERRA - y) * 0.45],
    [x, y],
  ].map((p) => p.map(r));
  const d = `M${puntos[0].join(' ')}C${puntos.slice(1).flat().join(' ')}`;
  /** Un punto del tallo: 0 es la tierra y 1, la flor. */
  const en = (t: number) => [0, 1].map((k) => r([(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3].reduce((suma, peso, i) => suma + peso * puntos[i][k], 0)));
  const largo = TIERRA - y;
  return (
    <>
      <path className="f-tallo" d={d} strokeWidth="9.5" />
      <path className="f-tallo f-claro" d={d} strokeWidth="4" />
      {[0.36, 0.53, 0.7].slice(0, largo > 150 ? 3 : largo > 95 ? 2 : 1).map((t, k) => (
        <path
          key={k}
          className="f-hoja"
          d={HOJA}
          style={{ transform: `translate(${en(t).map((n) => `${n}px`).join(', ')}) scale(${(cual + k) % 2 ? 0.82 : -0.82}, 0.82) rotate(-12deg)` }}
        />
      ))}
    </>
  );
}

// ---------- Las grietas ----------

/** Algo que se está dejando: una grieta que los días sin caer van sellando, y por donde se riega si se cae. */
export interface EnGrieta {
  id: string;
  /** Cuál de los cuatro sitios */
  lugar: number;
  /** Qué tanto está sellada, de 0 a 1 */
  sello: number;
  abierta?: boolean;
}

/** Por dónde va cada una, por dónde sale el agua y a dónde cae. Ninguna le pasa por la cara. */
const GRIETAS = [
  { d: 'M203 245l-8 12 9 10-8 12 7 11-5 12', agua: 'M203 283C232 282 254 312 258 380', charco: 258 },
  { d: 'M97 245l8 12-9 10 8 12-7 11 5 12', agua: 'M97 283C68 282 46 312 42 380', charco: 42 },
  { d: 'M180 377l7-10-8-8 7-10', agua: 'M190 360C214 346 238 356 243 380', charco: 243 },
  { d: 'M120 377l-7-10 8-8-7-10', agua: 'M110 360C86 346 62 356 57 380', charco: 57 },
];

/** Se sella de abajo hacia arriba. */
const Grieta = ({ lugar, sello }: EnGrieta) => {
  const p = r(sello * 100);
  const suyo = { d: GRIETAS[lugar].d, pathLength: 100, strokeDasharray: `${p} 200`, strokeDashoffset: r(p - 100) };
  return (
    <g data-grieta={lugar}>
      <path className="f-grieta" d={GRIETAS[lugar].d} />
      {p > 0 && (
        <>
          <path className="f-sello" {...suyo} />
          <path className="f-sello f-claro" {...suyo} />
        </>
      )}
    </g>
  );
};

const SeRiega = ({ lugar }: EnGrieta) => {
  const { agua, charco } = GRIETAS[lugar];
  return (
    <g className="f-riega">
      <ellipse className="f-charco" cx={charco} cy="384" rx="25" ry="6" />
      <path className="f-chorro" d={agua} pathLength="100" />
      <path className="f-chorro f-claro" d={agua} pathLength="100" />
    </g>
  );
};

// ---------- La ventana y las visitas ----------

const MARCO = 'M28 392V138C28 62 82 10 150 10C218 10 272 62 272 138V392Z';

function Ventana({ noche, id }: { noche: boolean; id: string }) {
  const [arriba, abajo] = noche ? ['#1d2750', '#3a3d72'] : ['#cfe8fb', '#eef7fb'];
  return (
    <g className="f-ventana">
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={arriba} />
          <stop offset=".8" stopColor={abajo} />
        </linearGradient>
        <clipPath id={`${id}v`}>
          <path d={MARCO} />
        </clipPath>
      </defs>
      <path d={MARCO} fill={`url(#${id}c)`} />
      <g clipPath={`url(#${id}v)`}>
        {noche ? (
          <>
            <path d="M232 66a19 19 0 1 1-15-32 15.5 15.5 0 0 0 15 32z" fill="#ffe9a6" />
            <path d="M70 72h.01M112 44h.01M178 34h.01M58 168h.01M238 150h.01M196 128h.01" stroke="#fff6d8" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M96 82h.01M150 88h.01M224 190h.01M84 200h.01" stroke="#c9cdf5" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <path d="M40 214c0-10 9-16 18-13 5-13 24-13 28 0 10-2 16 4 16 13zM186 60c0-9 8-14 16-12 4-11 21-11 24 0 9-1 14 4 14 12z" fill="#fff" opacity=".95" />
        )}
      </g>
      <rect className="f-repisa" x="8" y="384" width="284" height="15" rx="7.5" />
    </g>
  );
}

/** De día llega un colibrí, y de noche, luciérnagas. */
const LUCES = [[20, 88], [122, 118], [178, 142], [232, 118], [66, 196], [276, 96], [128, 6], [236, 206]];
const Luciernagas = () =>
  LUCES.map(([x, y], i) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${i % 3 ? 1 : 1.25})`}>
      <g className="f-luz" style={{ '--n': i } as CSSProperties}>
        <circle r="15" fill="#fff3a0" opacity=".16" />
        <circle r="8.5" fill="#fff3a0" opacity=".35" />
        <circle r="4" fill="#fffbd0" />
      </g>
    </g>
  ));

const Colibri = () => (
  <g transform="translate(214 40) scale(.84)">
    <g className="f-colibri" strokeLinejoin="round" strokeLinecap="round" stroke="#125a57" strokeWidth="4">
      <path className="f-ala" d="M27 6C12-12 9-42 22-64C40-50 49-22 43 6Z" fill="#c4eeea" opacity=".95" />
      <path d="M60 40C70 44 84 58 92 74L78 70L78 82C68 74 58 62 54 48Z" fill="#1f8f8a" />
      <path d="M1-3C1-15 12-21 22-18C34-15 39-4 46 7C55 20 63 33 66 46C50 50 30 44 20 30C13 21 11 13 7 8C3 6 1 2 1-3Z" fill="#35b8ad" />
      <path d="M7 8C12 6 20 8 25 14C32 24 45 40 66 46C50 50 30 44 20 30C13 21 11 13 7 8Z" fill="#fff6e6" />
      <path d="M2 2C9 0 19 3 25 14C19 19 12 17 8 10C4 8 2 5 2 2Z" fill="#ef5b86" stroke="#9c2450" strokeWidth="3.4" />
      <g className="f-ala">
        <path d="M36 10C40-16 64-42 94-46C94-20 76 8 50 24C42 24 36 18 36 10Z" fill="#8fdcd5" />
        <path d="M50 12C58-6 70-20 84-30M56 16C64 4 74-6 84-12" fill="none" stroke="#35a79f" strokeWidth="3" />
      </g>
      <path d="M1 0L-36 7" stroke="#223333" strokeWidth="4.2" />
      <circle cx="14" cy="-6" r="3.7" fill="#112233" stroke="none" />
      <circle cx="15.2" cy="-7.2" r="1.2" fill="#fff" stroke="none" />
    </g>
  </g>
);

// ---------- La matera ----------

export interface ControlMatera {
  /** Da un brinco, como cuando se le abre una flor */
  brincar: () => void;
}

interface Props {
  /** La que más ha crecido, primero */
  flores: readonly EnMatera[];
  /** Qué parte del contorno va pintada, de 0 a 1. Sube por los dos lados, desde el fondo. */
  parte?: number;
  /** Desde dónde se empieza a pintar al aparecer. Si no se dice, desde cero. */
  desde?: number;
  cara?: 'bien' | 'feliz' | 'dormido';
  pintura?: Pintura;
  adorno?: Adorno;
  /** Detrás, una ventana con el cielo de esa hora */
  ventana?: 'dia' | 'noche';
  /** Lo que llega cuando se cumple todo */
  visita?: boolean;
  /** Llega ahora: se ve venir */
  llega?: boolean;
  /** Lo que se está dejando, o ya se dejó */
  grietas?: readonly EnGrieta[];
  /** Cuántas veces se ha sembrado todo de una vez: cada una se ve brotar */
  veces?: number;
  control?: Ref<ControlMatera>;
}

/** Una matera cuyo contorno es un medidor. Cada hábito es una flor: se abre al cumplirlo y crece con el mes. */
export default function Matera({ flores, parte = 0, desde = 0, cara = 'bien', pintura = 'barro', adorno = 'liso', ventana, visita, llega, grietas = [], veces = 0, control }: Props) {
  const id = useId();
  const cuerpo = useRef<SVGGElement>(null);
  const ojos = useRef<SVGGElement>(null);
  const brincar = () => {
    if (sinMovimiento()) return;
    cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(1.035, 0.95)' }, { transform: 'scale(0.985, 1.03) translateY(-6px)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    ojos.current?.animate([{ transform: 'none' }, { transform: 'scaleY(0.1)' }, { transform: 'none' }], { duration: 380, delay: 70, easing: 'ease-in-out' });
  };
  useImperativeHandle(control, () => ({ brincar }), []);
  useEffect(() => {
    if (veces) brincar();
  }, [veces]);

  const p = Math.min(1, parte) * 100;
  const d = Math.min(1, desde) * 100;
  // La más alta va detrás de todas, y la más bajita, adelante.
  const puestas = acomodar(flores);
  // Si dos comparten sitio, se ve la última: es la que todavía se está dejando.
  const abiertas = grietas.filter((g, i) => !grietas.some((x, k) => k > i && x.lugar === g.lugar));
  return (
    <div className="matera" data-pintura={pintura} data-cara={cara} onClick={brincar}>
      <svg viewBox="0 0 300 400" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={id} cx="50%" cy="40%" r="75%">
            <stop offset="0" stopColor="var(--f-claro)" />
            <stop offset="1" stopColor="var(--f-hondo)" />
          </radialGradient>
        </defs>
        {ventana && <Ventana noche={ventana === 'noche'} id={id} />}
        <g className="f-cuerpo" ref={cuerpo}>
          <g key={veces} className={veces ? 'todo-brota' : undefined}>
            <g>
              {puestas.map((f, i) => (
                <Tallo key={f.id} x={f.x} y={f.y} cual={i} />
              ))}
            </g>
            {puestas.map((f, i) => (
              <g
                key={f.id}
                className={`f-flor ${f.como}`}
                data-flor={f.id}
                style={{ transform: `translate(${r(f.x)}px, ${r(f.y)}px) rotate(${r(f.gira)}deg) scale(${r(f.talla * 10) / 10})`, '--n': i } as CSSProperties}
              >
                <g className="f-cerrada">
                  <Capullo color={f.color} verde={f.como === 'verde'} />
                </g>
                <g className="f-abierta">
                  <Petalos forma={f.forma} color={f.color} />
                </g>
              </g>
            ))}
          </g>
          <path className="f-barro" d={`${CONTORNO}Z`} style={{ fill: `url(#${id})` }} />
          <path className="f-pista f-costura" d="M84 279H216" strokeWidth="5" />
          <g className="f-pista f-costura" strokeWidth="4.5">
            {ADORNOS[adorno]}
          </g>
          <path className="f-pista f-borde" d={`${CONTORNO}Z`} strokeWidth="14" />
          {p > 0 && (
            <path className="f-avance" d={CONTORNO} strokeWidth="14" pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} style={{ '--desde': d, '--desde-corrido': d / 2 - 50 } as CSSProperties} />
          )}
          {abiertas.map((g) => (
            <Grieta key={g.id} {...g} />
          ))}
          <g className="f-cara">
            <ellipse className="f-mejilla" cx="-42" cy="11" rx="8.5" ry="5.5" />
            <ellipse className="f-mejilla" cx="42" cy="11" rx="8.5" ry="5.5" />
            <g className="f-ojos" ref={ojos}>
              {cara === 'bien' ? (
                <>
                  <circle className="f-ojo" cx="-27" cy="0" r="6.6" />
                  <circle className="f-ojo" cx="27" cy="0" r="6.6" />
                  <circle className="f-brillo" cx="-24.7" cy="-2.3" r="2" />
                  <circle className="f-brillo" cx="29.3" cy="-2.3" r="2" />
                </>
              ) : (
                <path className="f-tinta" d={cara === 'feliz' ? 'M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3' : 'M-36-1C-33 6-23 6-20-1M20-1C23 6 33 6 36-1'} strokeWidth="4.8" />
              )}
            </g>
            <path className="f-tinta" d={cara === 'feliz' ? 'M-12 8C-7 21 7 21 12 8' : 'M-9 8C-5 16 5 16 9 8'} strokeWidth="4.4" />
          </g>
        </g>
        {abiertas.map((g) => g.abierta && <SeRiega key={g.id} {...g} />)}
        {visita && <g className={llega ? 'f-llega' : undefined}>{ventana === 'noche' ? <Luciernagas /> : <Colibri />}</g>}
      </svg>
    </div>
  );
}

/** la de su presentación: con todo florecido. */
export const FLORECIDA: readonly EnMatera[] = (
  [
    ['sol', 'dorado', 1],
    ['estrella', 'morado', 0.96],
    ['corazon', 'rosado', 1],
    ['cinco', 'azul', 0.92],
    ['margarita', 'naranja', 1],
  ] as const
).map(([forma, color, crece]) => ({ id: color, forma, color, crece, como: 'abierta' }));
