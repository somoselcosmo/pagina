import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { sinMovimiento } from '../../base/movimiento';

/** Empieza arriba en el centro, baja por un lado, pasa por el fondo y sube por el otro. */
const CONTORNO =
  'M150 124 L58 124 C47 124 39 130 38 141 L27 277 C25 299 40 316 64 316 L236 316 C260 316 275 299 273 277 L262 141 C261 130 253 124 242 124 L150 124';

interface Alimento {
  /** Dónde se asoma en la bolsa, y cuánto se inclina */
  x: number;
  gira: number;
  /** Relleno, línea y detalle */
  colores: [string, string, string];
  /** Suelto: hasta dónde llega por arriba y por abajo, cuánto se inclina y de qué lado es el cuadro que lo contiene */
  solo: { arriba: number; abajo: number; gira: number; lado: number };
  dibujo: ReactNode;
}

/** Lo que se asoma, uno por pasillo. Están enteros: lo de abajo lo tapa la tela. */
const COMIDA = {
  otros: {
    x: 150, gira: 5, colores: ['#dcb890', '#80603c', '#dcb890'], solo: { arriba: 62, abajo: 28, gira: 5, lado: 100 },
    dibujo: <><path className="c-l" d="M-25 28V-62H25V28Z" /><path className="c-n" d="M-8-62V-44H8V-62" /></>,
  },
  panaderia: {
    x: 82, gira: -14, colores: ['#ebb873', '#a9692a', '#fff0d2'], solo: { arriba: 106, abajo: 40, gira: 38, lado: 130 },
    dibujo: <><path className="c-l" d="M-24 14V-68C-24-91-14-106 0-106C14-106 24-91 24-68V14C24 30 14 40 0 40C-14 40-24 30-24 14Z" /><path className="c-r" d="M-11-73L9-83M-13-49L11-61M-13-25L11-37M-12-1L10-13" /></>,
  },
  bebidas: {
    x: 226, gira: 12, colores: ['#8ed3cd', '#2b8380', '#e9fbf9'], solo: { arriba: 99, abajo: 36, gira: 14, lado: 142 },
    dibujo: <><path className="c-l" d="M-22 28V-36C-22-54-9-58-9-72V-86H9V-72C9-58 22-54 22-36V28C22 33 19 36 14 36H-14C-19 36-22 33-22 28Z" /><path className="c-l c-t" d="M-11-84H11V-99H-11Z" /><path className="c-r" d="M-9-30V6" /></>,
  },
  lacteos: {
    x: 179, gira: 3, colores: ['#fbfcff', '#5b7ec4', '#a9c3f6'], solo: { arriba: 84, abajo: 36, gira: 4, lado: 126 },
    dibujo: <><path className="c-l" d="M-28 36V-46L-15-70V-84H15V-70L28-46V36Z" /><path className="c-n" d="M-15-70H15M-28-46H28" /><path className="c-o" d="M-25.5-22C-15-32-8-12 4-20C14-26 19-18 25.5-24V33.5H-25.5Z" /></>,
  },
  carnes: {
    x: 106, gira: -14, colores: ['#e5875f', '#96402a', '#f9c3a4'], solo: { arriba: 94, abajo: 48, gira: 40, lado: 124 },
    dibujo: (
      <>
        <path className="c-l c-t" d="M-6-48V-72C-17-69-22-79-16-86C-10-94 0-92 1-84C5-92 16-91 19-83C22-75 16-69 6-72V-48Z" />
        <path className="c-l" d="M-8-54C-12-38-35-24-35 8C-35 34-19 48 0 48C19 48 35 34 35 8C35-24 12-38 8-54C3-57-3-57-8-54Z" />
        <path className="c-r" d="M-20 14C-21 4-18-6-12-14" />
      </>
    ),
  },
  verduras: {
    x: 134, gira: -3, colores: ['#f7934c', '#b9550f', '#7cbf52'], solo: { arriba: 104, abajo: 46, gira: 34, lado: 132 },
    dibujo: (
      <>
        <path className="c-l c-h" d="M0-38C-6-60-26-64-31-84C-15-84-7-73-1-60C-3-78-9-90 0-104C11-90 5-78 2-60C8-74 16-86 33-82C28-64 8-60 2-38Z" />
        <path className="c-l" d="M-25-16C-26-36-15-45 0-45C15-45 26-36 25-16C23 10 9 38 0 46C-9 38-23 10-25-16Z" />
        <path className="c-n" d="M-23-14H-11M22-6H11M-16 10H-7" />
      </>
    ),
  },
  despensa: {
    x: 209, gira: -7, colores: ['#f5d274', '#9c7411', '#fffaf0'], solo: { arriba: 52, abajo: 36, gira: -6, lado: 98 },
    dibujo: <><path className="c-l" d="M-27 30V-22C-27-30-22-32-18-36L-22-52H22L18-36C22-32 27-30 27-22V30C27 34 25 36 21 36H-21C-25 36-27 34-27 30Z" /><path className="c-n" d="M-17-36H17" /><circle className="c-o" cx="0" cy="2" r="12" /></>,
  },
  aseo: {
    x: 60, gira: -8, colores: ['#fbfaff', '#7f6bb3', '#cfc2ea'], solo: { arriba: 33, abajo: 27, gira: -8, lado: 70 },
    dibujo: <><path className="c-l" d="M-23 16V-21C-23-28-13-33 0-33C13-33 23-28 23-21V16C23 23 13 27 0 27C-13 27-23 23-23 16Z" /><path className="c-n" d="M-23-21C-23-15-13-10 0-10C13-10 23-15 23-21M-7-21.5C-7-25.5 7-25.5 7-21.5C7-17.5-7-17.5-7-21.5" /></>,
  },
} satisfies Record<string, Alimento>;

export type EnBolsa = keyof typeof COMIDA;

/** El dibujo de un pasillo, suelto: va en su título y es el que vuela a la bolsa. */
export function DibujoPasillo({ de }: { de: EnBolsa }) {
  const { colores, dibujo, solo } = COMIDA[de];
  const centro = (solo.abajo - solo.arriba) / 2;
  return (
    <svg className="dibujo-pasillo puesta" viewBox={`${-solo.lado / 2} ${centro - solo.lado / 2} ${solo.lado} ${solo.lado}`} aria-hidden="true" focusable="false" style={{ '--c1': colores[0], '--c2': colores[1], '--c3': colores[2] } as CSSProperties}>
      <g transform={`rotate(${solo.gira} 0 ${centro})`}>{dibujo}</g>
    </svg>
  );
}

/** De atrás hacia adelante. */
const TODO = Object.keys(COMIDA) as EnBolsa[];

export interface ControlBolsa {
  /** Da un brinco, como cuando le cae algo */
  brincar: () => void;
}

interface Props {
  /** Qué parte del contorno va pintada, de 0 a 1. Sube por los dos lados, desde el fondo. */
  parte: number;
  /** Desde dónde se empieza a pintar al aparecer. Si no se dice, desde cero. */
  desde?: number;
  cara?: 'bien' | 'feliz' | 'dormido';
  /** Lo que ya está adentro: se asoma pintado */
  dentro?: readonly EnBolsa[];
  /** Lo que falta: se asoma a lápiz */
  falta?: readonly EnBolsa[];
  /** Cuántas veces ha entrado todo de una vez: cada una se ve entrar */
  veces?: number;
  /** Lo que se lee en la bolsa */
  children?: ReactNode;
  control?: Ref<ControlBolsa>;
}

/** Una bolsa de mercado cuyo contorno es un medidor: se llena desde el fondo. Al tocarla da un brinco. */
export default function Bolsa({ parte, desde = 0, cara = 'bien', dentro = [], falta = [], veces = 0, children, control }: Props) {
  const id = useId();
  const cuerpo = useRef<SVGGElement>(null);
  const ojos = useRef<SVGGElement>(null);
  const brincar = () => {
    if (sinMovimiento()) return;
    cuerpo.current?.animate([{ transform: 'none' }, { transform: 'scale(1.035, 0.95)' }, { transform: 'scale(0.985, 1.03) translateY(-5px)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    ojos.current?.animate([{ transform: 'none' }, { transform: 'scaleY(0.1)' }, { transform: 'none' }], { duration: 380, delay: 70, easing: 'ease-in-out' });
  };
  useImperativeHandle(control, () => ({ brincar }), []);
  useEffect(() => {
    if (veces) brincar();
  }, [veces]);

  const p = Math.min(1, parte) * 100;
  const d = Math.min(1, desde) * 100;
  const cosa = (x: EnBolsa, clase: string) => {
    const { x: donde, gira, colores, dibujo } = COMIDA[x];
    return (
      <g key={x} transform={`translate(${donde} 124) rotate(${gira})`} style={{ '--c1': colores[0], '--c2': colores[1], '--c3': colores[2] } as CSSProperties}>
        <g className={`cosa ${clase}`}>{dibujo}</g>
      </g>
    );
  };
  return (
    <div className="bolsa" data-cara={cara} data-texto={children ? '' : undefined} onClick={brincar}>
      <svg viewBox="0 0 300 330" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={id} cx="50%" cy="45%" r="70%">
            <stop offset="0" stopColor="var(--b-claro)" />
            <stop offset="1" stopColor="var(--b-hondo)" />
          </radialGradient>
        </defs>
        <g className="b-cuerpo" ref={cuerpo}>
          <path className="b-pista" d="M112 130C112 62 128 42 150 42C172 42 188 62 188 130" strokeWidth="10" />
          <g>{TODO.filter((x) => falta.includes(x) && !dentro.includes(x)).map((x) => cosa(x, 'a-mano'))}</g>
          <g key={veces} className={veces ? 'todo-entra' : undefined}>
            {TODO.map((x) => cosa(x, dentro.includes(x) ? 'puesta' : 'puesta afuera'))}
          </g>
          <path className="b-tela" d={`${CONTORNO}Z`} style={{ fill: `url(#${id})` }} />
          <path className="b-pista b-borde" d={`${CONTORNO}Z`} strokeWidth="14" />
          <path className="b-pista b-costura" d="M62 146H238" strokeWidth="3.2" />
          {p > 0 && (
            <path className="b-avance" d={CONTORNO} strokeWidth="14" pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} style={{ '--desde': d, '--desde-corrido': d / 2 - 50 } as CSSProperties} />
          )}
          <path className="b-asa" d="M98 128C98 58 118 22 150 22C182 22 202 58 202 128" strokeWidth="13" />
          <g className="b-cara">
            <g className="b-ojos" ref={ojos}>
              {cara === 'bien' ? (
                <>
                  <circle className="b-ojo" cx="-28" cy="0" r="6.6" />
                  <circle className="b-ojo" cx="28" cy="0" r="6.6" />
                  <circle className="b-brillo" cx="-25.7" cy="-2.3" r="2" />
                  <circle className="b-brillo" cx="30.3" cy="-2.3" r="2" />
                </>
              ) : (
                <path className="b-tinta" d={cara === 'feliz' ? 'M-36 3C-33-6-23-6-20 3M20 3C23-6 33-6 36 3' : 'M-36-1C-33 6-23 6-20-1M20-1C23 6 33 6 36-1'} strokeWidth="4.8" />
              )}
            </g>
            <path className="b-tinta" d={cara === 'feliz' ? 'M-12 8C-7 21 7 21 12 8' : 'M-9 8C-5 16 5 16 9 8'} strokeWidth="4.4" opacity="0.8" />
          </g>
        </g>
      </svg>
      {children && <div className="b-texto">{children}</div>}
    </div>
  );
}

/** Todos los pasillos: la bolsa llena. */
export const BOLSA_LLENA: readonly EnBolsa[] = TODO.filter((x) => x !== 'otros');
