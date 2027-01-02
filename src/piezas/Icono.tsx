import type { ReactNode } from 'react';

/** Íconos propios de la app: líneas simples sobre un cuadro de 24. */

export const punto = (x: number, y: number) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="currentColor" stroke="none" />;

const casa = (
  <>
    <path d="M4 11.2 12 4.4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
    <path d="M9.6 20.5v-5.7h4.8v5.7" />
  </>
);

const DIBUJOS = {
  // Navegación
  inicio: casa,
  tienda: (
    <>
      <path d="M4.8 11.4V19a1.5 1.5 0 0 0 1.5 1.5h11.4a1.5 1.5 0 0 0 1.5-1.5v-7.6" />
      <path d="M3.3 8.6 5.2 3.9h13.6l1.9 4.7a2.9 2.9 0 0 1-5.8 0 2.9 2.9 0 0 1-5.8 0 2.9 2.9 0 0 1-5.8 0z" />
    </>
  ),
  ajustes: (
    <>
      <path d="M4 7.2h8.6M17.4 7.2H20M4 16.8h2.6M11.4 16.8H20" />
      <circle cx="15" cy="7.2" r="2.4" />
      <circle cx="9" cy="16.8" r="2.4" />
    </>
  ),
  campana: (
    <>
      <path d="M12 3.4a5.9 5.9 0 0 0-5.9 5.9c0 4.6-1.5 6.2-2.3 7.3h16.4c-.8-1.1-2.3-2.7-2.3-7.3A5.9 5.9 0 0 0 12 3.4z" />
      <path d="M9.8 19.7a2.3 2.3 0 0 0 4.4 0" />
    </>
  ),
  atras: <path d="M14.7 5.3 8 12l6.7 6.7" />,
  adelante: <path d="M9.3 5.3 16 12l-6.7 6.7" />,
  abrir: <path d="m6.5 9.3 5.5 5.5 5.5-5.5" />,
  mas: <path d="M12 5v14M5 12h14" />,
  menos: <path d="M5 12h14" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  // Finanzas
  resumen: <path d="M5 20v-8.5M12 20V4.5M19 20v-5.5" />,
  movimientos: (
    <>
      <path d="M7.8 4.8v13.6M4 14.7l3.8 3.8 3.8-3.8" />
      <path d="M16.2 19.2V5.6M12.4 9.3l3.8-3.8L20 9.3" />
    </>
  ),
  presupuestos: (
    <>
      <path d="M4.6 18a8.8 8.8 0 1 1 14.8 0" />
      <path d="M12 14.2 15.6 9" />
      <circle cx="12" cy="14.2" r="1.4" />
    </>
  ),
  metas: <path d="M6 21V3.8M6 4.8h12.2l-2.7 4.1 2.7 4.1H6" />,
  // Alimentación
  diario: (
    <>
      <circle cx="12" cy="12" r="5.6" />
      <circle cx="12" cy="12" r="2.3" />
      <path d="M2.9 4v5.2a1.4 1.4 0 0 0 1.4 1.4V20M21.1 4v16" />
    </>
  ),
  alimentos: (
    <>
      <path d="M12 8.3c-1.5-1.3-3.3-1.7-5-1C4.9 8.2 4 10.3 4 12.7c0 4 2.6 7.8 5.2 7.8 1.1 0 1.8-.5 2.8-.5s1.7.5 2.8.5c2.6 0 5.2-3.8 5.2-7.8 0-2.4-.9-4.5-3-5.4-1.7-.7-3.5-.3-5 1z" />
      <path d="M12 8.3c0-2.6 1.3-4.5 3.7-5" />
    </>
  ),
  peso: (
    <>
      <rect x="3.6" y="3.8" width="16.8" height="16.4" rx="2.6" />
      <path d="M7.4 11.4a4.7 4.7 0 0 1 9.2 0z" />
      <path d="m12 11.2 1.5-2" />
    </>
  ),
  // La misma silueta del aguacate que se llena en el diario.
  aguacate: (
    <>
      <path d="M12 2.5c-2.3 0-3.6 2.2-4.1 4.6-.5 2.5-2.9 3.9-2.9 7.6 0 3.9 3 6.8 7 6.8s7-2.9 7-6.8c0-3.7-2.4-5.1-2.9-7.6-.5-2.4-1.8-4.6-4.1-4.6z" />
      <circle cx="12" cy="15" r="2.6" />
    </>
  ),
  progreso: (
    <>
      <path d="M3.6 20.4h16.8M4.4 15.6l4.7-4.2 3.8 2.8 4.8-6.3" />
      <circle cx="18.9" cy="6.3" r="2" />
    </>
  ),
  taza: (
    <>
      <path d="M4 9.6h12.4v4.9a4.6 4.6 0 0 1-4.6 4.6H8.6A4.6 4.6 0 0 1 4 14.5z" />
      <path d="M16.4 11h1.3a2.6 2.6 0 0 1 0 5.2h-1.6M3.4 21.4H17" />
      <path d="M8 6.8c-1-1.2 1-2 0-3.4M12.2 6.8c-1-1.2 1-2 0-3.4" />
    </>
  ),
  gota: (
    <>
      <path d="M12 3.2c.9 1.9 6.4 6.4 6.4 11.2a6.4 6.4 0 0 1-12.8 0C5.6 9.6 11.1 5.1 12 3.2z" />
      <path d="M15.2 14.8a3.2 3.2 0 0 1-2.5 2.9" />
    </>
  ),
  pastilla: (
    <g transform="rotate(-42 12 12)">
      <rect x="2.6" y="7.9" width="18.8" height="8.2" rx="4.1" />
      <path d="M12 7.9v8.2" />
    </g>
  ),
  llama: (
    <path d="M12.7 2.9c-.3 3.2 5 5.5 5 11a5.7 5.7 0 0 1-11.4 0c0-2.2 1-3.9 2.3-5.1.2 1.5.8 2.5 1.9 3-.2-3.3.2-6.5 2.2-8.9z" />
  ),
  // Hábitos
  florecida: (
    <>
      {[0, 72, 144, 216, 288].map((g) => (
        <path key={g} transform={`rotate(${g} 12 12)`} d="M10.4 9.3C7.6 6.6 8.9 2.7 12 2.7S16.4 6.6 13.6 9.3" />
      ))}
      <circle cx="12" cy="12" r="2.9" />
    </>
  ),
  flor: (
    <>
      <circle cx="12" cy="8.5" r="1.9" />
      <path d="M12 6.6a2.5 2.5 0 1 1 1.8 1.3 2.5 2.5 0 1 1-1.1 2.4 2.5 2.5 0 1 1-1.4 0 2.5 2.5 0 1 1-1.1-2.4A2.5 2.5 0 1 1 12 6.6M12 13v7.5M12 19c-3.6.4-5.3-1-5.7-3.7 3.2-.2 5.1 1 5.7 3.7" />
    </>
  ),
  jardin: <path d="M7.5 13.5h9l-1.2 7H8.7zM6.5 13.5h11M12 13.5V8M12 10.5C8.5 11 6 9.3 5.5 5.5 9 5 11.5 6.8 12 10.5M12 8.5c.3-3 2.3-5 6-5 .2 3.5-2 5.5-6 5" />,
  // Hábitos: un aro con un hueco, por donde se riega
  hueco: <path d="M8.2 19.3a8.2 8.2 0 1 1 7.6 0" />,
  // Ánimo
  cometa: <path d="M12.6 2.8 19 9.6l-6.4 7.6-6.4-7.6zM12.6 2.8v14.4M6.2 9.6H19M12.6 17.2c0 2.6-3.6 1-3.6 4" />,
  ruana: <path d="M9.3 3.8 4.6 6.1 3.4 18.4h17.2L19.4 6.1l-4.7-2.3L12 8.6zM12 8.6v9.8M6 18.6v2M10 18.6v2M14 18.6v2M18 18.6v2" />,
  paraguas: <path d="M12 3v1.6M3.4 13a8.6 8.6 0 0 1 17.2 0c-1.4-1.5-3.6-1.5-5 0-1.4-1.5-5.8-1.5-7.2 0-1.4-1.5-3.6-1.5-5 0zM12 12v6.8a2.1 2.1 0 0 1-4.2 0" />,
  amanecer: <path d="M3 18.5h18M6.8 15a5.2 5.2 0 0 1 10.4 0M12 4v2.5M4.5 8.5l1.7 1.5M19.5 8.5 17.8 10" />,
  copiar: (
    <>
      <rect x="8.2" y="8.2" width="12" height="12" rx="1.8" />
      <path d="M15.8 8.2V5.6a1.8 1.8 0 0 0-1.8-1.8H5.6a1.8 1.8 0 0 0-1.8 1.8V14a1.8 1.8 0 0 0 1.8 1.8h2.6" />
    </>
  ),
  libreta: <path d="M7 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5zM3.5 8h4M3.5 12h4M3.5 16h4M11 8.5h5M11 12.5h5" />,
  // Casa
  casa: <path d="M3.5 10.5 12 3.5l8.5 7M5.5 9v11h13V9M5.5 14.5h13M12 9.5V20" />,
  nevera: <path d="M7 3h10a1.5 1.5 0 0 1 1.5 1.5v14A1.5 1.5 0 0 1 17 20H7a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 7 3zM5.5 9.5h13M8.7 5.7V7M8.7 12.5v3M8 20v1M16 20v1" />,
  telefono: <path d="M6.5 3.5h3l1.6 4.2-2 1.6a12 12 0 0 0 5.6 5.6l1.6-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />,
  // Estantería
  estante: <path d="M4 4v16M20 4v16M4 12h16M4 20h16M8 12V6M12 12V7M8 20v-5M12 20v-5M15.5 20l1-5" />,
  pila: <path d="M5 16h14v4H5zM7 11h12v5H7zM4 6h13v5H4z" />,
  carrera: (
    <>
      <path d="M3 8.5h8M3 16.5h15" />
      <circle cx="13.6" cy="8.5" r="1.6" />
      <circle cx="19.6" cy="16.5" r="1.6" />
    </>
  ),
  corriendo: (
    <>
      <circle cx="13.6" cy="4.3" r="1.7" />
      <path d="M12.6 8.2 10.9 14l3 2.8L15 21M10.9 14l-1.5 3.4L6 20.4M12.6 8.2 8.6 10l-1 3.2M12.6 8.2l2.6 3 3 .6" />
    </>
  ),
  cronometro: (
    <>
      <circle cx="12" cy="13.6" r="7.4" />
      <path d="M12 13.6V9.4M9.6 2.8h4.8M12 2.8v3.4M18 7.4l1.4-1.4" />
    </>
  ),
  // Acciones
  buscar: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.7 4.7" />
    </>
  ),
  borrar: (
    <>
      <path d="M8.6 5.5h10.9A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5H8.6L3 12z" />
      <path d="m11.2 9.6 4.8 4.8M16 9.6l-4.8 4.8" />
    </>
  ),
  basura: (
    <>
      <path d="M4.5 7h15M9.3 7V4.3h5.4V7" />
      <path d="m6.4 7 .9 12a1.6 1.6 0 0 0 1.6 1.5h6.2a1.6 1.6 0 0 0 1.6-1.5l.9-12M10.2 11v5.6M13.8 11v5.6" />
    </>
  ),
  lapiz: (
    <>
      <path d="m4.4 19.6.9-4.2L15.9 4.8a1.9 1.9 0 0 1 2.7 0l.6.6a1.9 1.9 0 0 1 0 2.7L8.6 18.7z" />
      <path d="m13.9 6.8 3.3 3.3" />
    </>
  ),
  descargar: <path d="M12 3.8v11.4M7.2 10.6l4.8 4.8 4.8-4.8M4.8 20.2h14.4" />,
  traer: (
    <>
      <path d="M12.8 3.5H6.2A1.7 1.7 0 0 0 4.5 5.2v13.6a1.7 1.7 0 0 0 1.7 1.7h11.6a1.7 1.7 0 0 0 1.7-1.7v-4" />
      <path d="M20.5 4 12 12.5M12 6.8v5.7h5.7" />
    </>
  ),
  compartir: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="17.6" cy="5.6" r="2.5" />
      <circle cx="17.6" cy="18.4" r="2.5" />
      <path d="m8.2 10.8 7.2-4M8.2 13.2l7.2 4" />
    </>
  ),
  tabla: (
    <>
      <rect x="3.8" y="4.8" width="16.4" height="14.4" rx="1.6" />
      <path d="M3.8 9.8h16.4M3.8 14.5h16.4M9.6 9.8v9.4" />
    </>
  ),
  deshacer: (
    <>
      <path d="M8.4 4.8 4 9.2l4.4 4.4" />
      <path d="M4.4 9.2h9.8a5.4 5.4 0 0 1 0 10.8h-3.6" />
    </>
  ),
  instalar: (
    <>
      <rect x="6.3" y="2.8" width="11.4" height="18.4" rx="2.3" />
      <path d="M12 6.8v7M9.1 11.1l2.9 2.9 2.9-2.9M10.7 18h2.6" />
    </>
  ),
  hoja: <path d="M5 5.5h14V15l-4.5 5H5zM19 15h-4.5v5M5 9h14M9 3v4M15 3v4" />,
  semana: <path d="M2 5c6 3.5 14 3.5 20 0M4.5 6.3V15h6V7.5M13.5 7.5V19h6V6.3M16.5 11.5V15" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.4V12l3.2 2" />
    </>
  ),
  opciones: (
    <>
      {punto(12, 5.5)}
      {punto(12, 12)}
      {punto(12, 18.5)}
    </>
  ),
  calendario: (
    <>
      <rect x="4" y="5.4" width="16" height="15" rx="1.8" />
      <path d="M4 10.4h16M8.4 3.4v4M15.6 3.4v4" />
    </>
  ),
  etiqueta: (
    <>
      <path d="M4 4.4h7.4l9 9a1.7 1.7 0 0 1 0 2.4l-4.6 4.6a1.7 1.7 0 0 1-2.4 0l-9-9z" />
      {punto(8.2, 8.6)}
    </>
  ),
  // Estados
  llave: (
    <>
      <circle cx="8" cy="15.500" r="4.300" />
      <path d="m11.200 12.400 8.300-8.300M15.800 7.800l2.900 2.900M13.300 10.300l1.800 1.800" />
    </>
  ),
  listo: <path d="m5 12.8 4.5 4.5L19.2 7.4" />,
  alerta: (
    <>
      <path d="M12 4.2 21.2 20H2.8z" />
      <path d="M12 10v4.4" />
      {punto(12, 17.2)}
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      <path d="M12 11.2v5.2" />
      {punto(12, 7.9)}
    </>
  ),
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
  recibo: <path d="M5.6 3.7h12.8v16.8l-2.1-1.5-2.2 1.5-2.1-1.5-2.1 1.5-2.2-1.5-2.1 1.5zM9 8.5h6M9 12.5h6" />,
  // Tema
  sol: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7" />
    </>
  ),
  luna: <path d="M19.8 14.6A8.2 8.2 0 0 1 9.4 4.2a8.2 8.2 0 1 0 10.4 10.4z" />,
  celular: (
    <>
      <rect x="6.3" y="2.8" width="11.4" height="18.4" rx="2.3" />
      <path d="M10.7 18h2.6" />
    </>
  ),
  // Categorías
  mercado: (
    <>
      <path d="M3.4 9.8h17.2l-1.7 9a1.9 1.9 0 0 1-1.9 1.6H7a1.9 1.9 0 0 1-1.9-1.6z" />
      <path d="m7.6 9.8 3-6M16.4 9.8l-3-6" />
    </>
  ),
  restaurantes: (
    <>
      <path d="M7 3.5v17M4.3 3.5V8a2.7 2.7 0 0 0 5.4 0V3.5" />
      <path d="M17.4 20.5v-17c-2.3 1.3-3.6 4-3.6 7.4v2.8h3.6" />
    </>
  ),
  transporte: (
    <>
      <rect x="4.4" y="3.8" width="15.2" height="13.6" rx="2.3" />
      <path d="M4.4 11.2h15.2M7.6 17.4v3M16.4 17.4v3" />
      {[punto(8.2, 14.3), punto(15.8, 14.3)]}
    </>
  ),
  vivienda: casa,
  servicios: (
    <>
      <path d="M8.7 14.4a5.9 5.9 0 1 1 6.6 0c-.6.4-.9 1-.9 1.7v1.1H9.6v-1.1c0-.7-.3-1.3-.9-1.7z" />
      <path d="M10 20.4h4" />
    </>
  ),
  salud: <path d="M12 20.3S3.7 15.5 3.7 9.5A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8.3 2.1c0 6-8.3 10.8-8.3 10.8z" />,
  entretenimiento: (
    <>
      <path d="M3.4 8.4A1.6 1.6 0 0 1 5 6.8h14a1.6 1.6 0 0 1 1.6 1.6v1.9a1.8 1.8 0 0 0 0 3.4v1.9a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6v-1.9a1.8 1.8 0 0 0 0-3.4z" />
      <path d="M14.4 7v1.8M14.4 11.1v1.8M14.4 15.2V17" />
    </>
  ),
  ropa: <path d="M8.4 4 3.6 6.9l2.1 4.2L8 10v10.2h8V10l2.3 1.1 2.1-4.2L15.6 4a3.7 3.7 0 0 1-7.2 0z" />,
  educacion: (
    <>
      <path d="M12 6.6c-2-1.6-4.8-2.1-8.2-2.1v13.1c3.4 0 6.2.5 8.2 2.1 2-1.6 4.8-2.1 8.2-2.1V4.5c-3.4 0-6.2.5-8.2 2.1z" />
      <path d="M12 6.6v13.1" />
    </>
  ),
  otros: (
    <>
      <circle cx="12" cy="12" r="8.8" />
      {[punto(8, 12), punto(12, 12), punto(16, 12)]}
    </>
  ),
  salario: (
    <>
      <rect x="2.8" y="6.2" width="18.4" height="11.6" rx="1.8" />
      <circle cx="12" cy="12" r="2.7" />
      {[punto(6.2, 12), punto(17.8, 12)]}
    </>
  ),
  regalos: (
    <>
      <path d="M4.8 11.6v8.8h14.4v-8.8M3.4 8h17.2v3.6H3.4zM12 8v12.4" />
      <path d="M12 8S10.9 3.6 8.3 3.7C5.9 3.9 6.6 8 12 8zm0 0s1.1-4.4 3.7-4.3C18.1 3.9 17.4 8 12 8z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NombreIcono = keyof typeof DIBUJOS;

interface Props {
  nombre?: NombreIcono;
  tamano?: number;
  grosor?: number;
  /** Un dibujo propio de un módulo, sobre el mismo cuadro de 24 */
  children?: ReactNode;
}

export default function Icono({ nombre, tamano = 24, grosor = 2, children }: Props) {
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
      {children ?? (nombre && DIBUJOS[nombre])}
    </svg>
  );
}
