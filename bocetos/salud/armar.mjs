/* Arma el boceto de Salud en un solo archivo que se puede tocar, y saca las fotos: node bocetos/salud/armar.mjs [carpeta] [nada | foto,foto…] */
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
const pagina = join(salida, 'salud-boceto.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Boceto de Salud</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);
if (cuales === 'nada') process.exit();

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
/** Lo que va después del # en cada foto, y hasta dónde se baja. */
const FOTOS = {
  inicio: ['vista=inicio'], voy: ['vista=voy'], voyabajo: ['vista=voy', 9999], mover: ['vista=mover'], movermitad: ['vista=mover', 480], moverabajo: ['vista=mover', 9999],
  marcha: ['vista=mover&marcha&que=correr'], anotar: ['vista=mover&hoja=anotar'], cambiar: ['vista=mover&hoja=anotar&id=12-24-bailar'], meta: ['vista=mover&hoja=meta'],
  medir: ['vista=medir'], medirabajo: ['vista=medir', 9999], antes: ['vista=medir&medicion'], pulso: ['vista=medir&medicion=pulso'], silla: ['vista=medir&medicion=silla'], plancha: ['vista=medir&medicion=plancha'], cintura: ['vista=medir&medicion=cintura'],
  medida: ['vista=voy&hoja=medida&id=plancha'], medidapulso: ['vista=voy&hoja=medida&id=pulso'], medico: ['vista=medico'], medicoabajo: ['vista=medico', 9999], papel: ['vista=medico&hoja=hojaMedico'], cita: ['vista=medico&hoja=cita'], remedio: ['vista=medico&hoja=remedio'], emergencia: ['vista=medico&hoja=emergencia'],
  vacioinicio: ['vista=inicio&vacio'], vaciovoy: ['vista=voy&vacio'], vaciomover: ['vista=mover&vacio'], vaciomedir: ['vista=medir&vacio'], vaciomedico: ['vista=medico&vacio'],
};
const TEMA = process.env.TEMA ?? 'claro';
const [W, H] = (process.env.PANTALLA ?? '360x740').split('x').map(Number);
const nav = await chromium.launch();
const todas = (cuales ? cuales.split(',') : Object.keys(FOTOS));
const cola = [...todas];
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let k = cola.shift(); k; k = cola.shift()) {
    const [pide, y = 0] = FOTOS[k];
    const c = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.ESCALA ?? 2), isMobile: true, hasTouch: true, locale: 'es-CO' });
    const p = await c.newPage();
    p.on('pageerror', (e) => console.log('ERROR', k, e.message));
    p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', k, m.text()));
    await p.goto(`file://${pagina}#tema=${TEMA}&quieta&${pide}`);
    await p.waitForTimeout(500);
    await p.evaluate((a) => document.querySelector('.contenido').scrollTo(0, a), y);
    await p.waitForTimeout(1700);
    await p.screenshot({ path: join(salida, `${k}-${TEMA}.png`) });
    await c.close();
  }
}));
await nav.close();
console.log('listo:', salida);
