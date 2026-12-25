/*
 * Lo que hay en la casa. Cada cosa se apoya en (0, 0) y crece hacia arriba, y se pinta con cuatro colores: relleno,
 * línea, detalle y acento. Así, llena de polvo es el mismo dibujo con otros cuatro.
 */
import type { CSSProperties, ReactNode } from 'react';

type Colores = readonly [string, string, string, string];
export const tinte = ([a, b, c, d]: Colores) => ({ '--c1': a, '--c2': b, '--c3': c, '--c4': d }) as CSSProperties;

export interface Cosa {
  nombre: string;
  /** Ancho y alto del dibujo */
  mide: readonly [number, number];
  colores: Colores;
  dibujo: ReactNode;
  /** Va colgada en la pared, no en el piso */
  colgada?: true;
}

const aspa = 'M0 0C-15-6-18-26-4-30C10-29 9-11 0 0Z';
const hoja = 'M0 0C-9-7-9-19 1-27C11-19 10-7 0 0Z';

export const COSAS = {
  tanque: {
    nombre: 'Tanque del agua', mide: [100, 100], colores: ['#6fa8dc', '#234f7d', '#3f7bb8', '#dff1ff'],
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
  },
  canales: {
    nombre: 'Canales del techo', mide: [132, 84], colores: ['#c3cfda', '#4b5d70', '#9cadbd', '#d9822b'], colgada: true,
    dibujo: (
      <>
        <g style={tinte(['#e58a62', '#8a3d1d', '#f0a884', ''])}>
          {[-44, -15, 15, 44].map((x) => <path key={x} className="l" d={`M${x - 15}-46V-68C${x - 15}-80 ${x + 15}-80 ${x + 15}-68V-46Z`} />)}
        </g>
        <g transform="translate(-30 -34) rotate(-38)"><path className="p" d={hoja} transform="scale(1.35)" /><path className="n fina" d="M0-4L2-24" /></g>
        <g transform="translate(-14 -34) rotate(22)" style={tinte(['', '#4c7a2c', '', '#86b84f'])}><path className="p" d={hoja} transform="scale(1.45)" /><path className="n fina" d="M0-4L2-26" /></g>
        <g transform="translate(20 -34) rotate(-12)" style={tinte(['', '#7a3d14', '', '#c86a2a'])}><path className="p" d={hoja} transform="scale(1.3)" /><path className="n fina" d="M0-4L2-23" /></g>
        <path className="l" d="M30-12H50V0H30Z" />
        <path className="l" d="M-62-38H62V-27C62-15 52-9 42-9H-42C-52-9-62-15-62-27Z" />
        <path className="b" d="M-50-28C-49-22-46-20-41-19" />
      </>
    ),
  },
  otros: {
    nombre: 'Otras cosas', mide: [92, 72], colores: ['#ea6f50', '#8a2c18', '#f39a80', '#ffc53d'],
    dibujo: (
      <>
        <g transform="translate(-22 -36) rotate(-24)" style={tinte(['#c3ced9', '#4b5d70', '#c3ced9', ''])}><path className="l" d="M-5 0V-20C-14-24-14-36-6-40V-30H6V-40C14-36 14-24 5-20V0Z" /></g>
        <path className="n gorda" d="M-15-46V-56C-15-62 15-62 15-56V-46" />
        <path className="m" d="M-42-24V-36C-42-43-38-46-32-46H32C38-46 42-43 42-36V-24Z" />
        <path className="l" d="M-40-24H40V-7C40-2 37 0 32 0H-32C-37 0-40-2-40-7Z" />
        <rect className="p" x="-9" y="-32" width="18" height="15" rx="4" />
      </>
    ),
  },
  colchon: {
    nombre: 'Colchón', mide: [178, 80], colores: ['#fffaf1', '#6d4a86', '#d9a066', '#a99be6'],
    dibujo: (
      <>
        <g style={tinte(['#d99f63', '#7a4a22', '#e8b980', ''])}>
          <path className="l" d="M-88 0V-66C-88-78-68-78-68-66V0Z" />
          <path className="l" d="M70 0V-38C70-49 88-49 88-38V0Z" />
          <path className="l" d="M-70-18H72V-6H-70Z" />
        </g>
        <rect className="l" x="-70" y="-44" width="142" height="28" rx="11" />
        <path className="n fina" d="M-52-30H-34" />
        <path className="l" d="M-64-43C-68-58-60-62-48-61C-36-62-28-58-32-43Z" />
        <path className="p" d="M-22-46C6-54 42-52 72-45V-22C72-17 69-15 64-15H-22C-17-26-17-36-22-46Z" />
        <path className="b" d="M2-49C5-38 5-28 2-17M26-50C29-38 29-28 26-17M50-48C53-38 53-28 50-17" />
      </>
    ),
  },
  ventilador: {
    nombre: 'Ventilador', mide: [76, 116], colores: ['#eefaf8', '#1f6660', '#8ed3ca', '#4db3a8'],
    dibujo: (
      <>
        <path className="n gorda" d="M0-44V-8" />
        <path className="m" d="M-27 0C-27-13 27-13 27 0Z" />
        <circle className="l" cx="0" cy="-78" r="36" />
        <g transform="translate(0 -78)">
          <g className="o-gira">
            {[0, 120, 240].map((g) => <path key={g} className="p" d={aspa} transform={`rotate(${g})`} />)}
          </g>
          <circle className="o" r="6.5" />
        </g>
      </>
    ),
  },
  calentador: {
    nombre: 'Calentador', mide: [64, 104], colores: ['#fffaf0', '#8d5324', '#ffdca6', '#f58634'], colgada: true,
    dibujo: (
      <>
        <path className="n gorda" d="M0-84V-100" />
        <path className="n" d="M-14-12V0M14-12V0" />
        <rect className="l" x="-31" y="-86" width="62" height="74" rx="13" />
        <circle className="m" cx="0" cy="-54" r="17" />
        <path className="e o-fuego" d="M1-69C10-60 13-54 11-48C8-40-8-40-11-48C-12-55-5-58 1-69Z" />
        <path className="n" d="M-14-26H-6M6-26H14" />
      </>
    ),
  },
  sofa: {
    nombre: 'Sofá', mide: [160, 78], colores: ['#86cdb4', '#1f6352', '#a8dfca', '#ffc94d'],
    dibujo: (
      <>
        <path className="n gorda" d="M-62-6V0M62-6V0" />
        <path className="l" d="M-60-20V-58C-60-71-52-76-42-76H42C52-76 60-71 60-58V-20Z" />
        <path className="n fina" d="M0-74V-44" />
        <rect className="m" x="-60" y="-42" width="120" height="26" rx="11" />
        <path className="l" d="M-79-7V-40C-79-55-53-55-53-40V-7Z" />
        <path className="l" d="M79-7V-40C79-55 53-55 53-40V-7Z" />
        <path className="n" d="M-54-7H54" />
        <rect className="p" x="-13" y="-13" width="26" height="26" rx="6" transform="translate(-30 -52) rotate(16)" />
      </>
    ),
  },
  gato: {
    nombre: 'Mascota', mide: [84, 50], colores: ['#f7b267', '#83441a', '#fff3e2', '#f28f86'],
    dibujo: (
      <>
        <g className="o-respira">
          <path className="l" d="M-28 0C-36-22-14-36 8-34C30-33 40-17 36 0Z" />
          <path className="n fina" d="M12-33C13-28 13-25 12-22M23-29C24-25 24-22 22-18" />
        </g>
        <path className="l" d="M34 0C46 0 47-13 37-13C31-13 31-8 20-8H-2C-8-8-8 0-2 0Z" />
        <path className="l" d="M-41-14L-42-35L-31-29C-26-31-20-31-15-29L-4-35L-5-14C-6-2-40-2-41-14Z" />
        <path className="n fina" d="M-34-16C-32-13-29-13-27-16M-19-16C-17-13-14-13-12-16" />
        <path className="e" d="M-25.500-11.500H-20.500L-23-8.500Z" />
      </>
    ),
  },
  nevera: {
    nombre: 'Nevera', mide: [86, 132], colores: ['#e4f3f6', '#33616f', '#b8dce4', '#ffffff'],
    dibujo: (
      <>
        <path className="n gorda" d="M-26-2V0M26-2V0" />
        <rect className="l" x="-41" y="-128" width="82" height="124" rx="13" />
        <path className="n" d="M-41-86H41" />
        <path className="n gorda" d="M-26-110V-100M-26-70V-46" />
        <g className="chispas">
          <rect x="2" y="-62" width="22" height="26" rx="2" fill="#fffdf6" stroke="#33616f" strokeWidth="3" />
          <circle cx="13" cy="-63" r="5.500" fill="#ea6f50" />
          <circle cx="24" cy="-108" r="6" fill="#ffc53d" />
          <circle cx="9" cy="-104" r="5" fill="#8a6fd1" />
        </g>
      </>
    ),
  },
  estufa: {
    nombre: 'Estufa', mide: [92, 118], colores: ['#fbf6ec', '#5d4a3c', '#d6c8b4', '#54433a'],
    dibujo: (
      <>
        <g style={tinte(['#e46f55', '#7d2b19', '#f29c86', ''])}>
          <path className="l" d="M-36-90V-105H0V-90C0-86-36-86-36-90Z" />
          <path className="n" d="M-40-105H4M-18-105V-110" />
        </g>
        <path className="m" d="M-46-76V-83C-46-86-44-88-41-88H41C44-88 46-86 46-83V-76Z" />
        <path className="l" d="M-43-76H43V-8C43-3 40 0 35 0H-35C-40 0-43-3-43-8Z" />
        <path className="n gorda" d="M-26-62h.01M-9-62h.01M9-62h.01M26-62h.01" />
        <rect className="p" x="-29" y="-47" width="58" height="32" rx="8" />
        <path d="M-16-24C-14-31-10-33-9-38C-5-33-4-31-3-27C0-31 1-33 2-36C6-31 8-29 9-25C11-27 12-29 13-31C16-27 17-25 17-22H-17Z" fill="#ff9d3c" className="chispas" />
      </>
    ),
  },
  filtro: {
    nombre: 'Filtro del agua', mide: [58, 74], colores: ['#d8f1fb', '#2b6b8c', '#7cc4e6', '#ffffff'],
    dibujo: (
      <>
        <path className="l" d="M-22-54H22V-8C22-3 19 0 14 0H-14C-19 0-22-3-22-8Z" />
        <path className="d" d="M-19.500-34C-12-39-6-29 1-34C8-38 13-32 19.500-35V-9C19.500-5 17-2.500 13-2.500H-13C-17-2.500-19.500-5-19.500-9Z" />
        <path className="n" d="M-22-54H22V-8C22-3 19 0 14 0H-14C-19 0-22-3-22-8Z" />
        <rect className="m" x="-27" y="-68" width="54" height="15" rx="7" />
        <path className="n" d="M22-12H31V-5" />
      </>
    ),
  },
  lavadora: {
    nombre: 'Lavadora', mide: [90, 94], colores: ['#fcfdff', '#40609a', '#c6d6f2', '#8ec6f0'],
    dibujo: (
      <>
        <path className="n gorda" d="M-28-2V0M28-2V0" />
        <rect className="l" x="-43" y="-92" width="86" height="88" rx="13" />
        <path className="n" d="M-43-70H43" />
        <rect className="m" x="-32" y="-85" width="28" height="8" rx="4" />
        <circle className="o" cx="15" cy="-81" r="4.500" />
        <circle className="m" cx="30" cy="-81" r="4.500" />
        <circle className="m" cx="0" cy="-37" r="27" />
        <circle className="l" cx="0" cy="-37" r="19" />
        <g transform="translate(0 -37)">
          <g className="o-mece">
            <path className="e" d="M-16.500 0C-11-6-5 5 0 0S11-5 16.500-1A16.500 16.500 0 0 1-16.500 0Z" />
          </g>
        </g>
        <path className="b" d="M-10-48C-7-51-4-52-1-52" />
      </>
    ),
  },
  gas: {
    nombre: 'Contador del gas', mide: [80, 92], colores: ['#ffd566', '#7d5600', '#fff6d6', '#e5532f'], colgada: true,
    dibujo: (
      <>
        <path className="n gorda" d="M-18-62V-76H-36M18-62V-88" />
        <rect className="l" x="-34" y="-64" width="68" height="60" rx="14" />
        <rect className="m" x="-22" y="-53" width="44" height="18" rx="5" />
        <path className="n fina" d="M-11-48V-40M0-48V-40M11-48V-40" />
        <path className="e o-fuego" d="M1-31C7-24 9-20 8-16C6-9-6-9-8-16C-9-21-4-23 1-31Z" />
      </>
    ),
  },
  extintor: {
    nombre: 'Extintor', mide: [48, 86], colores: ['#ef5a45', '#7f1c10', '#fff3ec', '#ffc53d'], colgada: true,
    dibujo: (
      <>
        <path className="n" d="M8-66C27-68 27-34 17-22" />
        <path className="l" d="M-17-8V-46C-17-60 17-60 17-46V-8C17-3 14 0 9 0H-9C-14 0-17-3-17-8Z" />
        <path className="n gorda" d="M0-58V-66" />
        <path className="n gorda" d="M-9-68L15-76" />
        <rect className="m" x="-10" y="-38" width="20" height="20" rx="4" />
        <circle className="p" cx="-13" cy="-64" r="6" />
      </>
    ),
  },
} satisfies Record<string, Cosa>;

export type IdCosa = keyof typeof COSAS;
export const cosa = (id: IdCosa): Cosa => COSAS[id];

/** Una telaraña de rincón: sale de (0, 0) y se abre hacia abajo y a la derecha. */
export const TELARANA = 'M0 0L46 3M0 0L38 20M0 0L22 38M0 0L3 46M17 1C17 6 15 7 14 8C12 9 11 11 8 14C6 14 4 16 1 17M32 2C32 10 28 12 27 14C22 18 20 21 16 27C11 27 8 29 2 32';

interface Props {
  id: IdCosa;
  /** Cuánto polvo tiene, de 0 a 1 */
  polvo?: number;
  /** Todavía no se lleva: solo el contorno */
  aLapiz?: boolean;
}

/** Una cosa, con su polvo encima. Va dentro de un <svg>. */
export default function DibujoCosa({ id, polvo = 0, aLapiz }: Props) {
  const { colores, dibujo } = cosa(id);
  if (aLapiz) return <g className="o-cosa o-lapiz">{dibujo}</g>;
  return (
    <g className="o-cosa" style={tinte(colores)} data-sucia={polvo > 0.5 || undefined}>
      {dibujo}
      {polvo > 0 && (
        <g className="o-velo" style={{ opacity: polvo }}>
          {dibujo}
        </g>
      )}
    </g>
  );
}

/** La cosa sola, en su propio cuadro. */
export function Suelta({ id, polvo, margen = 6 }: Props & { margen?: number }) {
  const [ancho, alto] = cosa(id).mide;
  const lado = Math.max(ancho, alto) + margen * 2;
  return (
    <svg className="o-suelta" viewBox={`${-lado / 2} ${-alto / 2 - lado / 2} ${lado} ${lado}`} aria-hidden="true" focusable="false">
      <DibujoCosa id={id} polvo={polvo} />
    </svg>
  );
}
