import type { ReactNode } from 'react';
import type { IdHecho } from './celdas';

/** El dibujo de lo que no es un módulo. A lápiz, solo queda el contorno (src/estilos/panal.css). */
const TRAZOS: Readonly<Record<IdHecho, ReactNode>> = {
  todo: [[40.6, 9.8], [18.8, 9.8], [7.9, 28.7], [18.8, 47.5], [40.6, 47.5]].map(([x, y]) => (
    <path key={`${x} ${y}`} d="M0-9.9L8.6-5V5L0 9.9L-8.6 5V-5Z" transform={`translate(${x} ${y}) scale(.84)`} fill="#fff3cf" stroke="#7a4300" />
  )),
  lista: (
    <>
      <path d="M10 5H38V43L33 39L28.7 43L24 39L19.3 43L15 39L10 43Z" fill="#fff" stroke="#7c2450" />
      <path d="M15 15l3 3 5-6M15 27l3 3 5-6M28 16h5M28 28h5" fill="none" stroke="#c2417f" />
    </>
  ),
  meta: (
    <>
      <path d="M13 7C22 2 28 12 40 7V25C28 30 22 20 13 25Z" fill="#4c78e6" stroke="#173a86" />
      <path d="M13 44V5M6 44H22" fill="none" stroke="#173a86" />
    </>
  ),
  platos: (
    <>
      <path d="M8 20H40V34C40 40 36 43 31 43H17C12 43 8 40 8 34Z" fill="#5f9a2e" stroke="#28500f" />
      <path d="M8 25H3V30H8M40 25H45V30H40M6 20H42M18 14C15 11 21 9 18 5M29 14C26 11 32 9 29 5" fill="none" stroke="#28500f" />
    </>
  ),
  mes: (
    <>
      <path d="M15 19H35V41H15Z" fill="#f08a56" stroke="#7d3009" />
      <path d="M15 34L5 21M2 24L9 17M35 23C45 22 45 36 35 36M18 19C18 8 32 8 32 19" fill="none" stroke="#7d3009" />
    </>
  ),
  libro: (
    <>
      <circle cx="13" cy="28" r="9" fill="#e5ecae" stroke="#434a08" />
      <circle cx="35" cy="28" r="9" fill="#e5ecae" stroke="#434a08" />
      <path d="M22 27C23 24 25 24 26 27M4 27L8 12M44 27L40 12" fill="none" stroke="#434a08" />
    </>
  ),
  oficios: (
    <>
      <path d="M18 21L30 28L27 33L15 26Z" fill="#e2622f" stroke="#6b4a00" />
      <path d="M15 26L27 33C26 39 23 43 19 45L4 36C9 34 13 31 15 26Z" fill="#fff0b8" stroke="#6b4a00" />
      <path d="M36 4L24 24M11 40L16 34M16 43L21 36" fill="none" stroke="#6b4a00" />
    </>
  ),
  copia: (
    <>
      <path d="M14 21V15C14 3 34 3 34 15V21" fill="none" stroke="#3f2787" />
      <path d="M8 21H40V43H8Z" fill="#a78bf0" stroke="#3f2787" />
      <path d="M24 29V35" fill="none" stroke="#3f2787" />
    </>
  ),
  luna: (
    <>
      <path d="M31 5C17 6 9 16 11 28C13 40 27 46 39 38C27 38 20 30 21 21C22 14 26 8 31 5Z" fill="#dfe6ff" stroke="#27366f" />
      <path d="M37 13V21M33 17H41" fill="none" stroke="#27366f" />
    </>
  ),
  pez: (
    <>
      <path d="M4 25C11 12 27 11 35 22L45 14V36L35 28C27 39 11 38 4 25Z" fill="#a9bcc0" stroke="#2f454c" />
      <path d="M12 23V24M20 18C23 22 23 28 20 32" fill="none" stroke="#2f454c" />
    </>
  ),
};

export const DibujoDeHecho = ({ id, aLapiz }: { id: IdHecho; aLapiz: boolean }) => (
  <svg className={`mp-hecho${aLapiz ? ' mp-lapiz' : ''}`} viewBox={id === 'todo' ? '-1 -1 52 59' : '0 0 48 48'} aria-hidden="true" focusable="false">
    {TRAZOS[id]}
  </svg>
);
