import type { CSSProperties, ReactNode } from 'react';
import { DibujoPasillo } from '../dibujos/Bolsa';
import { raiz } from '../../base/raiz';
import { buscarEnSurtido } from './surtido';
import type { Pasillo } from './tipos';

/*
 * El dibujito de cada cosa. Lo más común tiene el suyo; lo demás lleva el de su pasillo.
 * Son propios, en una cuadrícula de 32: d1 y d2 son relleno y línea; dh, las hojas; dn, una línea; dr, un brillo; dp, puntos.
 */

/** Relleno, línea y detalle */
type Colores = [string, string, string];
interface UnDibujo {
  colores: Colores;
  dibujo: ReactNode;
}

const OVALO = 'M16 4.5C21.3 4.5 26 12.5 26 18.8C26 24.9 21.5 28.5 16 28.5C10.5 28.5 6 24.9 6 18.8C6 12.5 10.7 4.5 16 4.5Z';
const banano = (
  <>
    <path className="d1" d="M8 6.5C6.5 15 11 23.5 20.5 27C24 28.2 27.5 27 28.3 24.6C20.5 23 15 16.5 13.3 7C12 5.2 9 5 8 6.5Z" />
    <path className="dn" d="M8.3 6.2L9.8 3.3L13 6.5M10.7 10C11.7 16 15.5 21.5 21.5 24.5" />
  </>
);
const taza = (
  <>
    <path className="dn" d="M24 14.5H25.5C28 14.5 29 16 29 18C29 20.5 27 21.8 23.5 21.8M11.5 8.5C10.3 7 12.7 5.8 11.5 4M17.5 8.5C16.3 7 18.7 5.8 17.5 4" />
    <path className="d2" d="M5 12H24V20.5C24 25.5 20 28 14.5 28C9 28 5 25.5 5 20.5Z" />
    <path className="d1" d="M5 12H24V16C18.5 18.5 11 14.5 5 17Z" />
  </>
);
const lata = (
  <>
    <path className="d1" d="M5 11V21.8C5 24.6 10 26.3 16 26.3C22 26.3 27 24.6 27 21.8V11Z" />
    <path className="d2" d="M5 15.5C10 18.5 22 18.5 27 15.5V21C22 24 10 24 5 21Z" />
    <path className="d1" d="M5 11C5 8.2 10 6.5 16 6.5C22 6.5 27 8.2 27 11C27 13.8 22 15.5 16 15.5C10 15.5 5 13.8 5 11Z" />
  </>
);

const DIBUJOS = {
  tomate: {
    colores: ['#f26452', '#a3301f', '#ffc3b8'],
    dibujo: (
      <>
        <path className="d1" d="M16 10.5C8.5 7.7 3.8 12.5 4.3 18.5C4.8 25 10 28.5 16 28.5C22 28.5 27.2 25 27.7 18.5C28.2 12.5 23.5 7.7 16 10.5Z" />
        <path className="dr" d="M8.2 17.5C8.4 15.5 9.4 14.2 11 13.6" />
        <path className="dh" d="M16 11.5C13 12.3 10 10.8 9 8C12 7 14.5 7.5 16 9.3C17.5 7.5 20 7 23 8C22 10.8 19 12.3 16 11.5Z" />
        <path className="dn dv" d="M16 9V4.5" />
      </>
    ),
  },
  cebolla: {
    colores: ['#d58fbb', '#7c3767', '#f8dcec'],
    dibujo: (
      <>
        <path className="dn dv" d="M16 9C15.5 6.5 14 4.5 12 3.5M16 9C16.5 6.8 18 5 20 4.2" />
        <path className="d1" d="M16 9C13.3 12.3 4.5 14 4.5 20.5C4.5 26 10 28.5 16 28.5C22 28.5 27.5 26 27.5 20.5C27.5 14 18.7 12.3 16 9Z" />
        <path className="dn" d="M15 11.5C11.5 15.5 10.8 22 13 28M17 11.5C20.5 15.5 21.2 22 19 28" />
      </>
    ),
  },
  larga: {
    colores: ['#fffdf5', '#4b852b', '#7cbf52'],
    dibujo: (
      <>
        <path className="d2" d="M12.5 19L7 4.5L13 10L16 3L19 10L25 4.5L19.5 19Z" />
        <path className="d1" d="M12.5 19C10.5 23 11 28.5 16 28.5C21 28.5 21.5 23 19.5 19Z" />
        <path className="dn" d="M16 19V9" />
      </>
    ),
  },
  hojas: {
    colores: ['#8ccb62', '#4b852b', '#8ccb62'],
    dibujo: (
      <>
        <path className="dn" d="M16 28.5V16" />
        <path className="d1" d="M15.5 21.5C8.5 23 4 18.5 4 11.5C10.5 10.5 15.5 14.5 15.5 21.5ZM16.5 21.5C23.5 23 28 18.5 28 11.5C21.5 10.5 16.5 14.5 16.5 21.5ZM16 16C11.5 12.5 11.5 7 16 3.5C20.5 7 20.5 12.5 16 16Z" />
      </>
    ),
  },
  papa: {
    colores: ['#ddb986', '#8a6233', '#f6e3c3'],
    dibujo: (
      <>
        <path className="d1" d="M8.5 8.5C13.5 3.5 23 5.5 26.7 12C29.7 18 26 25.5 19 27.5C12 29.5 4.8 26 4.3 19.5C4 15 5.5 11.5 8.5 8.5Z" />
        <path className="dp" d="M11.5 14.5h.01M19 11h.01M22 18h.01M14 21.5h.01" />
      </>
    ),
  },
  banano: { colores: ['#f9d556', '#9c7411', '#fff0b8'], dibujo: banano },
  verde: { colores: ['#a5cf61', '#5d8223', '#e3f2b8'], dibujo: banano },
  limon: {
    colores: ['#acd354', '#5d8223', '#eef8c9'],
    dibujo: (
      <>
        <path className="d1" d="M5.8 21.5C3 14.5 7.5 7.3 15.5 6.5C18 6.3 20.3 4.5 23 4.8C24.5 6.5 24.3 9 25.8 11.2C29 18.5 24 26 16 26.5C13.5 26.7 11.5 28.3 8.8 28C7.2 26.5 6.8 24 5.8 21.5Z" />
        <path className="dr" d="M10 16.5C10.5 13.5 12.5 11.5 15.5 10.8" />
      </>
    ),
  },
  aguacate: {
    colores: ['#d6e590', '#4f7a26', '#8a5a2b'],
    dibujo: (
      <>
        <path className="d1" d="M16 3.5C20.2 3.5 21.3 8 22.4 12C23.4 15.5 26.3 17.7 26.3 21.5C26.3 26 21.8 28.7 16 28.7C10.2 28.7 5.7 26 5.7 21.5C5.7 17.7 8.6 15.5 9.6 12C10.7 8 11.8 3.5 16 3.5Z" />
        <circle className="d2" cx="16" cy="20.5" r="4.6" />
      </>
    ),
  },
  manzana: {
    colores: ['#ef6d5e', '#a3301f', '#ffc9bf'],
    dibujo: (
      <>
        <path className="dn" d="M16 11C16 8 16.3 6 17.8 4" />
        <path className="d1" d="M16 11C11.5 7.8 5 9 4.5 16.5C4.2 22.5 8.8 28.5 13 28.5C14.5 28.5 15 27.9 16 27.9C17 27.9 17.5 28.5 19 28.5C23.2 28.5 27.8 22.5 27.5 16.5C27 9 20.5 7.8 16 11Z" />
        <path className="dr" d="M8.3 17.5C8.3 15 9.3 13.3 11 12.8" />
        <path className="dh" d="M18 7.5C19 4.3 22 3 25 3.7C24.5 7 21.5 8.8 18 7.5Z" />
      </>
    ),
  },
  naranja: {
    colores: ['#fba642', '#b3600f', '#ffe0b3'],
    dibujo: (
      <>
        <circle className="d1" cx="16" cy="17.8" r="11" />
        <path className="dr" d="M9 17.5C9.3 14.5 11 12.3 13.5 11.5" />
        <path className="dh" d="M16 7.5C17 4 20.5 2.5 23.8 3.5C23 7 19.5 9 16 7.5Z" />
        <path className="dp" d="M20 21h.01M16.5 23.5h.01M22.5 17h.01" />
      </>
    ),
  },
  fresa: {
    colores: ['#f06262', '#a3301f', '#ffe3a8'],
    dibujo: (
      <>
        <path className="d1" d="M16 28.7C9 25 4.5 17.5 6.5 12.3C8.5 8.5 13.5 9 16 10.5C18.5 9 23.5 8.5 25.5 12.3C27.5 17.5 23 25 16 28.7Z" />
        <path className="dp dc" d="M12 15.5h.01M20 15.5h.01M16 18.5h.01M12.8 21h.01M19.2 21h.01" />
        <path className="dh" d="M16 11.5C12.5 12.3 10 10.5 9.5 7.5C12.5 7 14.5 7.7 16 9.5C17.5 7.7 19.5 7 22.5 7.5C22 10.5 19.5 12.3 16 11.5Z" />
        <path className="dn dv" d="M16 9V4.5" />
      </>
    ),
  },
  uvas: {
    colores: ['#a88bd8', '#5a3f8e', '#e3d6f7'],
    dibujo: (
      <>
        <path className="dn dv" d="M16 8V3.5" />
        <g className="d1">
          <circle cx="10" cy="11.5" r="4.2" />
          <circle cx="22" cy="11.5" r="4.2" />
          <circle cx="16" cy="11" r="4.2" />
          <circle cx="12.8" cy="18" r="4.2" />
          <circle cx="19.2" cy="18" r="4.2" />
          <circle cx="16" cy="24.5" r="4.2" />
        </g>
      </>
    ),
  },
  carne: {
    colores: ['#e8705f', '#96301f', '#ffe9df'],
    dibujo: (
      <>
        <path className="d1" d="M6.5 11C9.5 5 19 3.5 24.8 7.5C29.8 11.2 29 18.2 24.3 20.7C20.8 22.7 19.8 27.8 13 27.3C5.7 26.7 2.8 18 6.5 11Z" />
        <path className="dr" d="M9.5 13.5C12 9.3 18.5 8.2 22.5 10.8" />
        <circle className="d2" cx="12.3" cy="20.3" r="2.9" />
      </>
    ),
  },
  pescado: {
    colores: ['#93bddc', '#3d6a8c', '#e6f2fa'],
    dibujo: (
      <>
        <path className="d1" d="M3 16C7.5 8.5 17 7.8 22.5 13.8L29 9C27.8 13.8 27.8 18.2 29 23L22.5 18.2C17 24.2 7.5 23.5 3 16Z" />
        <path className="dn" d="M13 11.5C14.8 14.5 14.8 17.5 13 20.5" />
        <path className="dp" d="M8.5 14.7h.01" />
      </>
    ),
  },
  salchicha: {
    colores: ['#e77a62', '#96301f', '#ffd0c3'],
    dibujo: (
      <>
        <path className="dn" d="M8 6L6 3.5M27.3 25.3L29.5 27.5" />
        <path className="d1" d="M7.5 6.3C4.3 9.3 5 13.5 7.5 17.3C10.8 22.5 17 27.5 22.3 28C27 28.5 29.3 23.7 26 21C21.3 19.5 15.7 14 13.7 8C12.7 4.8 10 4.2 7.5 6.3Z" />
        <path className="dr" d="M9.3 10C9.5 14.5 13 19.5 18 23" />
      </>
    ),
  },
  huevo: { colores: ['#f6dcc0', '#a9784a', '#fff8ef'], dibujo: <><path className="d1" d={OVALO} /><path className="dr" d="M10.5 17.5C10.8 14 12.3 11.3 14.5 9.7" /></> },
  queso: {
    colores: ['#fbd968', '#9c7411', '#fff3c9'],
    dibujo: (
      <>
        <path className="d2" d="M3.5 17.5L20.5 6.5C25.5 7.5 28.5 12 28.5 17.5Z" />
        <path className="d1" d="M3.5 17.5H28.5V26.5H3.5Z" />
        <path className="dn" d="M8.5 22.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M19.5 21.2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M18 13.3a1.5 1.2 0 1 0 3 0a1.5 1.2 0 1 0-3 0" />
      </>
    ),
  },
  yogur: {
    colores: ['#f7b3cc', '#a04a74', '#fffafc'],
    dibujo: (
      <>
        <path className="d2" d="M7.5 10H24.5L22.8 28H9.2Z" />
        <path className="d1" d="M8.2 15H23.8L23 23.5H9ZM6 10C6 6.7 9 5 16 5C23 5 26 6.7 26 10Z" />
      </>
    ),
  },
  mantequilla: {
    colores: ['#fbe08a', '#9c7411', '#fff7d9'],
    dibujo: <><path className="d1" d="M3.5 13H22V25H3.5Z" /><path className="d2" d="M3.5 13L9.5 7.5H28.5L22 13Z" /><path className="d1" d="M22 13L28.5 7.5V19.5L22 25Z" /></>,
  },
  cafe: { colores: ['#8a5a2b', '#6b431c', '#fffaf2'], dibujo: taza },
  te: { colores: ['#d9a04a', '#7a5520', '#fffaf2'], dibujo: taza },
  aceite: {
    colores: ['#fbd968', '#9c7411', '#fffaf0'],
    dibujo: (
      <>
        <path className="d1" d="M12 7H20V9.5C20 12 24 13 24 17V26.3C24 27.8 23.2 28.5 22 28.5H10C8.8 28.5 8 27.8 8 26.3V17C8 13 12 12 12 9.5Z" />
        <path className="dh" d="M11.5 3.5H20.5V7.5H11.5Z" />
        <path className="d2" d="M8 17H24V24H8Z" />
      </>
    ),
  },
  salsa: {
    colores: ['#ee6253', '#96301f', '#fff3ec'],
    dibujo: (
      <>
        <path className="d2" d="M14 8L15 3.5H17L18 8Z" />
        <path className="d1" d="M11 8H21V11C21 12.5 23.5 13.5 23.5 16.5V26.3C23.5 27.8 22.7 28.5 21.5 28.5H10.5C9.3 28.5 8.5 27.8 8.5 26.3V16.5C8.5 13.5 11 12.5 11 11Z" />
        <path className="d2" d="M8.5 17H23.5V24H8.5Z" />
      </>
    ),
  },
  lata: { colores: ['#b9d0df', '#456577', '#fffaf0'], dibujo: lata },
  panela: {
    colores: ['#cf934f', '#7a4a1c', '#ebc08a'],
    dibujo: <><path className="d1" d="M3.5 13.5V20.5L16 27.5L28.5 20.5V13.5L16 20.5Z" /><path className="d2" d="M3.5 13.5L16 6.5L28.5 13.5L16 20.5Z" /><path className="dn" d="M16 20.5V27.5" /></>,
  },
  arepa: {
    colores: ['#fae6b8', '#a9803f', '#d7a865'],
    dibujo: (
      <>
        <path className="d1" d="M3.5 17V19.8C3.5 24 9 26.8 16 26.8C23 26.8 28.5 24 28.5 19.8V17Z" />
        <path className="d1" d="M3.5 17C3.5 12.2 9 9 16 9C23 9 28.5 12.2 28.5 17C28.5 20.8 23 23.5 16 23.5C9 23.5 3.5 20.8 3.5 17Z" />
        <path className="dr" d="M10 13.5L13 19.5M15 12.5L18 20M20 13L23 18.5" />
      </>
    ),
  },
  tajado: {
    colores: ['#fbe3bd', '#a9692a', '#fff6e4'],
    dibujo: <><path className="d1" d="M5.5 12.5C3.5 7 8.5 4.5 16 4.5C23.5 4.5 28.5 7 26.5 12.5C26 13.7 25 14.5 25 16V27.5H7V16C7 14.5 6 13.7 5.5 12.5Z" /><path className="dn" d="M11 12h.01M20 11h.01M13 20h.01M19.5 18.5h.01" /></>,
  },
  galleta: {
    colores: ['#e0ad6c', '#8a5a24', '#6d3f17'],
    dibujo: <><circle className="d1" cx="16" cy="16" r="12" /><path className="dp" d="M11 11.5h.01M18.5 9.5h.01M22 15.5h.01M15 16.5h.01M10 19.5h.01M18.5 22h.01" /></>,
  },
  torta: {
    colores: ['#f7b3cc', '#a04a74', '#fdeccd'],
    dibujo: (
      <>
        <path className="d2" d="M4 14H28V26.5H4Z" />
        <path className="d1" d="M4 15C4 11.5 6 10 9 10H23C26 10 28 11.5 28 15C28 18 24.5 18 24 15.5C23.5 18.5 18.5 18.5 18 15.5C17.5 18.5 13.5 18.5 13 15.5C12.5 18.5 8 18.5 7.5 15.5C7 17.5 4 17.5 4 15Z" />
        <path className="dn" d="M16 10V5.5" />
      </>
    ),
  },
  frasco: {
    colores: ['#93cdec', '#2f6c94', '#f4fbff'],
    dibujo: (
      <>
        <path className="d2" d="M12 4H20V9H12Z" />
        <path className="d1" d="M11 9H21C23.5 9 24.5 11 24.5 13.5V26C24.5 27.7 23.5 28.5 22 28.5H10C8.5 28.5 7.5 27.7 7.5 26V13.5C7.5 11 8.5 9 11 9Z" />
        <path className="d2" d="M16 14C18 16.5 19.7 18.3 19.7 20.5C19.7 22.7 18 24 16 24C14 24 12.3 22.7 12.3 20.5C12.3 18.3 14 16.5 16 14Z" />
      </>
    ),
  },
  jabon: {
    colores: ['#a7dcc4', '#2f7a5c', '#f4fffa'],
    dibujo: <><path className="d1" d="M3.5 18C3.5 13 7 11.5 11 11.5H21C25 11.5 28.5 13 28.5 18C28.5 23.5 25 25.5 21 25.5H11C7 25.5 3.5 23.5 3.5 18Z" /><path className="dn" d="M10.5 18.5H21.5M20 6.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M15 5h.01" /></>,
  },
  hueso: {
    colores: ['#fff4e2', '#80603c', '#fff4e2'],
    dibujo: <path className="d1" d="M10 13C6.5 14.5 3 12 4.3 8.8C5.2 6.8 7.3 6.8 8.3 7.7C8 5 10.5 3.5 12.5 4.8C15 6.5 14 9.5 12.8 10.5L21.5 19.2C22.5 18 25.5 17 27.2 19.5C28.5 21.5 27 24 24.3 23.7C25.2 24.7 25.2 26.8 23.2 27.7C20 29 17.5 25.5 19 22Z" />,
  },
} satisfies Record<string, UnDibujo>;

const DE: Record<keyof typeof DIBUJOS, string> = {
  tomate: 'Tomate, Tomate de árbol, Pimentón, Ají',
  cebolla: 'Cebolla cabezona, Cebolla roja, Ajo, Remolacha, Rábano',
  larga: 'Cebolla larga, Apio',
  hojas: 'Cilantro, Lechuga, Perejil, Espinaca, Acelga, Repollo, Brócoli, Hierbabuena, Guascas, Laurel, Tomillo, Orégano, Coliflor',
  papa: 'Papa, Papa criolla, Yuca, Arracacha, Ñame, Jengibre, Champiñones',
  banano: 'Banano, Plátano maduro',
  verde: 'Plátano verde, Pepino, Calabacín, Habichuela, Arveja',
  limon: 'Limón, Guayaba, Pera, Kiwi, Guanábana',
  aguacate: 'Aguacate',
  manzana: 'Manzana, Durazno, Ciruela, Frutas, Patilla, Melón, Granadilla',
  naranja: 'Naranja, Mandarina, Mango, Papaya, Lulo, Maracuyá, Curuba, Uchuvas, Zapote',
  fresa: 'Fresas, Mora, Mermelada, Gelatina',
  uvas: 'Uvas, Uvas pasas, Vino',
  carne: 'Carne molida, Carne para asar, Carne para sudar, Carne, Lomo de cerdo, Costilla de cerdo, Costilla de res, Chuleta de cerdo, Cerdo, Sobrebarriga, Tocino, Chicharrón, Hígado, Mondongo, Hamburguesas, Hueso para sopa',
  pescado: 'Pescado, Tilapia, Mojarra, Trucha, Salmón, Bagre, Camarones, Comida para el gato',
  salchicha: 'Salchichas, Chorizo, Jamón, Morcilla, Salchichón, Mortadela',
  huevo: 'Huevos',
  queso: 'Queso campesino, Queso, Quesito, Queso doble crema, Queso costeño, Queso mozzarella, Queso parmesano, Cuajada',
  yogur: 'Yogur, Yogur griego, Kumis, Arequipe, Suero costeño, Crema de leche, Queso crema, Helado',
  mantequilla: 'Mantequilla, Margarina, Bocadillo',
  cafe: 'Café, Chocolate de mesa',
  te: 'Aromáticas, Té, Canela, Sopa',
  aceite: 'Aceite, Aceite de oliva, Vinagre, Miel',
  salsa: 'Salsa de tomate, Mayonesa, Mostaza, Salsa de soya, Salsa de ajo',
  lata: 'Atún, Sardinas, Leche condensada, Maíz tierno',
  panela: 'Panela',
  arepa: 'Arepas, Arepas de chócolo, Tortillas, Pandequeso, Pandebono, Almojábanas, Buñuelos, Empanadas',
  tajado: 'Pan tajado, Pan integral, Tostadas',
  galleta: 'Galletas, Galletas de soda, Chocolatinas, Dulces',
  torta: 'Torta, Ponqué, Roscón',
  frasco: 'Jabón de loza, Detergente, Blanqueador, Suavizante, Limpiapisos, Champú, Acondicionador, Jabón de manos, Desengrasante, Limpiavidrios, Ambientador, Insecticida, Alcohol, Desodorante, Crema de manos, Protector solar',
  jabon: 'Jabón de baño, Jabón de ropa, Jabón, Esponjas',
  hueso: 'Comida para el perro',
};
const POR_NOMBRE = new Map(Object.entries(DE).flatMap(([cual, l]) => l.split(', ').map((n) => [raiz(n), cual as keyof typeof DIBUJOS] as const)));

/** El dibujo de una cosa: el suyo, si es de las más comunes, o el de su pasillo. */
export default function Dibujo({ cosa }: { cosa: { nombre: string; pasillo: Pasillo } }) {
  const cual = POR_NOMBRE.get(raiz(cosa.nombre)) ?? POR_NOMBRE.get(raiz(buscarEnSurtido(cosa.nombre)?.nombre ?? ''));
  if (!cual) return <DibujoPasillo de={cosa.pasillo} />;
  const { colores, dibujo } = DIBUJOS[cual];
  return (
    <svg className="dibujo-cosa" viewBox="1 1 30 30" aria-hidden="true" focusable="false" style={{ '--c1': colores[0], '--c2': colores[1], '--c3': colores[2] } as CSSProperties}>
      {dibujo}
    </svg>
  );
}
