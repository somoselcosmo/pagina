/* Arma el boceto en un solo archivo que se puede tocar, y saca las fotos: node bocetos/diario/armar.mjs */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const aqui = dirname(fileURLToPath(import.meta.url));
const salida = join(aqui, 'dist');
await mkdir(salida, { recursive: true });
const { output } = [await build({
  root: aqui, configFile: false, logLevel: 'error', publicDir: false,
  build: { write: false, cssCodeSplit: false, assetsInlineLimit: 1e6, rollupOptions: { input: join(aqui, 'boceto.tsx'), external: [/\/letra\/nunito/] } },
})].flat()[0];
const letra = (await readFile(join(aqui, '../../public/letra/nunito.woff2'))).toString('base64');
const css = output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join('').replace(/url\([^)]*nunito[^)]*\)/, `url(data:font/woff2;base64,${letra})`);
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
const pagina = join(salida, 'diario-primera-pantalla.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ánimo, el diario</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);

const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch();
for (const [k, pide, w, h] of [['dia', 'tema=claro', 360, 740], ['noche', 'tema=oscuro', 360, 740], ['duro', 'tema=claro&dia=2026-12-23', 360, 740], ['vacio', 'tema=claro&dia=2026-12-25', 320, 658]]) {
  const p = await (await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CO' })).newPage();
  p.on('pageerror', (e) => console.log('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', k, m.text()));
  await p.goto(`file://${pagina}#${pide}`);
  await p.waitForTimeout(1200);
  if (k === 'vacio') await p.getByText('Dame una pregunta').tap();
  await p.waitForTimeout(300);
  console.log(k, 'se sale:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  await p.screenshot({ path: join(salida, `${k}.png`) });
}
// Las cuatro fotos juntas
const junta = await nav.newPage({ viewport: { width: 1540, height: 780 }, deviceScaleFactor: 1.5 });
const f = async (k) => `<img height=740 style="flex:none" src="data:image/png;base64,${(await readFile(join(salida, `${k}.png`))).toString('base64')}">`;
await junta.setContent(`<body style="margin:20px;display:flex;gap:20px;background:#8b9599">${(await Promise.all(['dia', 'noche', 'duro', 'vacio'].map(f))).join('')}`);
await junta.screenshot({ path: join(salida, 'juntas.png') });
await nav.close();
