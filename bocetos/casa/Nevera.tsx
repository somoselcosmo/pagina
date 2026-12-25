/* La puerta de la nevera: los teléfonos son imanes y las garantías, papeles agarrados con uno. */
import type { CSSProperties, ReactNode } from 'react';
import { tinte } from './cosas';

interface Oficio {
  nombre: string;
  colores: readonly [string, string, string, string];
  dibujo: ReactNode;
}

/** Cada oficio con su imán. Van centrados en (0, 0). */
export const OFICIOS = {
  plomero: {
    nombre: 'Plomero', colores: ['#8fc3ee', '#24537f', '#dcefff', '#4a93d1'],
    dibujo: (
      <>
        <path className="l" d="M-38-14H-6V-26H-20V-38H26V-26H12V-14H16C32-14 40-4 40 10V16H20V12C20 6 18 6 12 6H-38Z" />
        <path className="p" d="M30 22C36 30 39 34 39 38a9 9 0 0 1-18 0C21 34 24 30 30 22Z" />
      </>
    ),
  },
  electricista: {
    nombre: 'Electricista', colores: ['#ffd65c', '#805a00', '#c6d1db', '#fffbe8'],
    dibujo: (
      <>
        <path className="m" d="M-13 22H13V34C13 44-13 44-13 34Z" />
        <path className="l" d="M-14 24C-14 12-32 4-32-14C-32-34-17-44 0-44S32-34 32-14C32 4 14 12 14 24Z" />
        <path className="n" d="M-9 22V2L-15-8M9 22V2L15-8M-9 2H9" />
      </>
    ),
  },
  aseo: {
    nombre: 'Aseo', colores: ['#ffb3c4', '#8c2f49', '#e0a970', '#ffd65c'],
    dibujo: (
      <g transform="rotate(24)">
        <path className="m" d="M-5-46H5V4H-5Z" />
        <path className="p" d="M-24 42L-17 8H17L24 42C10 46-10 46-24 42Z" />
        <path className="l" d="M-19 6C-19-4-10-8 0-8S19-4 19 6V13H-19Z" />
        <path className="n fina" d="M-9 24L-12 41M0 24V42M9 24L12 41" />
      </g>
    ),
  },
  cerrajero: {
    nombre: 'Cerrajero', colores: ['#ffb45e', '#8a4a08', '#ffe3bd', '#ffe3bd'],
    dibujo: (
      <g transform="rotate(-40)">
        <path className="l" d="M-44 0C-44-15-34-24-21-24C-10-24-2-18 1-9H42L46 0L40 9H34L29 3L23 9H1C-2 18-10 24-21 24C-34 24-44 15-44 0Z" />
        <circle className="p" cx="-24" cy="0" r="8" />
      </g>
    ),
  },
  drogueria: {
    nombre: 'Droguería', colores: ['#8bd6a3', '#1d6a3c', '#ffffff', '#ffffff'],
    dibujo: (
      <>
        <path className="l" d="M-14-42H14V-14H42V14H14V42H-14V14H-42V-14H-14Z" />
        <path className="b" d="M-4-31H4M-31-4H-23" />
      </>
    ),
  },
  veterinaria: {
    nombre: 'Veterinaria', colores: ['#c3aef2', '#53378f', '#c3aef2', '#f0e8ff'],
    dibujo: (
      <>
        <path className="l" d="M0-4C18-4 32 14 30 28C28 42 12 38 0 38S-28 42-30 28C-32 14-18-4 0-4Z" />
        <ellipse className="l" cx="-34" cy="-8" rx="9" ry="13" transform="rotate(-24 -34 -8)" />
        <ellipse className="l" cx="-13" cy="-28" rx="10" ry="14" transform="rotate(-6 -13 -28)" />
        <ellipse className="l" cx="13" cy="-28" rx="10" ry="14" transform="rotate(6 13 -28)" />
        <ellipse className="l" cx="34" cy="-8" rx="9" ry="13" transform="rotate(24 34 -8)" />
      </>
    ),
  },
} satisfies Record<string, Oficio>;
export type IdOficio = keyof typeof OFICIOS;

export interface Iman {
  id: string;
  oficio: IdOficio;
  nombre: string;
}
export interface Papel {
  id: string;
  nombre: string;
  hasta: string;
  quedan: string;
}

export const DibujoIman = ({ oficio }: { oficio: IdOficio }) => {
  const { colores, dibujo } = OFICIOS[oficio];
  return (
    <svg className="n-iman" viewBox="-54 -54 108 108" aria-hidden="true" focusable="false">
      <g className="o-cosa n-borde">{dibujo}</g>
      <g className="o-cosa" style={tinte(colores)}>
        {dibujo}
      </g>
    </svg>
  );
};

const LETRAS = ['#ea5f4a', '#f5a91d', '#3fa866', '#3b86d6', '#9a62d6'];
/** Un título con letras de imán, de las de aprender a leer. */
const EnLetras = ({ children }: { children: string }) => (
  <h2 className="n-letras" aria-label={children}>
    {[...children].map((l, i) => (
      <span key={i} aria-hidden="true" style={{ '--letra': LETRAS[(i * 3 + children.length) % 5], '--gira': `${((i * 37) % 17) - 8}deg`, '--sube': `${((i * 23) % 7) - 3}px` } as CSSProperties}>
        {l}
      </span>
    ))}
  </h2>
);

export default function Nevera({ imanes, papeles, alTocar }: { imanes: readonly Iman[]; papeles: readonly Papel[]; alTocar: (i: Iman) => void }) {
  return (
    <div className="n-nevera">
      <section className="n-puerta">
        <i className="n-manija" />
        <EnLetras>Garantías</EnLetras>
        <ul className="n-papeles">
          {papeles.map((p, i) => (
            <li key={p.id} style={{ '--gira': `${[-3, 2.4, -1.5][i % 3]}deg` } as CSSProperties}>
              <button type="button" className="n-papel">
                <i className="n-boton" style={{ background: LETRAS[(i * 2 + 3) % 5] }} />
                <b>{p.nombre}</b>
                <span>Hasta el {p.hasta}</span>
                <strong>{p.quedan}</strong>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="n-puerta">
        <i className="n-manija" />
        <EnLetras>Teléfonos</EnLetras>
        <ul className="n-imanes">
          {imanes.map((m, i) => (
            <li key={m.id}>
              <button type="button" onClick={() => alTocar(m)} style={{ '--gira': `${[-5, 4, -2, 6, -4, 3][i % 6]}deg` } as CSSProperties}>
                <DibujoIman oficio={m.oficio} />
                <b>{m.nombre}</b>
                <small>{OFICIOS[m.oficio].nombre}</small>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
