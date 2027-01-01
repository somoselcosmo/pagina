/* Arma el boceto en `dist`, listo para abrirlo: node bocetos/salud-cuatro/armar.mjs [otra carpeta] */
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'vite';

const aqui = import.meta.dirname;
const sale = process.argv[2] ?? `${aqui}/dist`;
/** Lo que en el boceto no hay: otros módulos, versiones nuevas, y el «atrás» de una app instalada. */
const NADA = /\/(cartelera|encargos|atras|AvisoVersion)$/;
/** En el resto de Salud, las noches también cambian: barras en vez del cuerpo tapado. */
const nada = {
  name: 'nada', enforce: 'pre',
  resolveId: (que) => (NADA.test(que) ? `${aqui}/nada.ts` : /\/DosCobijas$/.test(que) ? `${aqui}/DosBarras.tsx` : undefined),
  transform: (c, id) => (id.endsWith('/UnaNoche.tsx') ? c.replace(/<Acostado alto=[\s\S]*?<\/Acostado>/, '<rect className="no-franja" x={x(n.dormi)} y={PISO - 34} width={x(n.desperto) - x(n.dormi)} height={34} rx={8} />') : undefined),
};
const { output } = [
  await build({
    root: aqui, base: './', configFile: false, logLevel: 'error', publicDir: false,
    plugins: [nada],
    build: { write: false, cssCodeSplit: false, assetsInlineLimit: 0, rollupOptions: { input: `${aqui}/boceto.tsx`, external: [/\/letra\/nunito/], output: { format: 'iife', entryFileNames: 'boceto.js', assetFileNames: '[name][extname]' } } },
  }),
].flat()[0];
await rm(sale, { recursive: true, force: true });
await mkdir(sale, { recursive: true });
for (const x of output) await writeFile(`${sale}/${x.fileName}`, x.type === 'chunk' ? x.code : typeof x.source === 'string' ? x.source.replaceAll('/letra/nunito.woff2', 'nunito.woff2') : x.source);
await cp(`${aqui}/../../public/letra/nunito.woff2`, `${sale}/nunito.woff2`);
const css = output.find((x) => x.fileName.endsWith('.css')).fileName;
await writeFile(`${sale}/index.html`, `<!DOCTYPE html>
<html lang="es" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<title>Boceto de Salud</title>
<meta name="claude:search" content="Boceto para celular de un módulo de salud con cuatro partes: cómo voy, registros, sueño e información, con datos inventados. Se escribe a mano el ejercicio que se hizo y las medidas del cuerpo, y se leen artículos cortos tipo enciclopedia, con índice, enlaces y fuentes. Diario de ejercicio, enciclopedia de salud.">
<link rel="stylesheet" href="${css}">
</head>
<body>
<div id="raiz"></div>
<div id="hojas"></div>
<div id="avisos"></div>
<script src="boceto.js"></script>
</body>
</html>
`);
console.log(`Listo: ${sale} (${output.map((x) => x.fileName).join(', ')})`);
