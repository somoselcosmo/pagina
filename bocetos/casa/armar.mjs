/* Arma el boceto de La casa en un solo archivo que se puede tocar, y saca las fotos: node bocetos/casa/armar.mjs [carpeta] [ver | foto,foto…] */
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
  build: { write: false, cssCodeSplit: false, rollupOptions: { input: join(aqui, 'boceto.tsx'), external: [/\/letra\//] } },
})].flat()[0];
const letra = (await readFile(join(aqui, '../../public/letra/nunito.woff2'))).toString('base64');
const css = output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join('').replace(/url\([^)]*nunito[^)]*\)/, `url(data:font/woff2;base64,${letra})`);
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
const pagina = join(salida, 'boceto-la-casa.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Boceto de La casa</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);
if (cuales === 'nada') process.exit();

// ---------- Las fotos ----------

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
/** A medio limpiar: el trapo va por la mitad. */
const frotar = async (p) => {
  const c = await p.locator('.t-cuadro').boundingBox();
  const a = (x, y) => p.mouse.move(c.x + c.width * x, c.y + c.height * y, { steps: 6 });
  await a(0.16, 0.2);
  await p.mouse.down();
  for (const [x, y] of [[0.44, 0.14], [0.14, 0.42], [0.5, 0.36], [0.16, 0.66], [0.52, 0.6]]) await a(x, y);
};
const N = 'tema=oscuro&quieta';
const FOTOS = {
  casa: [`vista=casa&${N}`],
  dia: ['vista=casa&tema=claro&quieta'],
  frota: [`vista=casa&${N}&cosa=tanque`, frotar],
  polvo: [`vista=casa&${N}&cosa=tanque`],
  hecha: [`vista=casa&${N}&cosa=tanque&hecha`],
  frotadia: ['vista=casa&tema=claro&quieta&cosa=nevera', frotar],
  hechadia: ['vista=casa&tema=claro&quieta&cosa=nevera&hecha'],
  nevera: [`vista=nevera&${N}`],
  neveradia: ['vista=nevera&tema=claro'],
  iman: [`vista=nevera&${N}&iman=a`],
  inicio: [`vista=inicio&${N}`],
  iniciobien: [`vista=inicio&${N}&aldia`],
  iniciodia: ['vista=inicio&tema=claro'],
  empezar: [`vista=empezar&${N}&con=nevera,estufa,gato,colchon,tanque&escoge=lavadora`],
  empezardia: ['vista=empezar&tema=claro&con=nevera,estufa,gato,colchon,tanque&escoge=lavadora'],
};
/** Las dos hojas para mostrar: de a dos, para que se alcancen a leer en el celular. */
const PARA_VER = {
  'la-casa-1': [['casa', 'Cada cosa, en su cuarto'], ['frota', 'Al hacerlo, le pasas el trapo'], ['hecha', 'Queda brillando, con su precio'], ['nevera', 'Teléfonos y garantías']],
  'la-casa-2': [['empezardia', 'Al empezar, pintas lo que tienes'], ['dia', 'De día'], ['iman', 'Quién vino y cuánto cobró'], ['inicio iniciobien', 'En Inicio: empolvada y al día']],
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
  await p.waitForTimeout(hash.includes('hecha') ? 2900 : 900);
  await accion?.(p);
  if (hash.includes('inicio')) await p.waitForTimeout(900);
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
  await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${letra});font-weight:500 900}body{margin:0;display:grid;grid-template-columns:repeat(${columnas},${W}px);gap:24px;padding:24px;background:#ece2c8;font:800 19px/1.2 N;color:#2f240c}figure{margin:0;display:grid;gap:16px;align-content:start}figure div{width:${W}px;border-radius:28px;background-size:${W}px ${H}px;box-shadow:0 0 0 1px #cdbb8c}figcaption{text-align:center;margin-top:-3px}</style>${cuadros.join('')}`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: join(salida, `${nombre}.png`), fullPage: true });
  await p.close();
}
await nav.close();
console.log('listo:', salida);
