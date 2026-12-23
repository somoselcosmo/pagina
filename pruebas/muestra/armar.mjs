/*
 * Arma en dist-muestra/ una muestra de la app con datos inventados, para verla en una página
 * privada antes de publicar:
 *   node pruebas/muestra/armar.mjs
 * Es la misma app, con una cinta que dice que es una muestra. No se instala ni abre sin
 * internet, porque esas páginas no lo permiten.
 */
import { execFileSync } from 'node:child_process';
import { cp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../..');
const sitio = join(raiz, 'dist-muestra');

execFileSync('npx', ['vite', 'build', '--base', './', '--outDir', sitio, '--emptyOutDir', '--logLevel', 'warn'], { cwd: raiz, stdio: 'inherit' });

// Lo que solo sirve en la app publicada.
for (const f of await readdir(sitio)) if (/^(sw|workbox-.*)\.js$|^manifest|^_headers$/.test(f)) await rm(join(sitio, f));
await cp(join(aqui, 'muestra.js'), join(sitio, 'muestra.js'));
await cp(join(aqui, 'muestra.css'), join(sitio, 'muestra.css'));
await cp(join(raiz, 'pruebas/ejemplo.mjs'), join(sitio, 'ejemplo.js'));
// Las comidas inventadas se arman con la lista de alimentos de la app.
const { alimentos } = JSON.parse(await readFile(join(raiz, 'src/modulos/alimentacion/alimentos.json'), 'utf8'));
await writeFile(join(sitio, 'alimentos.js'), `export const ALIMENTOS = ${JSON.stringify(alimentos)};\n`);

const pagina = join(sitio, 'index.html');
let html = await readFile(pagina, 'utf8');
const cambiar = (busca, pone) => {
  if (!busca.test(html)) throw new Error(`No está en index.html: ${busca}`);
  html = html.replace(busca, pone);
};
const app = html.match(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/)?.[1];
// La app arranca después de guardar los datos de ejemplo: de eso se encarga muestra.js.
cambiar(/<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/, `<link rel="stylesheet" href="./muestra.css" />\n    <script type="module" src="./muestra.js" data-app="${app}"></script>`);
cambiar(
  /<title>[^<]*<\/title>/,
  `<title>Muestra de la app de módulos</title>
    <meta name="claude:search" content="Muestra de una app para el celular con una tienda de módulos adentro. Trae dos módulos con datos inventados. Finanzas: saldo, gastos e ingresos, presupuestos, metas y deudas en pesos colombianos. Alimentación: diario de comidas con más de 500 alimentos y platos colombianos, meta de calorías, agua, peso y suplementos. Se puede anotar, borrar, deshacer, y agregar o quitar módulos en la Tienda. Fondo claro u oscuro: azul añil, amarillo mango y baldosas de colores en la app, y verdes de aguacate en Alimentación." />`,
);
cambiar(/\s*<link rel="manifest"[^>]*>/, '');
// La página donde se ve la muestra trae sus propias reglas y sus propios programas.
cambiar(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
cambiar(/<body>/, '<body>\n    <p class="cinta">Muestra con datos inventados. No anotes aquí los tuyos.</p>');
await writeFile(pagina, html);
console.log('Lista en dist-muestra/');
