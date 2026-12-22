/*
 * Sirve la carpeta dist/ con las mismas reglas de public/_headers que aplica Cloudflare,
 * para probar la app como va a quedar publicada.
 *   node pruebas/servidor.mjs [puerto] [carpeta]
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
};

/** Lee _headers: una dirección y, debajo y con sangría, sus reglas. */
async function leerReglas(carpeta) {
  const texto = await readFile(join(carpeta, '_headers'), 'utf8').catch(() => '');
  const reglas = [];
  for (const linea of texto.split('\n')) {
    if (!linea.trim() || linea.trim().startsWith('#')) continue;
    if (/^\s/.test(linea)) {
      const i = linea.indexOf(':');
      reglas.at(-1).pone.push([linea.slice(0, i).trim(), linea.slice(i + 1).trim()]);
    } else {
      reglas.push({ donde: linea.trim(), pone: [] });
    }
  }
  return reglas;
}

const coincide = (donde, ruta) => (donde.endsWith('*') ? ruta.startsWith(donde.slice(0, -1)) : donde === ruta);

export async function servir(carpeta = 'dist', puerto = 0) {
  const raiz = resolve(carpeta);
  const reglas = await leerReglas(raiz);
  const servidor = createServer(async (pedido, respuesta) => {
    const ruta = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
    let archivo = join(raiz, normalize(ruta));
    let cuerpo = null;
    if (archivo.startsWith(raiz) && ruta !== '/_headers') cuerpo = await readFile(archivo).catch(() => null);
    if (!cuerpo) {
      // Como en Cloudflare: lo que no existe abre la app.
      archivo = join(raiz, 'index.html');
      cuerpo = await readFile(archivo);
    }
    respuesta.setHeader('Content-Type', TIPOS[extname(archivo)] ?? 'application/octet-stream');
    respuesta.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    for (const r of reglas) if (coincide(r.donde, ruta)) for (const [clave, valor] of r.pone) respuesta.setHeader(clave, valor);
    respuesta.end(cuerpo);
  });
  await new Promise((listo) => servidor.listen(puerto, '127.0.0.1', listo));
  return { url: `http://localhost:${servidor.address().port}`, cerrar: () => new Promise((listo) => servidor.close(listo)) };
}

if (process.argv[1] === import.meta.filename) {
  const { url } = await servir(process.argv[3], Number(process.argv[2] ?? 4173));
  console.log(`Abierta en ${url}`);
}
