import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import paquete from './package.json' with { type: 'json' };
import { NOMBRE, NOMBRE_CORTO } from './src/nombre.ts';

/** Pone el nombre de la app en index.html, para que viva en un solo sitio (src/nombre.ts). */
const ponerNombre: Plugin = {
  name: 'poner-nombre',
  transformIndexHtml: (html) => html.replaceAll('%NOMBRE%', NOMBRE).replaceAll('%NOMBRE_CORTO%', NOMBRE_CORTO),
};

/** GitHub Pages no lee public/_headers: la regla más importante va también dentro de la página. */
const ponerReglas: Plugin = {
  name: 'poner-reglas',
  apply: 'build',
  transformIndexHtml() {
    const regla = readFileSync(new URL('./public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy: (.+)/)![1];
    // Escrita en la página, «frame-ancestors» no vale.
    const content = regla.replace(/; frame-ancestors [^;]+/, '');
    return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content }, injectTo: 'head-prepend' }];
  },
};

export default defineConfig({
  // Los mismos archivos sirven en la raíz de una dirección (Cloudflare) o en una carpeta (GitHub Pages).
  base: './',
  define: { __VERSION__: JSON.stringify(paquete.version) },
  test: { include: ['pruebas/*.test.ts'], css: true },
  build: {
    // La base de alimentos va en su propio archivo: cambia poco, y así una versión nueva no la baja otra vez.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'alimentos', test: /alimentos\.json$/ }] } } },
  },
  plugins: [
    react(),
    ponerNombre,
    ponerReglas,
    VitePWA({
      // La app avisa cuando hay versión nueva y la persona decide cuándo ponerla:
      // así no se recarga sola mientras alguien está anotando.
      registerType: 'prompt',
      injectRegister: null,
      includeManifestIcons: false,
      workbox: {
        // Lo que se guarda en el celular para funcionar sin internet.
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        cleanupOutdatedCaches: true,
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
        theme_color: '#F1F4F8',
        background_color: '#F1F4F8',
        icons: [
          { src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'iconos/icono-recortable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Anotar un gasto', url: './?abrir=anotar', icons: [{ src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Anotar una comida', url: './?abrir=comida', icons: [{ src: 'iconos/icono-192.png', sizes: '192x192', type: 'image/png' }] },
        ],
      },
    }),
  ],
});
