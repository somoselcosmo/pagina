import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
export const { chromium } = pw;
const R = new URL('../../', import.meta.url).pathname;
export const B = new URL('.', import.meta.url).pathname;
const letra = readFileSync(R + 'public/letra/nunito.woff2').toString('base64');
export const estilos = () => ['src/estilos/base.css', 'src/estilos/piezas.css', 'src/estilos/colores.css', 'src/estilos/listas.css', 'src/estilos/campos.css', 'src/estilos/pantallas.css', 'src/modulos/mercado/estilos/hojas.css'].map((f) => readFileSync(R + f, 'utf8')).join('\n').replace('/letra/nunito.woff2', `data:font/woff2;base64,${letra}`) + readFileSync(B + 'habitos.css', 'utf8') + '*,*::before,*::after{animation:none!important;transition:none!important}';
export const pagina = (cuerpo, tema = 'claro', extra = '') => `<!doctype html><html lang="es" data-tema="${tema}"><meta charset="utf-8"><style>${estilos()}${extra}</style><body>${cuerpo}</body></html>`;
export async function foto(b, html, archivo, { ancho, alto, escala = 2, completa = false }) {
  const c = await b.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: escala });
  const p = await c.newPage();
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  await p.screenshot({ path: B + archivo, fullPage: completa });
  await c.close();
}
