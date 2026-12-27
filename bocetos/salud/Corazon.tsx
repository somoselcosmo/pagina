import { useEffect, useId, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { Curita } from './dibujos';

export const quieto = () => new URLSearchParams(location.hash.slice(1)).has('quieta') || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Empieza arriba en la mitad, baja por un lado hasta la punta y sube por el otro. */
const CONTORNO = 'M150 80C137 47 106 28 75 33C38 39 17 72 21 112C26 160 78 205 134 240C144 246 156 246 166 240C222 205 274 160 279 112C283 72 262 39 225 33C194 28 163 47 150 80';
/** Hasta dónde llega de verdad: con los tenis en el piso, o sentado, con la punta. */
export const PISO = 312;
export const PUNTA = 246;

const tinta = (d: string) => <path className="z-tinta" d={d} />;
const ojos = (
  <>
    <circle className="z-ojo" cx="114" cy="122" r="8" />
    <circle className="z-ojo" cx="186" cy="122" r="8" />
    <circle className="z-brillo" cx="116.800" cy="119.200" r="2.500" />
    <circle className="z-brillo" cx="188.800" cy="119.200" r="2.500" />
  </>
);
const gota = (x: number, y: number) => <path className="z-gota" d={`M${x} ${y}C${x - 8} ${y + 12} ${x - 6} ${y + 20} ${x} ${y + 20}S${x + 8} ${y + 12} ${x} ${y}Z`} />;
const CARAS = {
  bien: <>{ojos}{tinta('M132 143C138 156 162 156 168 143')}</>,
  feliz: <>{tinta('M103 124C107 112 121 112 125 124M175 124C179 112 193 112 197 124')}<path className="z-boca" d="M130 140C131 167 169 167 170 140Z" /></>,
  ganas: <>{ojos}<path className="z-boca" d="M130 142C131 169 169 169 170 142Z" />{gota(236, 74)}</>,
  aire: <>{tinta('M103 112L122 122L103 132M197 112L178 122L197 132')}<path className="z-boca" d="M134 146C134 170 166 170 166 146C156 139 144 139 134 146Z" /><path className="z-lengua" d="M142 160C146 154 154 154 158 160C156 166 144 166 142 160Z" />{gota(234, 80)}{gota(60, 96)}</>,
  duele: <>{ojos}{tinta('M100 106L121 99M200 106L179 99M136 155C141 146 159 146 164 155')}</>,
  dormido: <>{tinta('M103 122C107 131 121 131 125 122M175 122C179 131 193 131 197 122')}<ellipse className="z-boca" cx="150" cy="150" rx="6" ry="7" /></>,
  traga: <>{tinta('M103 122C107 113 121 113 125 122M175 122C179 113 193 113 197 122')}<ellipse className="z-boca" cx="150" cy="152" rx="15" ry="17" /></>,
} satisfies Record<string, ReactNode>;
export type Cara = keyof typeof CARAS;

/** Un tenis, con el tobillo en 0,0. */
const Tenis = () => (
  <g className="z-tenis">
    <path className="z-cuero" d="M-15 16C-17 4-14-6-8-7H8C10 1 20 5 29 8C35 10 37 13 37 17Z" />
    <rect className="z-suela" x="-19" y="14" width="59" height="10" rx="5" />
    <path className="z-cordon" d="M9 3L16-1M15 7L22 3" />
  </g>
);

interface PropsFigura {
  cara?: Cara;
  /** Qué parte del contorno va pintada, de 0 a 1. Sube por los dos lados, desde la punta. */
  parte?: number;
  desde?: number;
  piernas?: boolean;
  curita?: boolean;
}

/** El dibujo solo, para ponerlo dentro de otro. Mide 300 de ancho y pisa en `PISO`. */
export function Figura({ cara = 'bien', parte, desde = 0, piernas = true, curita }: PropsFigura) {
  const id = useId();
  const p = Math.min(1, parte ?? 0) * 100;
  return (
    <>
      <defs>
        <radialGradient id={id} cx="38%" cy="28%" r="82%">
          <stop offset="0" stopColor="var(--z-claro)" />
          <stop offset="1" stopColor="var(--z-hondo)" />
        </radialGradient>
      </defs>
      {piernas && [112, 188].map((x, i) => (
        <g key={x} className="z-pierna" data-lado={i ? 'b' : 'a'} style={{ transformOrigin: `${x}px 222px` }}>
          <path d={`M${x} 218V288`} />
          <g transform={`translate(${x} 294)`}><Tenis /></g>
        </g>
      ))}
      <g className="z-cuerpo">
        <path d={`${CONTORNO}Z`} fill={`url(#${id})`} />
        <path className="z-luz" d="M50 100C49 78 60 63 78 59" />
        {parte !== undefined && (
          <>
            <path className="z-pista" d={`${CONTORNO}Z`} />
            {p > 0 && <path className="z-avance" d={CONTORNO} pathLength="100" strokeDasharray={`${p} 100`} strokeDashoffset={p / 2 - 50} style={{ '--p': p, '--de': Math.min(1, desde) * 100 } as CSSProperties} />}
          </>
        )}
        <ellipse className="z-mejilla" cx="88" cy="146" rx="13" ry="8.500" />
        <ellipse className="z-mejilla" cx="212" cy="146" rx="13" ry="8.500" />
        <g className="z-cara"><g transform="translate(150 134) scale(1.220) translate(-150 -134)">{CARAS[cara]}</g></g>
        {curita && <g transform="translate(222 74) scale(1.500)"><Curita gira={34} /></g>}
      </g>
    </>
  );
}

export interface ControlCorazon {
  brincar: () => void;
  /** Dónde queda la boca, en la pantalla */
  boca: () => DOMRect;
}
interface Props extends PropsFigura {
  /** Cuántas veces se ha anotado algo aquí mismo: con cada una, brinca */
  veces?: number;
  /** Late mientras se ve */
  late?: boolean;
  control?: Ref<ControlCorazon>;
}

/** Un corazón con tenis cuyo contorno es un medidor. Al tocarlo, brinca. */
export default function Corazon({ veces = 0, late, control, piernas = true, ...figura }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const brincar = () => {
    if (quieto() || !raiz.current) return;
    const alto = Math.min(20, raiz.current.clientHeight * 0.15);
    raiz.current.animate(
      [{ transform: 'none' }, { transform: 'scale(1.07,.9)', offset: 0.18 }, { transform: `translateY(${-alto}px) scale(.96,1.05)`, offset: 0.48 }, { transform: 'scale(1.05,.94)', offset: 0.8 }, { transform: 'none' }],
      { duration: 620, easing: 'ease-in-out' },
    );
  };
  useImperativeHandle(control, () => ({ brincar, boca: () => raiz.current!.querySelector('.z-cara')!.getBoundingClientRect() }));
  useEffect(() => {
    if (veces) brincar();
  }, [veces]);
  return (
    <div className="corazon" ref={raiz} onClick={brincar} data-late={late || undefined}>
      <svg viewBox={piernas ? '4 16 292 302' : '4 16 292 240'} aria-hidden="true">
        <Figura {...figura} piernas={piernas} />
      </svg>
    </div>
  );
}
