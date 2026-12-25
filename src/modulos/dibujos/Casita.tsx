import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { sinMovimiento } from '../../base/movimiento';

// ---------- Lo que también usa La casa por dentro (src/modulos/casa/Cosas.tsx) ----------

/** Cada cosa se pinta con cuatro colores: relleno, línea, detalle y acento. Así, llena de polvo es el mismo dibujo con otros cuatro. */
export type Colores = readonly [string, string, string, string];
export const tinte = ([a, b, c, d]: Colores) => ({ '--c1': a, '--c2': b, '--c3': c, '--c4': d }) as CSSProperties;

/** El tanque del agua. Se apoya en (0, 0) y crece hacia arriba. */
export const TANQUE: { colores: Colores; dibujo: ReactNode } = {
  colores: ['#6fa8dc', '#234f7d', '#3f7bb8', '#dff1ff'],
  dibujo: (
    <>
      <path className="l" d="M-43 0L-48-62C-49-76-38-83-26-83H26C38-83 49-76 48-62L43 0Z" />
      <path className="m" d="M-23-83V-91C-23-100 23-100 23-91V-83Z" />
      <path className="n fina" d="M-45-22H45M-47-46H47" />
      <path className="b" d="M-34-66V-58M-33-37V-32M-32-12V-9" />
      <path className="e" d="M8-60C18-46 23-38 23-30a15 15 0 0 1-30 0C-7-38-2-46 8-60Z" />
      <path className="n fina" d="M16-28C16-24 13-21 9-20" />
    </>
  ),
};

/** Una telaraña de rincón: sale de (0, 0) y se abre hacia abajo y a la derecha. */
export const TELARANA = 'M0 0L46 3M0 0L38 20M0 0L22 38M0 0L3 46M17 1C17 6 15 7 14 8C12 9 11 11 8 14C6 14 4 16 1 17M32 2C32 10 28 12 27 14C22 18 20 21 16 27C11 27 8 29 2 32';

// ---------- La casita ----------

/** Empieza arriba en el centro, baja por un lado, pasa por el fondo y sube por el otro. */
const CONTORNO = 'M150 34C157 34 163 36 168 41L275 127C287 137 281 156 266 156H248V252C248 270 238 280 220 280H80C62 280 52 270 52 252V156H34C19 156 13 137 25 127L132 41C137 36 143 34 150 34';
const TECHO = 'M150 34C157 34 163 36 168 41L275 127C287 137 281 156 266 156H34C19 156 13 137 25 127L132 41C137 36 143 34 150 34Z';

export type Cara = 'bien' | 'feliz' | 'dormida' | 'estornudo';
const BOCAS: Record<Cara, string> = { bien: 'M-9 8C-5 16 5 16 9 8', dormida: 'M-7 10C-4 15 4 15 7 10', feliz: 'M-12 8C-7 21 7 21 12 8', estornudo: 'M-13 15C-9 8-5 8-2 13S7 19 13 11' };
const OJOS: Record<Exclude<Cara, 'bien'>, string> = {
  feliz: 'M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3',
  dormida: 'M-36-1C-33 6-23 6-20-1M20-1C23 6 33 6 36-1',
  estornudo: 'M-37-7L-22 0L-37 7M37-7L22 0L37 7',
};

/** La cara, centrada en (0, 0). Es la misma del frente que se abre. */
export const CaraDeCasa = ({ cara }: { cara: Cara }) => (
  <g className="s-cara" key={cara}>
    {cara === 'bien' ? (
      <>
        <circle className="s-ojo" cx="-28" cy="0" r="6.6" />
        <circle className="s-ojo" cx="28" cy="0" r="6.6" />
        <circle className="s-brillo" cx="-25.7" cy="-2.3" r="2" />
        <circle className="s-brillo" cx="30.3" cy="-2.3" r="2" />
      </>
    ) : (
      <path className="s-tinta" d={OJOS[cara]} strokeWidth="4.8" />
    )}
    <circle className="s-mejilla" cx="-46" cy="14" r="8.5" />
    <circle className="s-mejilla" cx="46" cy="14" r="8.5" />
    <path className="s-tinta" d={BOCAS[cara]} strokeWidth="4.4" />
  </g>
);

export interface ControlCasita {
  /** Da un brinco; si tiene polvo, estornuda */
  brincar: () => void;
}

interface Props {
  /** Qué parte del contorno va pintada, de 0 a 1: lo que está al día. Sube por los dos lados, desde el piso. */
  parte?: number;
  /** Cuánto polvo tiene, de 0 a 1 */
  polvo?: number;
  cara?: Cara;
  /** Cuántas veces se ha pintado aquí mismo: cada una, brinca */
  veces?: number;
  control?: Ref<ControlCasita>;
}

/** La casita de La casa: su contorno es lo que está al día. Si algo ya tocaba, se empolva y, al tocarla, estornuda. */
export default function Casita({ parte = 1, polvo = 0, cara = 'bien', veces = 0, control }: Props) {
  const id = useId();
  const cuerpo = useRef<SVGGElement>(null);
  const nube = useRef<SVGGElement>(null);
  const sucia = polvo > 0.3;
  const brincar = () => {
    if (sinMovimiento()) return;
    if (!sucia) return void cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(1.035, 0.95)' }, { transform: 'scale(0.985, 1.03) translateY(-6px)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    // Coge aire, estornuda y el polvo sale volando.
    cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(0.97, 1.05)', offset: 0.42 }, { transform: 'scale(1.06, 0.92)', offset: 0.56 }, { transform: 'scale(0.99, 1.02)', offset: 0.76 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
    [...(nube.current?.children ?? [])].forEach((n, i, todas) => {
      const giro = (i / todas.length) * Math.PI * 2;
      const [x, y] = [Math.cos(giro), Math.sin(giro)];
      n.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: `translate(${x * 60}px, ${y * 34}px) scale(1.1)`, opacity: 0.95, offset: 0.35 }, { transform: `translate(${x * 118}px, ${y * 70 - 20}px) scale(0.5)`, opacity: 0 }], { duration: 900, delay: 330, easing: 'ease-out' });
    });
  };
  useImperativeHandle(control, () => ({ brincar }));
  useEffect(() => {
    if (veces) brincar();
    // Solo cuando se vuelve a pintar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [veces]);

  const p = Math.min(1, parte) * 100;
  const dibujo = (
    <>
      <path className="s-pared" d={`${CONTORNO}Z`} />
      <g clipPath={`url(#${id}c)`}>
        <path className="s-zocalo" d="M52 246H248V284H52Z" />
        <path className="s-rombos" d="M62 263l12-9 12 9-12 9zM98 263l12-9 12 9-12 9zM138 263l12-9 12 9-12 9zM178 263l12-9 12 9-12 9zM214 263l12-9 12 9-12 9z" />
        <path className="s-linea" d="M52 245H248" strokeWidth="4" />
      </g>
      <path className="s-techo" d={TECHO} />
      <g clipPath={`url(#${id}t)`}>
        {[62, 88, 114, 140].map((y, f) => (
          <path key={y} className="s-tejas" d={`M${f % 2 ? 6 : -8} ${y}${'c0 12 28 12 28 0'.repeat(11)}`} strokeWidth="4" />
        ))}
      </g>
      <circle className="s-ventana" cx="150" cy="104" r="19" strokeWidth="5" />
      <path className="s-cruz" d="M150 86V122M132 104H168" strokeWidth="4" />
    </>
  );
  return (
    <div className="casita" style={{ '--degrade': `url(#${id}p)` } as CSSProperties} onClick={brincar}>
      <svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={`${id}p`} cx="50%" cy="60%" r="62%">
            <stop offset="0" stopColor="var(--s-claro)" />
            <stop offset="1" stopColor="var(--s-hondo)" />
          </radialGradient>
          <clipPath id={`${id}c`}>
            <path d={`${CONTORNO}Z`} />
          </clipPath>
          <clipPath id={`${id}t`}>
            <path d={TECHO} />
          </clipPath>
        </defs>
        <g className="s-cuerpo" ref={cuerpo}>
          <g className="s-tanque" transform="translate(230 92) scale(.58)">
            <path className="s-patas" d="M-30 0V26M30 0V46" strokeWidth="9" />
            <g className="o-cosa" style={tinte(TANQUE.colores)}>
              {TANQUE.dibujo}
              {polvo > 0 && (
                <g className="o-velo" style={{ opacity: polvo }}>
                  {TANQUE.dibujo}
                </g>
              )}
            </g>
          </g>
          {dibujo}
          {polvo > 0 && (
            <g className="s-velo" style={{ opacity: polvo }}>
              {dibujo}
            </g>
          )}
          <path className="s-pista" d={`${CONTORNO}Z`} strokeWidth="14" />
          {p > 0 && <path className="s-avance" d={CONTORNO} strokeWidth="14" pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} />}
          <g transform="translate(150 200) scale(1.18)">
            <CaraDeCasa cara={cara} />
          </g>
          {sucia && <path className="o-telarana" d={TELARANA} transform="translate(61 163) scale(.92)" />}
        </g>
        <g ref={nube} className="s-nube" transform="translate(150 208)">
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} r={i % 2 ? 11 : 16} />
          ))}
        </g>
      </svg>
    </div>
  );
}
