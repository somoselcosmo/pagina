/* Arma el boceto en un solo archivo, listo para abrirlo: node bocetos/instrucciones/armar.mjs [otra carpeta] */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';

const aqui = import.meta.dirname;
const sale = process.argv[2] ?? `${aqui}/dist`;
const { output } = [
  await build({
    root: aqui, base: './', configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, cssCodeSplit: false, assetsInlineLimit: 0, rollupOptions: { input: `${aqui}/boceto.tsx`, external: [/\/letra\/nunito/], output: { format: 'iife', entryFileNames: 'boceto.js', assetFileNames: '[name][extname]' } } },
  }),
].flat()[0];
const letra = (datos) => `data:font/woff2;base64,${Buffer.from(datos).toString('base64')}`;
const js = output.find((x) => x.type === 'chunk').code.replaceAll('</script', '<\\/script');
let css = output.find((x) => x.fileName.endsWith('.css')).source;
for (const x of output.filter((x) => x.fileName.endsWith('.woff2'))) css = css.replace(new RegExp(`url\\([^)]*${x.fileName}[^)]*\\)`, 'g'), () => `url(${letra(x.source)})`);
const nunito = letra(await readFile(`${aqui}/../../public/letra/nunito.woff2`));
css = css.replace(/url\([^)]*nunito\.woff2[^)]*\)/g, () => `url(${nunito})`);
await mkdir(sale, { recursive: true });
await writeFile(`${sale}/instrucciones-de-salud.html`, `<!DOCTYPE html>
<html lang="es" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>Boceto de las instrucciones de Salud</title>
<style>${css}</style>
</head>
<body>
<div id="raiz"></div>
<div id="hojas"></div>
<div id="avisos"></div>
<script>${js}</script>
</body>
</html>
`);
console.log(`Listo: ${sale}/instrucciones-de-salud.html`);
