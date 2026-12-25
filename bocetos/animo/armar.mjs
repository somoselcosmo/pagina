/* Arma el boceto de Ánimo en un solo archivo que se puede tocar, y saca las fotos: node bocetos/animo/armar.mjs [carpeta] */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const aqui = dirname(fileURLToPath(import.meta.url));
const salida = process.argv[2] ?? join(aqui, 'dist');
const soloEsta = process.argv[3];
await mkdir(salida, { recursive: true });

const { output } = [await build({
  root: aqui, configFile: false, logLevel: 'error', publicDir: false,
  build: { write: false, cssCodeSplit: false, rollupOptions: { input: join(aqui, 'boceto.tsx'), external: [/\/letra\//] } },
})].flat()[0];
const letra = (await readFile(join(aqui, '../../public/letra/nunito.woff2'))).toString('base64');
const css = output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join('').replace(/url\([^)]*nunito[^)]*\)/, `url(data:font/woff2;base64,${letra})`);
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
const pagina = join(salida, 'boceto-animo.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Boceto de Ánimo</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);

// ---------- Las fotos ----------

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
const FOTOS = {
  sol: ['vista=hoy&x=.95&y=.94&marcando&que=Familia,Descanso'],
  tormenta: ['vista=hoy&x=.93&y=.05&marcando&que=Trabajo'],
  noche: ['vista=hoy&x=.05&y=.97&marcando&que=Descanso&tema=oscuro'],
  neblina: ['vista=hoy&x=.03&y=.5&marcando'],
  lluvia: ['vista=hoy&x=.05&y=.03&marcando'],
  ventarron: ['vista=hoy&x=.97&y=.5&marcando'],
  nublado: ['vista=hoy&x=.5&y=.5'],
  arrebol: ['vista=hoy&x=.95&y=.94&marcando&tema=oscuro'],
  ruana: ['vista=ruana'],
  mes: ['vista=ruana&mes'],
  paraguas: ['vista=paraguas&x=.1&y=.1'],
  respirar: ['vista=respirar&desde=26&tema=oscuro'],
  inicio: ['vista=inicio&x=.95&y=.94'],
  mapa: ['vista=mapa'],
  cortina: ['vista=inicio&cerrada&x=.95&y=.94'],
};
const HOJAS = { uno: ['sol', 'tormenta', 'noche'], dos: ['ruana', 'paraguas', 'inicio'], otros: ['neblina', 'lluvia', 'ventarron', 'nublado'], mas: ['arrebol', 'mes', 'respirar', 'cortina'] };
const hojas = soloEsta ? { [soloEsta]: HOJAS[soloEsta] ?? soloEsta.split(',') } : HOJAS;
const [W, H, escala] = [360, 740, Number(process.env.ESCALA ?? 1)];
const nav = await chromium.launch();
const foto = async (hash) => {
  const c = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: escala, isMobile: true, hasTouch: true, locale: 'es-CO' });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERROR', hash, e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('CONSOLA', m.text()));
  await p.goto(`file://${pagina}#${hash}`);
  await p.waitForTimeout(1500);
  // El rayo se ve un instante: se para ahí.
  await p.evaluate(() => document.getAnimations().forEach((a) => {
    const t = { 'a-cae-rayo': 3540, 'a-pasa': 1000 }[a.animationName];
    if (t) (a.pause(), (a.currentTime = t));
  }));
  await p.waitForTimeout(60);
  const f = await p.screenshot();
  await c.close();
  return f.toString('base64');
};
/** Las dos hojas para mostrar: de a dos, para que se alcancen a leer en el celular. */
const PARA_VER = {
  'animo-1': [['sol', 'Mueves la cometa y cambia el cielo'], ['tormenta', 'Un mal día'], ['mapa', 'Cada clima, en su sitio'], ['noche', 'De noche']],
  'animo-2': [['ruana', 'Cada día teje una hilera de tu ruana'], ['paraguas', 'El paraguas, para los días de lluvia'], ['inicio cortina', 'En Inicio, con cortina'], ['respirar', 'Un minuto para respirar']],
};
for (const [nombre, cuales] of Object.entries(soloEsta === 'ver' ? PARA_VER : hojas)) {
  const conLetrero = soloEsta === 'ver';
  const cuadros = await Promise.all(cuales.map(async (k) => {
    const [que, dice] = conLetrero ? k : [k];
    const partes = await Promise.all(que.split(' ').map((q) => foto(FOTOS[q][0])));
    const alto = partes.length > 1 ? (H - 16) / 2 : H;
    return `<figure>${partes.map((d) => `<div style="height:${alto}px;background-image:url(data:image/png;base64,${d})"></div>`).join('')}${dice ? `<figcaption>${dice}</figcaption>` : ''}</figure>`;
  }));
  const columnas = conLetrero ? 2 : cuadros.length;
  const p = await nav.newPage({ viewport: { width: columnas * (W + 24) + 24, height: 100 }, deviceScaleFactor: escala });
  await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${letra});font-weight:500 900}body{margin:0;display:grid;grid-template-columns:repeat(${columnas},${W}px);gap:24px;padding:24px;background:#dfe9ec;font:800 19px/1.2 N;color:#0f2c35}figure{margin:0;display:grid;gap:16px;align-content:start}figure div{width:${W}px;border-radius:28px;background-size:${W}px ${H}px;box-shadow:0 0 0 1px #b9cdd3}figcaption{text-align:center;margin-top:-3px}</style>${cuadros.join('')}`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: join(salida, `${nombre}.png`), fullPage: true });
  await p.close();
}
await nav.close();
console.log('listo:', salida);
