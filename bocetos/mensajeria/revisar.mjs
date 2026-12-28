/* Arma el boceto, saca las fotos y dice qué se sale o quedó pequeño: node bocetos/mensajeria/revisar.mjs [foto…] */
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { armar } from './armar.mjs';

const pagina = await armar();
const salida = dirname(pagina);
const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch();
const abre = (p) => p.locator('.barra-central').tap();
const escribe = (t) => async (p) => {
  await p.locator('.mj-campo textarea').tap();
  await p.locator('.mj-campo textarea').fill(t);
};
const toca = (n, exact = true) => (p) => p.getByRole('button', { name: n, exact }).first().tap();
/** El celular se encoge al abrir el teclado. */
const teclado = async (p) => {
  const { width, height } = p.viewportSize();
  await p.locator('.mj-campo textarea').focus();
  await p.setViewportSize({ width, height: height - 290 });
};
const TODO = 'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado';
const LARGO = 'Hoy fue un día pesado. Me gasté 18.500 en el almuerzo, caminé 25 minutos y se acabó el jabón de la ropa. Me echaron del trabajo. Mañana a las 3 cita con el odontólogo y compré pan';
const FOTOS = {
  abre: { pasos: [abre] },
  escrito: { pasos: [abre, escribe(TODO)] },
  teclado: { pasos: [abre, escribe(TODO), teclado] },
  largo: { pasos: [abre, escribe(LARGO)] },
  'largo-teclado': { pasos: [abre, escribe(LARGO), teclado] },
  suelto: { pasos: [abre, escribe('Me echaron del trabajo y compré pan'), toca('Ánimo')] },
};
const pedidas = process.argv.slice(2);
const lista = Object.entries(FOTOS)
  .flatMap(([k, f]) => [[k, f, 360, 740, 'claro'], [`${k}-noche`, f, 360, 740, 'oscuro'], [`${k}-320`, f, 320, 568, 'claro']])
  .filter(([k]) => !pedidas.length || pedidas.includes(k));
let malas = 0;
const mal = (...x) => (malas++, console.log(...x));
const una = async ([k, { pasos }, width, height, tema]) => {
  const p = await (await nav.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'es-CO', timezoneId: 'America/Bogota', colorScheme: tema === 'oscuro' ? 'dark' : 'light' })).newPage();
  p.setDefaultTimeout(4000);
  p.on('pageerror', (e) => mal('ERROR', k, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/ServiceWorker/.test(m.text()) && mal('CONSOLA', k, m.text()));
  await p.clock.setFixedTime(new Date('2026-12-27T19:30:00-05:00'));
  await p.goto(`file://${pagina}`);
  await p.waitForSelector('.panal-celdas');
  await p.waitForTimeout(400);
  for (const paso of pasos) {
    await paso(p).catch((e) => mal('NO PUDO', k, e.message.split('\n')[0]));
    await p.waitForTimeout(450);
  }
  await p.waitForTimeout(300);
  const malos = await p.evaluate(() => {
    const capa = [...document.querySelectorAll('.hoja')].at(-1) ?? document;
    const nombre = (b) => b.getAttribute('aria-label') ?? b.textContent;
    const [campo, espejo] = [document.querySelector('.mj-campo textarea'), document.querySelector('.mj-espejo')];
    return [
      ...(document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.contenido, .hoja-cuerpo')].some((c) => c.scrollWidth > c.clientWidth + 1) ? ['se sale'] : []),
      ...[...capa.querySelectorAll('button:not(:disabled)')].filter((b) => b.checkVisibility() && (b.offsetWidth < 43.5 || b.offsetHeight < 43.5)).map((b) => `pequeño: ${nombre(b)} ${b.offsetWidth}x${b.offsetHeight}`),
      ...[...capa.querySelectorAll('button')].filter((b) => b.scrollWidth > b.clientWidth + 1 && !b.matches('.mj-moneda')).map((b) => `cortado: ${nombre(b)}`),
      ...(campo && Math.abs(campo.scrollHeight - espejo.scrollHeight) > 1 ? [`el espejo no mide lo mismo: ${campo.scrollHeight} y ${espejo.scrollHeight}`] : []),
      ...(campo && campo.getBoundingClientRect().bottom > innerHeight ? ['el campo queda debajo del teclado'] : []),
    ];
  });
  if (malos.length) mal(k, malos);
  await p.screenshot({ path: join(salida, `${k}.png`) });
  await p.context().close();
};
await Promise.all([1, 2, 3, 4].map(async () => { for (let x = lista.shift(); x; x = lista.shift()) await una(x); }));
await nav.close();
console.log(malas ? `${malas} cosas por mirar` : 'Todo bien');
