/*
 * Sirve la app como va a quedar publicada, para probarla así:
 *   node pruebas/servidor.mjs [puerto] [carpeta]
 * Como en Cloudflare, queda en la raíz y con las reglas de public/_headers. Con SITIO=github queda
 * como en GitHub Pages: en /pagina/, sin esas reglas y en la misma dirección que las otras apps.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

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

/** Entrega un archivo de la carpeta, o un 404. El texto va comprimido, como en los dos sitios. */
async function entregar(respuesta, carpeta, ruta) {
  const archivo = join(carpeta, normalize(ruta === '/' ? '/index.html' : ruta));
  const cuerpo = archivo.startsWith(carpeta) ? await readFile(archivo).catch(() => null) : null;
  if (!cuerpo) return respuesta.writeHead(404).end();
  respuesta.setHeader('Content-Type', TIPOS[extname(archivo)] ?? 'application/octet-stream');
  if (!/\.(html|js|css|svg|json|webmanifest)$/.test(archivo)) return respuesta.end(cuerpo);
  respuesta.setHeader('Content-Encoding', 'gzip');
  respuesta.end(gzipSync(cuerpo));
}

async function comoCloudflare(carpeta) {
  const reglas = await leerReglas(carpeta);
  return (respuesta, ruta, busca) => {
    respuesta.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    for (const r of reglas) if (coincide(r.donde, ruta)) for (const [clave, valor] of r.pone) respuesta.setHeader(clave, valor);
    // La página principal es «/», y _headers no se entrega.
    if (ruta === '/index.html') return respuesta.writeHead(307, { Location: `/${busca}` }).end();
    return entregar(respuesta, carpeta, ruta === '/_headers' ? '/no-existe' : ruta);
  };
}

/** Cada repositorio queda en su carpeta: `{ pagina: 'dist', 'app-financiera': '../…' }`. */
function comoGitHub(carpetas) {
  return (respuesta, ruta, busca) => {
    respuesta.setHeader('Cache-Control', 'max-age=600');
    const [, nombre, ...resto] = ruta.split('/');
    if (!Object.hasOwn(carpetas, nombre)) return respuesta.writeHead(404).end();
    if (!resto.length) return respuesta.writeHead(301, { Location: `/${nombre}/${busca}` }).end();
    return entregar(respuesta, resolve(carpetas[nombre]), `/${resto.join('/')}`);
  };
}

/**
 * `vecinas`: otras apps publicadas en la misma dirección. Solo pasa en GitHub Pages.
 * `antes`: recibe cada pedido antes de responderlo; si devuelve true, ya respondió. Sirve para fingir fallas.
 */
export async function servir(carpeta = 'dist', puerto = 0, vecinas = null, antes = null) {
  const enGitHub = !!vecinas || process.env.SITIO === 'github';
  const responder = enGitHub ? comoGitHub({ pagina: carpeta, ...vecinas }) : await comoCloudflare(resolve(carpeta));
  const servidor = createServer((pedido, respuesta) => {
    const { pathname, search } = new URL(pedido.url, 'http://x');
    if (antes?.(pathname, respuesta)) return;
    return responder(respuesta, decodeURIComponent(pathname), search);
  });
  await new Promise((listo) => servidor.listen(puerto, '127.0.0.1', listo));
  const cerrar = () =>
    new Promise((listo) => {
      servidor.close(listo);
      servidor.closeAllConnections(); // el navegador deja conexiones abiertas sin usar
    });
  return { url: `http://localhost:${servidor.address().port}${enGitHub ? '/pagina' : ''}`, cerrar };
}

if (process.argv[1] === import.meta.filename) {
  const { url } = await servir(process.argv[3], Number(process.argv[2] ?? 4173));
  console.log(`Abierta en ${url}/`);
}
