import type { ReactNode } from 'react';

/** Los dibujos de Avocado: íconos de línea propios (24×24, trazo redondeado). */
const RUTAS = {
  aguacate: (
    <>
      <path d="M12 2.5c-2.3 0-3.6 2.2-4.1 4.6-.5 2.5-2.9 3.9-2.9 7.6 0 3.9 3 6.8 7 6.8s7-2.9 7-6.8c0-3.7-2.4-5.1-2.9-7.6C15.6 4.7 14.3 2.5 12 2.5z" />
      <circle cx="12" cy="15" r="2.6" />
    </>
  ),
  progreso: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
    </>
  ),
  ajustes: <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
  mas: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  cerrar: <path d="M18 6L6 18M6 6l12 12" />,
  atras: <path d="M15 18l-6-6 6-6" />,
  adelante: <path d="M9 18l6-6-6-6" />,
  buscar: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  copiar: (
    <>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </>
  ),
  papelera: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />,
  check: <path d="M20 6L9 17l-5-5" />,
  lapiz: <path d="M16.6 3.4a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L8 20l-5 1 1-5L16.6 3.4zM14 6l4 4" />,
  cafe: (
    <>
      <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" />
      <path d="M7 2v3M11 2v3M15 2v3" />
    </>
  ),
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  luna: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  manzana: (
    <>
      <path d="M12 7.5c-1.6-1.2-4.6-1.3-6.1.8-1.9 2.6-1 7.3 1.1 10 1.2 1.6 2.6 2.3 3.6 1.8.9-.4 1.9-.4 2.8 0 1 .5 2.4-.2 3.6-1.8 2.1-2.7 3-7.4 1.1-10-1.5-2.1-4.5-2-6.1-.8z" />
      <path d="M12 7.5c0-2 .8-3.6 2.6-4.5" />
    </>
  ),
  descargar: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
  subir: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />,
  // Dos columnas con renglones, para lo que se abre en Excel.
  tabla: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M10 4v16" />
    </>
  ),
  persona: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  ),
  candado: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  plato: (
    <>
      <path d="M5 3v5a3 3 0 0 0 6 0V3M8 3v18" />
      <path d="M18 21V3c-2.2 1.4-3.5 4-3.5 7.5V14H18" />
    </>
  ),
  gota: (
    <>
      <path d="M12 2.8c2.9 3.6 6.5 7.6 6.5 11.4a6.5 6.5 0 0 1-13 0c0-3.8 3.6-7.8 6.5-11.4z" />
      <path d="M9.2 14.6a2.9 2.9 0 0 0 2.8 2.8" />
    </>
  ),
  objetivo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  // Cápsula inclinada, partida por la mitad.
  pastilla: (
    <>
      <rect x="2.6" y="8.4" width="18.8" height="7.2" rx="3.6" transform="rotate(-45 12 12)" />
      <path d="M9.4 9.4l5.2 5.2" />
    </>
  ),
  // Llama, para las rachas de días seguidos.
  racha: (
    <path d="M12 2.8c.5 3.3 5.5 5.4 5.5 10.9a5.5 5.5 0 0 1-11 0c0-2.6 1.3-4.4 2.7-5.5.1 1.8.9 3 2.3 3.4.6-3.1-.7-5.6.5-8.8z" />
  ),
} satisfies Record<string, ReactNode>;

export type NombreIcono = keyof typeof RUTAS;

export default function Icono({ nombre, tamano = 24, grosor = 2 }: { nombre: NombreIcono; tamano?: number; grosor?: number }) {
  return (
    <svg
      className="icono"
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {RUTAS[nombre]}
    </svg>
  );
}
