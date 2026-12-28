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
/** Cada foto es un celular aparte. Las altas se estiran para ver la pantalla completa. */
const CAFE = 'Café después de las 2';
const toca = (n, exact = true) => (p) => p.getByRole('button', { name: n, exact }).first().tap();
const texto = (n) => (p) => p.getByText(n, { exact: true }).first().tap();
const nuevo = (p) => p.locator('.barra-abajo').getByText('Nuevo').tap();
const escribe = (t) => (p) => p.locator('.h-escribir input').fill(t);
const jardin = (p) => p.locator('.barra-abajo').getByText('Jardín').tap();
const FOTOS = {
  estrena: { alto: 1010, pide: 'sin', pasos: [] },
  nuevo: { pasos: [nuevo, texto('Para dejar')] },
  escrito: { pasos: [nuevo, texto('Para dejar'), escribe('dejar de trasnochar'), toca('Leer 20 minutos')] },
  pasalo: { pasos: [nuevo, escribe('no comer dulces')] },
  ver: { alto: 1010, pasos: [toca(`Ver ${CAFE}`)] },
  sellada: { alto: 1010, pasos: [toca('Ver Pedir comida por no cocinar')] },
  cambiar: { pasos: [toca('Ver Celular en la cama'), toca('Cambiar')] },
  jardin: { alto: 1010, pasos: [jardin] },
  mes: { alto: 1010, pasos: [jardin, toca('Noviembre', false)] },
};
/** La lista llena, un nombre larguísimo y con el teclado abierto: solo para revisar. */
const RAROS = {
  iconos: { alto: 900, pide: 'iconos', pasos: [] },
  lleno: { pasos: [nuevo, texto('Para dejar'), escribe('Trasnochar'), toca('Empezar a dejarlo'), (p) => p.waitForTimeout(500), nuevo, texto('Para dejar')] },
  teclado: { alto: 380, pasos: [nuevo, texto('Para dejar'), escribe('Celular en la cama')] },
  largo: { pasos: [toca(`Ver ${CAFE}`), toca('Cambiar'), (p) => p.getByLabel('Lo que estás dejando').fill('Supercalifragilisticoespialidoso y otras palabras larguísimas'), toca('Guardar'), (p) => p.waitForTimeout(500), toca('Cerrar')] },
};
const combinaciones = [
  ...Object.entries(FOTOS).flatMap(([k, f]) => [[`${k}`, f, 360, 'claro'], [`${k}-noche`, f, 360, 'oscuro'], [`${k}-320`, f, 320, 'claro']]),
  ...Object.entries(RAROS).map(([k, f]) => [`raro-${k}`, f, 320, 'claro']),
];
let malas = 0;
const mal = (...x) => (malas++, console.log(...x));
const una = async ([k, { alto = 740, pide = '', pasos }, w, tema]) => {
  const p = await (await nav.newContext({ viewport: { width: w, height: alto }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CO', timezoneId: 'America/Bogota' })).newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', (e) => mal('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && mal('CONSOLA', k, m.text()));
  await p.clock.setFixedTime(new Date(tema === 'oscuro' ? '2026-12-27T20:10:00-05:00' : '2026-12-27T15:10:00-05:00'));
  await p.goto(`file://${pagina}#tema=${tema}&${pide}`);
  await p.waitForTimeout(500);
  for (const paso of pasos) {
    await paso(p).catch((e) => mal('NO PUDO', k, e.message.split('\n')[0]));
    await p.waitForTimeout(420);
  }
  await p.waitForTimeout(500);
  const malos = await p.evaluate(() => {
    const capa = [...document.querySelectorAll('.hoja')].at(-1) ?? document;
    const nombre = (b) => b.getAttribute('aria-label') ?? b.textContent;
    return [
      ...(document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.contenido, .hoja-cuerpo')].some((c) => c.scrollWidth > c.clientWidth + 1) ? ['se sale'] : []),
      ...[...capa.querySelectorAll('button:not(:disabled)')].filter((b) => b.checkVisibility() && (b.offsetWidth < 43.5 || b.offsetHeight < 43.5)).map((b) => `pequeño: ${nombre(b)} ${b.offsetWidth}x${b.offsetHeight}`),
      ...[...capa.querySelectorAll('button')].filter((b) => b.scrollWidth > b.clientWidth + 1 && !b.matches('.h-flores *')).map((b) => `cortado: ${nombre(b)}`),
    ];
  });
  if (malos.length) mal(k, malos);
  await p.screenshot({ path: join(salida, `${k}.png`) });
  await p.context().close();
};
await Promise.all([1, 2, 3, 4].map(async () => { for (let x = combinaciones.shift(); x; x = combinaciones.shift()) await una(x); }));
await nav.close();
console.log(malas ? `${malas} cosas por mirar` : 'Todo bien');
