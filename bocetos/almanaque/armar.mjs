/* Arma el boceto de El almanaque en un solo archivo que se puede tocar, y saca las fotos: node bocetos/almanaque/armar.mjs [carpeta] [ver | foto,foto…] */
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
  build: { write: false, cssCodeSplit: false, assetsInlineLimit: 1e6, rollupOptions: { input: join(aqui, 'boceto.tsx'), external: [/\/letra\//] } },
})].flat()[0];
const letra = (await readFile(join(aqui, '../../public/letra/nunito.woff2'))).toString('base64');
const css = output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join('').replace(/url\([^)]*nunito[^)]*\)/, `url(data:font/woff2;base64,${letra})`);
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
const pagina = join(salida, 'boceto-el-almanaque.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Boceto de El almanaque</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);
if (cuales === 'nada') process.exit();

// ---------- Las fotos ----------

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
const N = 'tema=oscuro&quieta';
const FOTOS = {
  hoja: [`vista=hoja&${N}`],
  rasga: [`vista=hoja&${N}&posa=rasga`],
  vuela: [`vista=hoja&${N}&posa=vuela`],
  semana: [`vista=semana&${N}&con`],
  anotar: [`vista=hoja&${N}&anota=Odontólogo el jueves a las 3`],
  mes: [`vista=mes&${N}&con`],
  jueves: [`vista=hoja&${N}&con&dia=2026-12-31`],
  ayer: [`vista=hoja&${N}&dia=2026-12-24`],
  enero: [`vista=hoja&${N}&dia=2027-01-16`],
  inicio: [`vista=inicio&${N}`],
  dia: ['vista=hoja&tema=claro&quieta'],
  semanadia: ['vista=semana&tema=claro&quieta&con'],
  mesdia: ['vista=mes&tema=claro&quieta&con'],
  anotardia: ['vista=hoja&tema=claro&quieta&anota=Cumpleaños de Laura el 16 de enero'],
  iniciodia: ['vista=inicio&tema=claro&pesado'],
};
/** Las dos hojas para mostrar: de a dos, para que se alcancen a leer en el celular. */
const PARA_VER = {
  'el-almanaque-1': [['hoja', 'La hoja de hoy se llena sola'], ['vuela', 'La jalas y se la lleva el viento'], ['anotar', 'Anotas como hablas'], ['semana', 'La semana, en el tendedero']],
  'el-almanaque-2': [['mes', 'El mes, con sus puentes'], ['ayer', 'Por detrás queda lo que pasó'], ['dia', 'De día'], ['inicio enero', 'En Inicio, y una hoja de enero']],
};
const [W, H] = (process.env.PANTALLA ?? '360x740').split('x').map(Number);
const escala = Number(process.env.ESCALA ?? 1);
const nav = await chromium.launch();
const foto = async ([hash, accion]) => {
  const c = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: escala, isMobile: true, hasTouch: true, locale: 'es-CO' });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERROR', hash, e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('CONSOLA', m.text()));
  await p.goto(`file://${pagina}#${hash}`);
  await p.waitForTimeout(1000);
  await accion?.(p);
  const f = await p.screenshot();
  await c.close();
  return f.toString('base64');
};
const hojas = cuales === 'ver' ? PARA_VER : cuales ? { [cuales.replaceAll(',', '-')]: cuales.split(',').map((k) => [k]) } : { todas: Object.keys(FOTOS).map((k) => [k]) };
for (const [nombre, lista] of Object.entries(hojas)) {
  const cuadros = await Promise.all(lista.map(async ([que, dice]) => {
    const partes = await Promise.all(que.split(' ').map((q) => foto(FOTOS[q])));
    const alto = partes.length > 1 ? (H - 16) / 2 : H;
    return `<figure>${partes.map((d) => `<div style="height:${alto}px;background-image:url(data:image/png;base64,${d})"></div>`).join('')}${dice ? `<figcaption>${dice}</figcaption>` : ''}</figure>`;
  }));
  const columnas = cuales === 'ver' ? 2 : Math.min(5, cuadros.length);
  const p = await nav.newPage({ viewport: { width: columnas * (W + 24) + 24, height: 100 }, deviceScaleFactor: escala });
  await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${letra});font-weight:500 900}body{margin:0;display:grid;grid-template-columns:repeat(${columnas},${W}px);gap:24px;padding:24px;background:#e6def6;font:800 19px/1.2 N;color:#241a40}figure{margin:0;display:grid;gap:16px;align-content:start}figure div{width:${W}px;border-radius:28px;background-size:${W}px ${H}px;box-shadow:0 0 0 1px #c3b4e4}figcaption{text-align:center;margin-top:-3px}</style>${cuadros.join('')}`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: join(salida, `${nombre}.png`), fullPage: true });
  await p.close();
}
await nav.close();
console.log('listo:', salida);
