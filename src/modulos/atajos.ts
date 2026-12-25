/**
 * Lo que sale al dejar oprimido el ícono de la app: abre directo a anotar en ese módulo. Va aparte de las fichas
 * porque también lo lee vite.config.ts, al armar la app. El celular muestra máximo cuatro.
 */
export const ATAJOS = [
  { abrir: 'anotar', modulo: 'finanzas', nombre: 'Anotar un gasto' },
  { abrir: 'comida', modulo: 'alimentacion', nombre: 'Anotar una comida' },
  { abrir: 'mercado', modulo: 'mercado', nombre: 'Agregar al mercado' },
  { abrir: 'habito', modulo: 'habitos', nombre: 'Sembrar un hábito' },
] as const;
