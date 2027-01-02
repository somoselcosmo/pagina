import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import paquete from './package.json' with { type: 'json' };
import avocado from './src/modulos/alimentacion/copiado.json' with { type: 'json' };
import { ATAJOS } from './src/modulos/atajos.ts';
import { CAMPO, RECIBE } from './src/base/recibido.ts';
import { NOMBRE, NOMBRE_CORTO } from './src/nombre.ts';

/** Pone el nombre de la app en index.html, para que viva en un solo sitio (src/nombre.ts). */
const ponerNombre: Plugin = {
  name: 'poner-nombre',
  transformIndexHtml: (html) => html.replaceAll('%NOMBRE%', NOMBRE).replaceAll('%NOMBRE_CORTO%', NOMBRE_CORTO),
};

/** El ícono del iPhone va escrito dentro de la página (index.html). */
const ponerIcono: Plugin = {
  name: 'poner-icono',
  transformIndexHtml: {
    order: 'pre', // antes de que Vite mire las direcciones de la página
    handler: (html) => html.replace('%ICONO_IPHONE%', `data:image/png;base64,${readFileSync(new URL('./public/iconos/iphone-180.png', import.meta.url), 'base64')}`),
  },
};

/** El proyecto donde se guardan las copias de quien entra con cuenta. Las pruebas ponen uno de mentiras. */
const cuenta: { url: string; clave: string } = process.env.CUENTA_URL
  ? { url: process.env.CUENTA_URL, clave: 'sb_publishable_prueba' }
  : JSON.parse(readFileSync(new URL('./src/cuenta/proyecto.json', import.meta.url), 'utf8'));
// Con una clave secreta, cualquiera podría leer y borrar lo de todos: así no se arma la app.
if (cuenta.clave && !cuenta.clave.startsWith('sb_publishable_')) throw new Error('En src/cuenta/proyecto.json va la clave publicable, la que empieza por sb_publishable_');
if (cuenta.url && !/^https:\/\/[\w-]+\.supabase\.co$/.test(cuenta.url)) throw new Error('En src/cuenta/proyecto.json la dirección es como https://abcd.supabase.co, sin nada detrás');
/** La app solo habla con su propia dirección y, si hay cuenta, con ese proyecto. */
const conCuenta = (regla: string) => (cuenta.url ? regla.replace("connect-src 'self'", `connect-src 'self' ${cuenta.url}`) : regla);

/** GitHub Pages no lee public/_headers: la regla más importante va también dentro de la página. */
const ponerReglas: Plugin = {
  name: 'poner-reglas',
  apply: 'build',
  transformIndexHtml() {
    const regla = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy: (.+)/)![1];
    // Escrita en la página, «frame-ancestors» no vale.
    const content = conCuenta(regla.replace(/; frame-ancestors [^;]+/, ''));
    return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content }, injectTo: 'head-prepend' }];
  },
  writeBundle({ dir }) {
    const archivo = join(dir!, '_headers');
    writeFileSync(archivo, conCuenta(readFileSync(archivo, 'utf8')));
  },
};

/** El módulo al que pertenece un archivo de src/. Los que no tienen ficha, como los dibujos, son de todos. */
const duenoDe = (archivo: string) => {
  const [carpeta, id] = archivo.match(/^.+\/src\/modulos\/([\w-]+)\//) ?? [];
  return carpeta && existsSync(`${carpeta}ficha.tsx`) ? id : undefined;
};
/** Un módulo no puede usar el código de otro: así, un error en uno no llega a los datos de los demás. */
const cadaUnoEnLoSuyo: Plugin = {
  name: 'cada-uno-en-lo-suyo',
  apply: 'build',
  buildEnd() {
    for (const archivo of this.getModuleIds()) {
      const [id, info] = [duenoDe(archivo), this.getModuleInfo(archivo)];
      if (!id || !info) continue;
      const ajeno = [...info.importedIds, ...info.dynamicallyImportedIds].find((x) => duenoDe(x) && duenoDe(x) !== id);
      if (ajeno) throw new Error(`El módulo «${id}» usa el código de «${duenoDe(ajeno)}»: ${archivo} trae ${ajeno}. Lo que se cuentan los módulos va por src/modulos/cartelera.ts, y lo que se piden, por encargos.ts`);
    }
  },
};

const huellaDe = (archivo: string) => createHash('sha256').update(readFileSync(archivo)).digest('hex');
/** La carpeta donde queda la app armada. */
let salida = 'dist';
const moduloDe = (archivo: string) => archivo.match(/^modulos\/([\w-]+)\//)?.[1];
type Listado = { url: string; huella: string }[];
/** Le pone a cada archivo el nombre de su paquete, con una marca del contenido: si algo cambia, es otro. */
const enPaquete = (que: string, lista: Listado) => {
  const paquete = `${que}-${createHash('sha256').update(JSON.stringify(lista)).digest('hex').slice(0, 12)}`;
  return lista.map((a) => ({ ...a, paquete }));
};

/** Pone dentro de la página la lista de archivos de cada módulo, con la huella de cada uno y su paquete. */
const anotarPaquetes: Plugin = {
  name: 'anotar-paquetes',
  apply: 'build',
  configResolved: (c) => void (salida = c.build.outDir),
  writeBundle({ dir }, archivos) {
    const listas: Record<string, Listado> = {};
    for (const [url, a] of Object.entries(archivos)) {
      const id = moduloDe(url);
      if (!id) continue;
      (listas[id] ??= []).push({ url, huella: huellaDe(join(dir!, url)) });
      const ajeno = a.type === 'chunk' && [...a.imports, ...a.dynamicImports].find((x) => moduloDe(x) && moduloDe(x) !== id);
      if (ajeno) throw new Error(`El módulo «${id}» usa algo de otro módulo: ${ajeno}`);
    }
    const lista = Object.fromEntries(Object.entries(listas).map(([id, l]) => [id, enPaquete(id, l)]));
    const pagina = join(dir!, 'index.html');
    const html = readFileSync(pagina, 'utf8').replace('<body>', `<body>\n    <script type="application/json" id="paquetes">${JSON.stringify(lista)}</script>`);
    // Con la marca se reconoce la página de esta versión aunque el servidor le agregue algo suyo.
    writeFileSync(pagina, html.replace('<html ', `<html data-version="${createHash('sha256').update(html).digest('hex').slice(0, 16)}" `));
  },
};
/** La lista que recibe src/sw.ts: todo lo que se guarda en el celular, con su huella y su paquete. */
const conHuella = (urls: string[]) => {
  const pagina = readFileSync(join(salida, 'index.html'), 'utf8');
  const deModulos = Object.values(JSON.parse(pagina.match(/id="paquetes">(.+?)<\/script>/)![1]) as Record<string, ReturnType<typeof enPaquete>>).flat();
  const falta = deModulos.find((a) => !urls.includes(a.url));
  if (falta) throw new Error(`Sin internet haría falta ${falta.url}: no está en la lista de lo que se guarda`);
  const base = urls.filter((url) => !moduloDe(url)).map((url) => ({ url, huella: huellaDe(join(salida, url)) }));
  const marca = pagina.match(/data-version="\w+"/)![0];
  return [...enPaquete('base', base), ...deModulos].map((a) => ({ ...a, revision: null, size: 0, ...(a.url === 'index.html' && { marca }) }));
};

export default defineConfig({
  // Los mismos archivos sirven en la raíz de una dirección (Cloudflare) o en una carpeta (GitHub Pages).
  base: './',
  define: { __CUENTA__: JSON.stringify(cuenta), __VERSION_APP__: JSON.stringify(paquete.version), __VERSION__: JSON.stringify(avocado.version) },
  test: { include: ['pruebas/*.test.{ts,mjs}', 'src/modulos/alimentacion/avocado/**/*.test.ts'], css: true },
  build: {
    // Cada módulo queda en su carpeta. Lo que usan varios es de la base.
    rolldownOptions: {
      output: {
        chunkFileNames: ({ name }) => (name.startsWith('paquete-') ? `modulos/${name.slice(8)}/[hash].js` : 'assets/[name]-[hash].js'),
        assetFileNames: ({ names: [nombre = ''], originalFileNames: [de = ''] }) => {
          if (nombre.startsWith('paquete-')) return `modulos/${nombre.slice(8).replace(/\..*/, '')}/[hash][extname]`;
          // La letra y las imágenes de un módulo van en su carpeta.
          const suyo = de.match(/^src\/modulos\/([\w-]+)\//)?.[1];
          return suyo ? `modulos/${suyo}/[name]-[hash][extname]` : 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
  plugins: [
    react(),
    ponerNombre,
    ponerIcono,
    ponerReglas,
    cadaUnoEnLoSuyo,
    anotarPaquetes,
    VitePWA({
      injectRegister: null, // de eso se encarga src/base/version.ts
      includeManifestIcons: false,
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        // Lo que se guarda en el celular para funcionar sin internet: la base, y de los módulos agregados, todo.
        // La página de rescate no: siempre se baja la más nueva, y si falla no detiene a la app.
        globIgnores: ['rescate.*'],
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'modulos/**/*'],
        maximumFileSizeToCacheInBytes: 50 * 1024 * 1024,
        manifestTransforms: [(lista) => ({ manifest: conHuella([...lista.map((a) => a.url), 'manifest.webmanifest']), warnings: [] })],
      },
      manifest: {
        name: NOMBRE,
        short_name: NOMBRE_CORTO,
        description: 'Una app con módulos: agrega solo los que uses.',
        lang: 'es-CO',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        // Sin color a propósito: aquí solo cabe uno, y Chrome y Brave pintan con él la barra de abajo del celular
        // también en modo oscuro. Sin él, esa barra sigue al celular. La de arriba la pone src/base/tema.ts.
        theme_color: undefined,
        background_color: '#EEF2FB',
        icons: [
          { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-recortable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Para traer una copia desde Archivos o Drive, con «Compartir» (src/base/recibido.ts).
        share_target: {
          action: `./${RECIBE}`,
          method: 'POST',
          enctype: 'multipart/form-data',
          params: { files: [{ name: CAMPO, accept: ['application/json', '.json', 'text/plain', '.txt'] }] },
        },
        shortcuts: ATAJOS.map((a) => ({ name: a.nombre, url: `./?abrir=${a.abrir}`, icons: [{ src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png' }] })),
      },
    }),
  ],
});
