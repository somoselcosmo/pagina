/*
 * node bocetos/mensajeria/probar.mjs                      todas las frases
 * node bocetos/mensajeria/probar.mjs queda "una" "otra"   cómo queda cada una
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const aqui = dirname(fileURLToPath(import.meta.url));
await build({
  root: join(aqui, '../..'),
  configFile: false,
  logLevel: 'error',
  publicDir: false,
  define: { __VERSION_APP__: '""', __VERSION__: '""' },
  ssr: { noExternal: true },
  build: { ssr: join(aqui, 'probar.ts'), outDir: join(aqui, 'dist/probar'), emptyOutDir: true, rollupOptions: { output: { codeSplitting: false, entryFileNames: 'probar.mjs' } } },
});
if (process.argv.length < 3) process.argv.push('A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M');
await import(join(aqui, 'dist/probar/probar.mjs'));
