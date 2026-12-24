import type { ReactNode } from 'react';
import Icono, { punto, type NombreIcono } from '../../../piezas/Icono';

/** Los íconos que solo usa Finanzas: siguen las reglas de los de toda la app (src/piezas/Icono.tsx). */
const DIBUJOS = {
  // Lo que se hace
  ojo: (
    <>
      <path d="M2.6 12C4.7 7.9 8 5.8 12 5.8s7.3 2.1 9.4 6.2c-2.1 4.1-5.4 6.2-9.4 6.2S4.7 16.1 2.6 12z" />
      <circle cx="12" cy="12" r="2.7" />
    </>
  ),
  'ojo-cerrado': <path d="M3 9.4c2.1 3.5 5.2 5.3 9 5.3s6.9-1.8 9-5.3M12 14.7v3.5M6.5 13.2l-1.9 2.9M17.5 13.2l1.9 2.9" />,
  repetir: <path d="M4.6 10.4a7.6 7.6 0 0 1 13.5-3.2l1 1.2M19.4 3.9v4.6h-4.6M19.4 13.6a7.6 7.6 0 0 1-13.5 3.2l-1-1.2M4.6 20.1v-4.6h4.6" />,
  traslado: <path d="M4 8.4h15M15.3 4.7 19 8.4l-3.7 3.7M20 15.6H5M8.7 11.9 5 15.6l3.7 3.7" />,
  entra: <path d="M17.2 6.8 7 17M15 17.2H6.8V9" />,
  sale: <path d="M6.8 17.2 17 7M9 6.8h8.2V15" />,
  abrir: <path d="m6.5 9.3 5.5 5.5 5.5-5.5" />,
  filtro: <path d="M4 6.6h16M7.2 12h9.6M10.3 17.4h3.4" />,
  pausa: <path d="M8.4 5.5v13M15.6 5.5v13" />,
  // De dónde sale la plata
  billete: (
    <>
      <rect x="2.8" y="6.2" width="18.4" height="11.6" rx="1.8" />
      <circle cx="12" cy="12" r="2.7" />
      {[punto(6.2, 12), punto(17.8, 12)]}
    </>
  ),
  banco: <path d="M3.4 9.3 12 4.1l8.6 5.2zM5.9 9.5v7.3M10 9.5v7.3M14 9.5v7.3M18.1 9.5v7.3M3.4 20.1h17.2" />,
  tarjeta: (
    <>
      <rect x="3" y="5.4" width="18" height="13.2" rx="2.2" />
      <path d="M3 10h18M6.8 14.8h3.6" />
    </>
  ),
  ahorro: (
    <>
      <path d="M3.8 12.7c0-3.5 3.2-6.1 7.3-6.1 1.3 0 2.5.2 3.5.7.7-1 1.7-1.6 3-1.8v3.2c.9.7 1.5 1.6 1.9 2.6h1.3v3.8h-1.6c-.5 1-1.2 1.8-2.1 2.4v2.4h-3v-1.2c-.9.2-1.9.3-3 .3-.8 0-1.5-.1-2.2-.2v1.1H5.9v-2.5c-1.3-1.2-2.1-2.8-2.1-4.7z" />
      <path d="M9.4 10h3.4" />
      {punto(16.1, 11.6)}
    </>
  ),
  moneda: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 6.9v10.2M14.7 9.5c-.6-.8-1.5-1.2-2.7-1.2-1.5 0-2.6.7-2.6 1.8 0 2.7 5.3 1.2 5.3 3.9 0 1.1-1.2 1.8-2.7 1.8-1.2 0-2.2-.4-2.7-1.2" />
    </>
  ),
  persona: (
    <>
      <circle cx="12" cy="8" r="3.9" />
      <path d="M4.6 20.2c.7-3.9 3.5-5.9 7.4-5.9s6.7 2 7.4 5.9" />
    </>
  ),
  // En qué se va
  cafe: (
    <>
      <path d="M4 9.6h12.4v4.9a4.6 4.6 0 0 1-4.6 4.6H8.6A4.6 4.6 0 0 1 4 14.5z" />
      <path d="M16.4 11h1.3a2.6 2.6 0 0 1 0 5.2h-1.6M8 6.8c-1-1.2 1-2 0-3.4M12.2 6.8c-1-1.2 1-2 0-3.4" />
    </>
  ),
  carro: (
    <>
      <path d="M5.3 16.6H3.7v-3.9l2.1-5a2 2 0 0 1 1.9-1.3h8.6a2 2 0 0 1 1.9 1.3l2.1 5v3.9h-1.6M9.2 16.6h5.6M4.2 12.1h15.6" />
      <circle cx="7.2" cy="17" r="1.9" />
      <circle cx="16.8" cy="17" r="1.9" />
    </>
  ),
  moto: (
    <>
      <circle cx="5.6" cy="16.4" r="3" />
      <circle cx="18.4" cy="16.4" r="3" />
      <path d="M8.6 16.4h4.6l3-5.7H8.9L5.6 16.4M13.9 6.6h2.5l2 9.8M7 8.9h3.2" />
    </>
  ),
  gasolina: (
    <>
      <path d="M4.8 20.3V5.6A1.6 1.6 0 0 1 6.4 4h5.8a1.6 1.6 0 0 1 1.6 1.6v14.7M3.3 20.3h12M4.8 10.8h9" />
      <path d="M13.8 13h1.5a1.5 1.5 0 0 1 1.5 1.5v2.3a1.7 1.7 0 0 0 3.4 0V9.2l-3.1-3.1" />
    </>
  ),
  viaje: <path d="M20.5 3.5c-1-1-2.6-.8-3.7.3l-3.3 3.3-8.2-2.2-1.5 1.5 6.7 3.6-3.3 3.3-2.5-.4-1.2 1.2 3.8 2.2 2.2 3.8 1.2-1.2-.4-2.5 3.3-3.3 3.6 6.7 1.5-1.5-2.2-8.2 3.3-3.3c1.1-1.1 1.3-2.7.7-3.3z" />,
  mascota: (
    <>
      <path d="M12 11.3c-2.5 0-5.1 2.9-5.1 5.3 0 1.7 1.2 2.7 2.7 2.7 1 0 1.5-.5 2.4-.5s1.4.5 2.4.5c1.5 0 2.7-1 2.7-2.7 0-2.4-2.6-5.3-5.1-5.3z" />
      <circle cx="4.9" cy="11" r="1.7" />
      <circle cx="9.2" cy="6.4" r="1.8" />
      <circle cx="14.8" cy="6.4" r="1.8" />
      <circle cx="19.1" cy="11" r="1.7" />
    </>
  ),
  bebe: (
    <>
      <circle cx="12" cy="12.6" r="7.9" />
      <path d="M12 4.7c1.9 0 2.6 2.7.6 3.1M9.3 15.3c.7.9 1.6 1.3 2.7 1.3s2-.4 2.7-1.3" />
      {[punto(9, 11.8), punto(15, 11.8)]}
    </>
  ),
  belleza: (
    <>
      <circle cx="6.3" cy="6.7" r="2.6" />
      <circle cx="6.3" cy="17.3" r="2.6" />
      <path d="M8.4 8.3 20 17.6M8.4 15.7 20 6.4" />
    </>
  ),
  arreglos: <path d="M20.2 7.8a4.9 4.9 0 0 1-6.6 5.7l-6.2 6.2a2.2 2.2 0 0 1-3.1-3.1l6.2-6.2a4.9 4.9 0 0 1 5.7-6.6l-2.8 2.8.6 3.4 3.4.6z" />,
  internet: (
    <>
      <path d="M3.4 9.7a12.6 12.6 0 0 1 17.2 0M6.5 13.2a8.1 8.1 0 0 1 11 0M9.5 16.5a3.8 3.8 0 0 1 5 0" />
      {punto(12, 19.6)}
    </>
  ),
  deporte: <path d="M8.6 12h6.8M8.6 6.6v10.8M15.4 6.6v10.8M5.3 8.4v7.2M18.7 8.4v7.2M2.9 10.8v2.4M21.1 10.8v2.4" />,
  tele: (
    <>
      <rect x="3.2" y="5" width="17.6" height="11.6" rx="1.9" />
      <path d="M8.6 20h6.8" />
    </>
  ),
  musica: (
    <>
      <path d="M9 17.6V6.2l10.2-2.3v11.4" />
      <circle cx="6.4" cy="17.6" r="2.6" />
      <circle cx="16.6" cy="15.3" r="2.6" />
    </>
  ),
  juegos: (
    <>
      <path d="M7.7 7.3h8.6a4.7 4.7 0 0 1 4.6 3.8l.8 4.1a2.5 2.5 0 0 1-4.4 2.1l-1.9-2.4H8.6l-1.9 2.4a2.5 2.5 0 0 1-4.4-2.1l.8-4.1a4.7 4.7 0 0 1 4.6-3.8zM8.2 9.7v3M6.7 11.2h3" />
      {[punto(15.3, 10.3), punto(17.4, 12.1)]}
    </>
  ),
  computador: (
    <>
      <rect x="4.6" y="5" width="14.8" height="10.2" rx="1.6" />
      <path d="M2.7 19h18.6" />
    </>
  ),
  recibo: <path d="M5.6 3.7h12.8v16.8l-2.1-1.5-2.2 1.5-2.1-1.5-2.1 1.5-2.2-1.5-2.1 1.5zM9 8.5h6M9 12.5h6" />,
  trabajo: (
    <>
      <rect x="3.3" y="7.6" width="17.4" height="12" rx="2" />
      <path d="M8.9 7.6V5.7a1.7 1.7 0 0 1 1.7-1.7h2.8a1.7 1.7 0 0 1 1.7 1.7v1.9M3.3 12.7h17.4" />
    </>
  ),
  seguro: <path d="M12 3.3l7.6 2.7v5.6c0 4.5-3 7.9-7.6 9.4-4.6-1.5-7.6-4.9-7.6-9.4V6zM8.8 11.9l2.3 2.3 4.2-4.4" />,
  sube: <path d="M3.6 17.6l5.7-5.9 3.7 3.5 7-7.7M15.3 7.2h5v5" />,
  estrella: <path d="M12 3.9l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.6-5 2.6.9-5.6-4-4 5.6-.8z" />,
} satisfies Record<string, ReactNode>;

export type NombreDibujo = NombreIcono | keyof typeof DIBUJOS;
const esPropio = (n: string): n is keyof typeof DIBUJOS => Object.hasOwn(DIBUJOS, n);

export default function Dibujo({ nombre, ...props }: { nombre: NombreDibujo; tamano?: number; grosor?: number }) {
  return esPropio(nombre) ? <Icono {...props}>{DIBUJOS[nombre]}</Icono> : <Icono nombre={nombre} {...props} />;
}
