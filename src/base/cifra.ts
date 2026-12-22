/*
 * Un número grande que siempre cabe. La letra Archivo se puede estirar o apretar: un saldo
 * corto se ve ancho y uno largo se aprieta, sin volverse pequeño ni salirse de la pantalla.
 */

/** Lo que mide cada signo (en «emes») según qué tan estirada esté la letra, con grosor 760. */
const MEDIDAS: { estirado: number; cifra: number; punto: number; pesos: number; espacio: number; signo: number }[] = [
  { estirado: 62, cifra: 0.423, punto: 0.209, pesos: 0.37, espacio: 0.119, signo: 0.503 },
  { estirado: 75, cifra: 0.488, punto: 0.245, pesos: 0.438, espacio: 0.144, signo: 0.552 },
  { estirado: 88, cifra: 0.553, punto: 0.281, pesos: 0.507, espacio: 0.169, signo: 0.601 },
  { estirado: 100, cifra: 0.614, punto: 0.314, pesos: 0.57, espacio: 0.192, signo: 0.646 },
  { estirado: 112, cifra: 0.701, punto: 0.327, pesos: 0.632, espacio: 0.247, signo: 0.687 },
  { estirado: 125, cifra: 0.796, punto: 0.34, pesos: 0.699, espacio: 0.308, signo: 0.732 },
];

function medir(texto: string, i: number): number {
  const m = MEDIDAS[i];
  let ancho = 0;
  for (const s of texto) {
    if (s >= '0' && s <= '9') ancho += m.cifra;
    else if (s === '.' || s === ',') ancho += m.punto;
    else if (s === '$') ancho += m.pesos;
    else if (/\s/.test(s)) ancho += m.espacio;
    else ancho += m.signo;
  }
  return ancho;
}

export interface Ajuste {
  /** Tamaño de letra en píxeles */
  tamano: number;
  /** Qué tan ancha va la letra, de 62 a 125 (%) */
  estirado: number;
}

/** La letra más grande y más ancha con la que `texto` cabe en `ancho` píxeles. */
export function ajustarCifra(texto: string, ancho: number, tamano: number): Ajuste {
  const util = ancho * 0.985; // un respiro para el redondeo
  const emes = util / tamano;
  const ultima = MEDIDAS.length - 1;
  if (!(ancho > 0) || medir(texto, ultima) <= emes) return { tamano, estirado: 125 };
  if (medir(texto, 0) >= emes) return { tamano: Math.floor(util / medir(texto, 0)), estirado: 62 };
  let i = 0;
  while (medir(texto, i + 1) <= emes) i++;
  // Entre dos medidas conocidas el ancho crece parejo.
  const [a, b] = [medir(texto, i), medir(texto, i + 1)];
  const parte = (emes - a) / (b - a);
  return { tamano, estirado: Math.floor(MEDIDAS[i].estirado + parte * (MEDIDAS[i + 1].estirado - MEDIDAS[i].estirado)) };
}
