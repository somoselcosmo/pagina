/*
 * Dibuja el logo de Colmena y saca de ahí los íconos de la app:
 *   npm run logo
 * Deja logo/la-c-sin-fondo.svg y public/iconos/. Los íconos no se editan a mano. Usa el Playwright
 * instalado aparte, como las pruebas en el celular.
 */
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { traerPlaywright } from '../pruebas/navegador/ayuda.mjs';

const aqui = dirname(fileURLToPath(import.meta.url));
const iconos = join(aqui, '../public/iconos');
const FONDO = '#17233F';
/** De arriba a abajo por la ronda: miel clara, miel y naranja */
const TONOS = ['#FFC23D', '#FFC23D', '#F5A02E', '#E57F35', '#E57F35'];
/** Del centro de la ronda al de cada celda, el radio de la celda y el borde que le redondea las puntas */
const RONDA = 136, RADIO = 62, BORDE = 16;

const n = (x) => +x.toFixed(1);
const punto = (x, y, r, grados) => [x + r * Math.cos((grados * Math.PI) / 180), y + r * Math.sin((grados * Math.PI) / 180)];

/** La C: cinco celdas en ronda. La sexta, a la derecha, queda abierta para el módulo que sigue. */
function laC(escala = 1) {
  // La C no llega tan lejos por la derecha: se corre un cuarto de la ronda para que quede centrada.
  const cx = 256 + (RONDA / 4) * escala;
  return [300, 240, 180, 120, 60]
    .map((g, i) => {
      const [x, y] = punto(cx, 256, RONDA * escala, g);
      const d = [270, 330, 30, 90, 150, 210].map((v) => punto(x, y, RADIO * escala, v).map(n).join(' ')).join('L');
      return `<path d="M${d}Z" fill="${TONOS[i]}" stroke="${TONOS[i]}" stroke-width="${n(BORDE * escala)}" stroke-linejoin="round"/>`;
    })
    .join('');
}
const svg = (dentro) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${dentro}</svg>\n`;
const conFondo = (escala) => svg(`<rect width="512" height="512" fill="${FONDO}"/>${laC(escala)}`);

const icono = conFondo(1);
await writeFile(join(aqui, 'la-c-sin-fondo.svg'), svg(laC()));
await writeFile(join(iconos, 'icono.svg'), icono);

const navegador = await traerPlaywright().chromium.launch();
const pagina = await navegador.newPage();
for (const [archivo, lado, dibujo] of [
  ['iphone-180.png', 180, icono],
  ['icono-192.png', 192, icono],
  ['icono-512.png', 512, icono],
  // Android recorta este en círculo o en gota: la C va más pequeña para que no le corten las puntas.
  ['icono-recortable.png', 512, conFondo(0.86)],
]) {
  await pagina.setViewportSize({ width: lado, height: lado });
  await pagina.setContent(`<style>body{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>${dibujo}`);
  await pagina.screenshot({ path: join(iconos, archivo) });
}
await navegador.close();
