/* Arma el boceto de Salud en un solo archivo que se puede tocar, y saca las fotos: node bocetos/salud/armar.mjs [carpeta] [ver | nada | foto,foto…] */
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
const pagina = join(salida, 'boceto-salud.html');
await writeFile(pagina, `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Boceto de Salud</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><style>${css}</style></head><body><div id="raiz"></div><script type="module">${js}</script></body></html>`);
if (cuales === 'nada') process.exit();

// ---------- Las fotos ----------

const { chromium } = createRequire(join(aqui, '../../pruebas/navegador/x.mjs'))('playwright');
const [N, D] = ['tema=oscuro&quieta', 'tema=claro&quieta'];
const baja = (cuanto) => (p) => p.evaluate((y) => document.querySelector('.contenido').scrollTo(0, y), cuanto);
const toca = (cual) => async (p) => { await p.click(cual); await p.waitForTimeout(250); };
const FOTOS = {
  voy: [`vista=voy&${D}`],
  jueves: [`vista=voy&${D}&dia=2026-12-24`],
  voyabajo: [`vista=voy&${D}`, baja(900)],
  mover: [`vista=mover&${D}`],
  moverabajo: [`vista=mover&${D}`, baja(900)],
  cuidar: [`vista=cuidar&${D}`],
  cuidarabajo: [`vista=cuidar&${D}`, baja(500)],
  cuidarfin: [`vista=cuidar&${D}`, baja(2000)],
  anotar: [`vista=voy&${D}&hoja=anotar`],
  dormi: [`vista=voy&${D}&hoja=anotar&en=dormi`],
  duele: [`vista=cuidar&${D}&hoja=anotar&en=duele`, async (p) => { await p.click('.s-toca button', { position: { x: 95, y: 90 } }); await p.waitForTimeout(250); }],
  remedio: [`vista=cuidar&${D}&hoja=remedio&id=l`],
  medico: [`vista=cuidar&${D}&hoja=medico&id=c1`],
  sos: [`vista=cuidar&${D}&hoja=emergencia`],
  meta: [`vista=mover&${D}&hoja=meta`],
  nuevo: [`vista=cuidar&${D}&hoja=remedioNuevo`],
  cita: [`vista=cuidar&${D}&hoja=citaNueva`, (p) => p.fill('#s-cita', 'Odontología el jueves a las 3')],
  inicio: [`vista=inicio&${D}`],
  cumplida: [`vista=inicio&${D}`, async (p) => { await toca('.modulo-salud .boton')(p); await p.click('.s-quehaceres button:nth-child(2)'); for (let i = 0; i < 3; i++) await p.click('[aria-label="Cinco minutos más"]'); await toca('.hoja-pie .boton')(p); await p.waitForSelector('.aviso', { state: 'detached' }); await baja(152)(p); }],
};
for (const [k, [hash, accion]] of Object.entries(FOTOS)) FOTOS[`${k}N`] = [hash.replace(D, N), accion];
/** Las dos hojas para mostrar: de a dos, para que se alcancen a leer en el celular. */
const PARA_VER = {
  'salud-1': [['voy', 'Cómo voy: la semana completa'], ['anotar', 'Estiras el pico y el corazón sube'], ['cuidar', 'El pastillero: ¿ya me la tomé?'], ['duele', 'Pones una curita donde te duele']],
  'salud-2': [['moverN', 'Moverme, de noche'], ['voyN', 'La tira, de noche'], ['medico', 'La hoja para el médico'], ['cumplida', 'Lo que ve Alimentación']],
};
const [W, H] = (process.env.PANTALLA ?? '360x740').split('x').map(Number);
const escala = Number(process.env.ESCALA ?? 1);
const nav = await chromium.launch();
const foto = async ([hash, accion]) => {
  const c = await nav.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: escala, isMobile: true, hasTouch: true, locale: 'es-CO' });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERROR', hash, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('CONSOLA', m.text()));
  await p.goto(`file://${pagina}#${hash}`);
  await p.waitForTimeout(700);
  await accion?.(p);
  await p.waitForTimeout(150);
  const f = await p.screenshot();
  await c.close();
  return f.toString('base64');
};
const hojas = cuales === 'ver' ? PARA_VER : cuales ? { [cuales.replaceAll(',', '-').slice(0, 60)]: cuales.split(',').map((k) => [k]) } : { todas: Object.keys(FOTOS).map((k) => [k]) };
for (const [nombre, lista] of Object.entries(hojas)) {
  const cuadros = await Promise.all(lista.map(async ([que, dice]) => `<figure><img src="data:image/png;base64,${await foto(FOTOS[que])}">${dice ? `<figcaption>${dice}</figcaption>` : ''}</figure>`));
  const columnas = cuales === 'ver' ? 2 : Math.min(5, cuadros.length);
  const p = await nav.newPage({ viewport: { width: columnas * (W + 24) + 24, height: 100 }, deviceScaleFactor: escala });
  await p.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${letra});font-weight:500 900}body{margin:0;display:grid;grid-template-columns:repeat(${columnas},${W}px);gap:24px;padding:24px;background:#f6dcda;font:800 19px/1.2 N;color:#3a131b}figure{margin:0;display:grid;gap:12px;align-content:start}img{display:block;width:${W}px;height:${H}px;border-radius:28px;box-shadow:0 0 0 1px #e3b3b1}figcaption{text-align:center}</style>${cuadros.join('')}`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: join(salida, `${nombre}.png`), fullPage: true });
  await p.close();
}
await nav.close();
console.log('listo:', salida);
