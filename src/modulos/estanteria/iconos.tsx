import type { ReactNode } from 'react';
import Icono, { punto } from '../../piezas/Icono';
import type { IdClase } from './tipos';

const TRAZOS = {
  libro: <path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11M9 8.5h6" />,
  pelicula: <path d="M4 5h16v14H4zM8 5v14M16 5v14M4 9.5h4M4 14.5h4M16 9.5h4M16 14.5h4" />,
  serie: <path d="M4 8h16v11H4zM8 4l4 4 4-4" />,
  disco: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  juego: (
    <>
      <path d="M7 8h10a4.5 4.5 0 0 1 4.4 5.4l-.6 2.6a2.3 2.3 0 0 1-4 1L15 15H9l-1.8 2a2.3 2.3 0 0 1-4-1l-.6-2.6A4.5 4.5 0 0 1 7 8zM8 10.2v3M6.5 11.7h3" />
      {punto(16, 11.7)}
    </>
  ),
  otra: (
    <>
      <path d="M5 5h14v14H5zM5 15l4-4 4 4 2-2 4 4" />
      {punto(15, 9)}
    </>
  ),
  persona: <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c.8-4 3.7-5.5 7.5-5.5s6.7 1.5 7.5 5.5" />,
  dado: (
    <>
      <rect x="4.5" y="4.5" width="15" height="15" rx="3" />
      {[punto(9, 9), punto(15, 9), punto(12, 12), punto(9, 15), punto(15, 15)]}
    </>
  ),
  final: <path d="M7 4h10v16l-5-4-5 4z" />,
} satisfies Record<IdClase, ReactNode> & Record<string, ReactNode>;

/** Los íconos que solo se usan aquí. */
export const Propio = ({ cual, tamano = 22 }: { cual: keyof typeof TRAZOS; tamano?: number }) => <Icono tamano={tamano}>{TRAZOS[cual]}</Icono>;
