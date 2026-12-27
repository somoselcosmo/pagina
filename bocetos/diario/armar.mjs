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
const pagina = join(salida, 'diario-boceto.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Ánimo, el diario</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><div id="hojas"></div><div id="avisos"></div><script type="module">${js}</script></body></html>`);

const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch();
const FOTOS = {
  hoja: ['', 740], todas: ['vista=todas', 740], busca: ['vista=todas&busca=hermano', 740], frase: ['frase', 740], paraguas: ['', 740],
  estrena: ['vacio', 740], todasvacio: ['vista=todas&vacio', 740], viejo: ['dia=2026-11-22', 740], hoy: ['vista=hoy', 740],
};
const TEMA = process.env.TEMA ?? 'claro';
const W = Number(process.env.ANCHO ?? 360);
for (const [k, [pide, h]] of Object.entries(FOTOS)) {
  const p = await (await nav.newContext({ viewport: { width: W, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CO' })).newPage();
  p.on('pageerror', (e) => console.log('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', k, m.text()));
  await p.goto(`file://${pagina}#tema=${TEMA}&${pide}`);
  await p.waitForTimeout(700);
  if (k === 'frase') await p.locator('.d-frases button').nth(1).tap();
  if (k === 'paraguas') {
    await p.getByText('Guardar frase').tap();
    await p.locator('.d-frases button').nth(1).tap();
    await p.getByText('Guardar', { exact: true }).tap();
    await p.waitForTimeout(700);
    await p.locator('.barra-abajo').getByText('Paraguas').tap();
    for (let i = 0; i < 9 && !(await p.locator('blockquote').innerText()).includes('marzo'); i++) await p.getByText('Ver otra').tap();
    console.log('la frase llegó:', (await p.locator('blockquote').innerText()).includes('marzo'));
  }
  await p.waitForTimeout(900);
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.contenido')].some((c) => c.scrollWidth > c.clientWidth))) console.log('SE SALE', k);
  await p.screenshot({ path: join(salida, `${k}-${TEMA}.png`) });
  await p.context().close();
}
const junta = await nav.newPage({ viewport: { width: 5 * (W + 20) + 20, height: 1540 }, deviceScaleFactor: 1.2 });
const f = async (k) => `<img height=740 src="data:image/png;base64,${(await readFile(join(salida, `${k}-${TEMA}.png`))).toString('base64')}">`;
await junta.setContent(`<body style="margin:20px;display:flex;flex-wrap:wrap;gap:20px;background:#8b9599">${(await Promise.all(Object.keys(FOTOS).map(f))).join('')}`);
await junta.screenshot({ path: join(salida, `juntas-${TEMA}.png`) });
await nav.close();
