/* Arma la primera pantalla de Salud en un solo archivo que se puede tocar, y saca las fotos: node bocetos/salud-2/armar.mjs [carpeta] [nada | foto,foto…] */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const aqui = dirname(fileURLToPath(import.meta.url));
const [salida = join(aqui, 'dist'), cuales] = process.argv.slice(2);
await mkdir(salida, { recursive: true });

const { output } = [await build({
  root: aqui, configFile: false, logLevel: 'error', publicDir: false,
  build: { write: false, cssCodeSplit: false, assetsInlineLimit: 1e6, rollupOptions: { input: join(aqui, 'boceto.tsx'), external: [/\/letra\/nunito/] } },
})].flat()[0];
const letra = (await readFile(join(aqui, '../../public/letra/nunito.woff2'))).toString('base64');
const css = output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join('').replace(/url\([^)]*nunito[^)]*\)/, `url(data:font/woff2;base64,${letra})`);
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
const pagina = join(salida, 'salud-primera-pantalla.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Salud, la primera pantalla</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);
if (cuales === 'nada') process.exit();

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
const FOTOS = { dia: ['claro', 0], noche: ['oscuro', 0], diaabajo: ['claro', 9999], nocheabajo: ['oscuro', 9999] };
const [W, H] = (process.env.PANTALLA ?? '360x740').split('x').map(Number);
const nav = await chromium.launch();
await Promise.all((cuales ? cuales.split(',') : Object.keys(FOTOS)).map(async (k) => {
  const [tema, y] = FOTOS[k];
  const c = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.ESCALA ?? 2), isMobile: true, hasTouch: true, locale: 'es-CO' });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', m.text()));
  await p.goto(`file://${pagina}#tema=${tema}&quieta`);
  await p.waitForTimeout(400);
  await p.evaluate((a) => document.querySelector('.contenido').scrollTo(0, a), y);
  await p.waitForTimeout(3000);
  await p.screenshot({ path: join(salida, `${k}.png`) });
}));
await nav.close();
console.log('listo:', salida);
