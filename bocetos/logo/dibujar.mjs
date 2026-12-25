// Dibuja las opciones de logo de Colmena en esta carpeta: node bocetos/logo/dibujar.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const aqui = dirname(fileURLToPath(import.meta.url));
const n = (x) => +x.toFixed(1);
/** Una celda parada en punta, con centro en x, y. */
const celda = (x, y, r) => 'M' + [270, 330, 30, 90, 150, 210].map((g) => `${n(x + r * Math.cos((g * Math.PI) / 180))} ${n(y + r * Math.sin((g * Math.PI) / 180))}`).join('L') + 'Z';
const FONDO = '#17233F';
const svg = (dentro, fondo = FONDO) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${fondo ? `<rect width="512" height="512" fill="${fondo}"/>` : ''}${dentro}</svg>\n`;

// La C: cinco celdas en ronda. La sexta, a la derecha, queda abierta.
const C = (tonos) => {
  const d = 136, r = 62;
  return [300, 240, 180, 120, 60].map((g, i) => {
    const x = 256 + 23 + d * Math.cos((g * Math.PI) / 180), y = 256 + d * Math.sin((g * Math.PI) / 180);
    return `<path d="${celda(x, y, r)}" fill="${tonos[i]}" stroke="${tonos[i]}" stroke-width="16" stroke-linejoin="round"/>`;
  }).join('');
};
const MIEL = ['#FFC23D', '#FFC23D', '#F5A02E', '#E57F35', '#E57F35'];
// La casa: una sola celda; el corte la vuelve techo y abajo va la puerta.
const casa = (miel, corte) => `<path d="${celda(256, 256, 160)}" fill="${miel}" stroke="${miel}" stroke-width="28" stroke-linejoin="round"/>`
  + `<path d="M86 274L256 176L426 274" fill="none" stroke="${corte}" stroke-width="26" stroke-linejoin="miter"/>`
  + `<path d="M218 372V316A38 38 0 0 1 294 316V372Z" fill="${corte}" stroke="${corte}" stroke-width="8" stroke-linejoin="round"/>`;

const archivos = {
  'la-c.svg': svg(C(MIEL)), 'la-c-sin-fondo.svg': svg(C(MIEL), ''),
  'la-casa.svg': svg(casa('#FFB52E', FONDO)),
};
for (const [a, s] of Object.entries(archivos)) writeFileSync(join(aqui, a), s);
