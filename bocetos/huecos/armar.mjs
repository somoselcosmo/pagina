/* Arma el boceto en un solo archivo que se puede tocar, y saca las fotos: node bocetos/huecos/armar.mjs */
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
const pagina = join(salida, 'huecos-boceto.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Hábitos, lo que estoy dejando</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><div id="hojas"></div><div id="avisos"></div><script type="module">${js}</script></body></html>`);

const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch();
/** Cada foto es un celular aparte. Las largas se estiran para ver toda la pantalla de una vez. */
const FOTOS = {
  bien: ['claro', 360, 1000, []], cae: ['claro', 360, 1000, ['cafe']], noche: ['oscuro', 360, 1000, ['cafe', 'celular']],
  corta: ['claro', 360, 740, ['cafe']], angosta: ['oscuro', 320, 1040, ['domicilios']],
};
const NOMBRES = { cafe: 'Café después de las 2', celular: 'Celular en la cama', domicilios: 'Pedir comida por no cocinar' };
await Promise.all(Object.entries(FOTOS).map(async ([k, [tema, w, h, caen]]) => {
  const p = await (await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CO', timezoneId: 'America/Bogota' })).newPage();
  p.on('pageerror', (e) => console.log('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', k, m.text()));
  await p.clock.setFixedTime(new Date(tema === 'oscuro' ? '2026-12-27T20:10:00-05:00' : '2026-12-27T15:10:00-05:00'));
  await p.goto(`file://${pagina}#tema=${tema}`);
  await p.waitForTimeout(700);
  for (const c of caen) {
    await p.getByRole('button', { name: `Hoy caí: ${NOMBRES[c]}` }).tap();
    await p.waitForTimeout(300);
  }
  if (k === 'corta') await p.locator('.contenido').evaluate((c) => c.scrollTo(0, 0));
  await p.waitForTimeout(caen.length && k !== 'corta' ? 7500 : 900);
  const malos = await p.evaluate(() => [
    ...(document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.contenido')].some((c) => c.scrollWidth > c.clientWidth) ? ['SE SALE'] : []),
    ...[...document.querySelectorAll('button')].filter((b) => b.checkVisibility() && (b.offsetWidth < 43.5 || b.offsetHeight < 43.5)).map((b) => `pequeño: ${b.getAttribute('aria-label') ?? b.textContent} ${b.offsetWidth}x${b.offsetHeight}`),
  ]);
  if (malos.length) console.log(k, malos);
  await p.screenshot({ path: join(salida, `${k}.png`) });
  await p.context().close();
}));
await nav.close();
