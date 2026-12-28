/*
 * Arma el boceto en un solo archivo que se puede tocar: node bocetos/mensajeria/armar.mjs
 * Es la app de verdad, con los datos en la memoria (almacen.ts) y otra hoja de Anotar (HojaAnotar.tsx). src/ no cambia.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../..');
const lee = async (x) => JSON.parse(await readFile(join(raiz, x), 'utf8'));
const CAMBIA = { 'src/base/almacen.ts': 'almacen.ts', 'src/pantallas/inicio/HojaAnotar.tsx': 'HojaAnotar.tsx' };

/** Donde la app pide uno de esos archivos, recibe el del boceto. */
const enVezDe = {
  name: 'en-vez-de',
  enforce: 'pre',
  async resolveId(que, desde, x) {
    if (!desde || desde.startsWith(aqui)) return null;
    const r = await this.resolve(que, desde, { ...x, skipSelf: true });
    const suyo = r && CAMBIA[r.id.slice(raiz.length + 1)];
    return suyo ? join(aqui, suyo) : r;
  },
};

export async function armar() {
  const { output } = [
    await build({
      root: raiz,
      configFile: false,
      logLevel: 'error',
      publicDir: false,
      plugins: [enVezDe, react()],
      define: { __VERSION_APP__: JSON.stringify((await lee('package.json')).version), __VERSION__: JSON.stringify((await lee('src/modulos/alimentacion/copiado.json')).version) },
      build: { write: false, cssCodeSplit: false, assetsInlineLimit: 1e8, rollupOptions: { input: join(raiz, 'src/main.tsx'), external: [/^\/letra\//], output: { codeSplitting: false } } },
    }),
  ].flat()[0];
  const letras = {};
  for (const l of ['nunito', 'caprasimo', 'patrick-hand']) letras[l] = `data:font/woff2;base64,${(await readFile(join(raiz, `public/letra/${l}.woff2`))).toString('base64')}`;
  const conLetras = (t) => t.replace(/(?:\.\.\/|\.\/|\/)*letra\/([\w-]+)\.woff2/g, (todo, l) => letras[l] ?? todo);
  const css = conLetras(output.filter((x) => x.fileName.endsWith('.css')).map((x) => x.source).join(''));
  const js = conLetras(output.filter((x) => x.type === 'chunk').map((x) => x.code).join('\n')).replaceAll('</script', '<\\/script').replaceAll('<!--', '<\\!--');
  const tema = await readFile(join(raiz, 'public/arranque.js'), 'utf8');
  const pagina = join(aqui, 'dist/la-mensajeria.html');
  await mkdir(dirname(pagina), { recursive: true });
  await writeFile(
    pagina,
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>La mensajería (boceto)</title><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"><meta name="theme-color" content="#EEF2FB"><meta name="color-scheme" content="light dark"><meta name="format-detection" content="telephone=no"><script>${tema.replaceAll('</script', '<\\/script')}</script><style>${css}</style></head><body><div id="raiz"><p class="abriendo">Abriendo…</p></div><div id="hojas"></div><div id="avisos"></div><script type="module">${js}</script></body></html>`,
  );
  return pagina;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(await armar());
