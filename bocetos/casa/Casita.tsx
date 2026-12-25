import { useId, useImperativeHandle, useRef, type CSSProperties, type Ref } from 'react';
import { sinMovimiento } from '../../src/base/movimiento';
import DibujoCosa, { TELARANA } from './cosas';

/** Empieza arriba en el centro, baja por un lado, pasa por el fondo y sube por el otro. */
const CONTORNO =
  'M150 34C157 34 163 36 168 41L275 127C287 137 281 156 266 156H248V252C248 270 238 280 220 280H80C62 280 52 270 52 252V156H34C19 156 13 137 25 127L132 41C137 36 143 34 150 34';
const TECHO = 'M150 34C157 34 163 36 168 41L275 127C287 137 281 156 266 156H34C19 156 13 137 25 127L132 41C137 36 143 34 150 34Z';

export type Cara = 'bien' | 'feliz' | 'dormida' | 'estornudo';
export interface ControlCasita {
  brincar: () => void;
}

interface Props {
  /** Qué parte del contorno va pintada, de 0 a 1: lo que está al día */
  parte: number;
  /** Cuánto polvo tiene, de 0 a 1 */
  polvo?: number;
  cara?: Cara;
  noche?: boolean;
  control?: Ref<ControlCasita>;
}

/** Una casa cuyo contorno es un medidor. Si algo ya tocaba, se empolva; al tocarla así, estornuda. */
export default function Casita({ parte, polvo = 0, cara = 'bien', noche, control }: Props) {
  const id = useId();
  const cuerpo = useRef<SVGGElement>(null);
  const nube = useRef<SVGGElement>(null);
  const brincar = () => {
    if (sinMovimiento()) return;
    if (polvo > 0.3) {
      cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(0.97, 1.05)', offset: 0.42 }, { transform: 'scale(1.06, 0.92)', offset: 0.56 }, { transform: 'scale(0.99, 1.02)', offset: 0.76 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
      nube.current?.childNodes.forEach((n, i) => {
        const g = (i / 9) * Math.PI * 2;
        (n as SVGElement).animate([{ transform: 'scale(0)', opacity: 0 }, { transform: `translate(${Math.cos(g) * 60}px, ${Math.sin(g) * 34}px) scale(1.1)`, opacity: 0.95, offset: 0.35 }, { transform: `translate(${Math.cos(g) * 118}px, ${Math.sin(g) * 70 - 20}px) scale(0.5)`, opacity: 0 }], { duration: 900, delay: 330, easing: 'ease-out' });
      });
    } else cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(1.035, 0.95)' }, { transform: 'scale(0.985, 1.03) translateY(-6px)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  };
  useImperativeHandle(control, () => ({ brincar }), []);
  const p = Math.min(1, parte) * 100;
  const dibujo = (
    <>
      <path className="h-pared" d={`${CONTORNO}Z`} style={{ '--degrade': `url(#${id}p)` } as CSSProperties} />
      <g clipPath={`url(#${id}c)`}>
        <path className="h-zocalo" d="M52 246H248V284H52Z" />
        <path className="h-rombos" d="M62 263l12-9 12 9-12 9zM98 263l12-9 12 9-12 9zM138 263l12-9 12 9-12 9zM178 263l12-9 12 9-12 9zM214 263l12-9 12 9-12 9z" />
        <path className="h-linea" d="M52 245H248" strokeWidth="4" />
      </g>
      <path className="h-techo" d={TECHO} />
      <g clipPath={`url(#${id}t)`}>
        {[62, 88, 114, 140].map((y, f) => (
          <path key={y} className="h-tejas" d={`M${f % 2 ? 6 : -8} ${y}${'c0 12 28 12 28 0'.repeat(11)}`} strokeWidth="4" />
        ))}
      </g>
      <circle className="h-ojo-de-buey" cx="150" cy="104" r="19" strokeWidth="5" />
      <path className="h-cruz" d="M150 86V122M132 104H168" strokeWidth="4" />
    </>
  );
  return (
    <div className="casita" data-cara={cara} data-noche={noche || undefined} onClick={brincar}>
      <svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={`${id}p`} cx="50%" cy="60%" r="62%">
            <stop offset="0" stopColor="var(--h-claro)" />
            <stop offset="1" stopColor="var(--h-hondo)" />
          </radialGradient>
          <clipPath id={`${id}c`}><path d={`${CONTORNO}Z`} /></clipPath>
          <clipPath id={`${id}t`}><path d={TECHO} /></clipPath>
        </defs>
        <g className="h-cuerpo" ref={cuerpo}>
          <g className="h-tanque" transform="translate(230 92) scale(.58)">
            <path className="h-linea" d="M-30 0V26M30 0V46" strokeWidth="9" />
            <DibujoCosa id="tanque" polvo={polvo} />
          </g>
          {dibujo}
          {polvo > 0 && <g className="h-velo" style={{ opacity: polvo }}>{dibujo}</g>}
          <path className="h-pista" d={`${CONTORNO}Z`} strokeWidth="14" />
          {p > 0 && <path className="h-avance" d={CONTORNO} strokeWidth="14" pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} />}
          <g className="h-cara">
            {cara === 'bien' && (
              <>
                <circle className="h-ojo" cx="-28" cy="0" r="6.600" />
                <circle className="h-ojo" cx="28" cy="0" r="6.600" />
                <circle className="h-brillo" cx="-25.700" cy="-2.300" r="2" />
                <circle className="h-brillo" cx="30.300" cy="-2.300" r="2" />
              </>
            )}
            {cara === 'feliz' && <path className="h-tinta" d="M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3" strokeWidth="4.800" />}
            {cara === 'dormida' && <path className="h-tinta" d="M-36-1C-33 6-23 6-20-1M20-1C23 6 33 6 36-1" strokeWidth="4.800" />}
            {cara === 'estornudo' && <path className="h-tinta" d="M-37-7L-22 0L-37 7M37-7L22 0L37 7" strokeWidth="4.800" />}
            <circle className="h-mejilla" cx="-46" cy="14" r="8.500" />
            <circle className="h-mejilla" cx="46" cy="14" r="8.500" />
            <path className="h-tinta" d={{ bien: 'M-9 8C-5 16 5 16 9 8', dormida: 'M-7 10C-4 15 4 15 7 10', feliz: 'M-12 8C-7 21 7 21 12 8', estornudo: 'M-13 15C-9 8-5 8-2 13S7 19 13 11' }[cara]} strokeWidth="4.400" opacity=".85" />
          </g>
          {polvo > 0.3 && <path className="o-telarana" d={TELARANA} transform="translate(61 163) scale(.92)" />}
        </g>
        <g ref={nube} className="h-nube" transform="translate(150 208)">
          {Array.from({ length: 9 }, (_, i) => <circle key={i} r={i % 2 ? 11 : 16} />)}
        </g>
      </svg>
    </div>
  );
}
