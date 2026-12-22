/*
 * Lo que comparten las pruebas en un celular simulado. Usan Playwright, que no está en
 * package.json: en este entorno ya viene instalado para todo el equipo.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { servir } from '../servidor.mjs';

const require = createRequire(import.meta.url);
function traerPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require(join(execSync('npm root -g').toString().trim(), 'playwright'));
  }
}
const { chromium } = traerPlaywright();

/** Hoy en Colombia, que es la hora del celular simulado. */
export const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
/** La base de alimentos de la app. */
export const ALIMENTOS = JSON.parse(readFileSync(new URL('../../src/modulos/alimentacion/alimentos.json', import.meta.url), 'utf8')).alimentos;

const pruebas = [];
/**
 * Anota una prueba. `opciones`: ancho, alto, tema, agente (qué celular dice ser), datos
 * (finanzas ya guardadas), comida (Alimentación ya guardada), ajustes, antes, ruta,
 * sinInternet (deja guardar la app para abrirla sin internet) y permitirErrores.
 */
export const prueba = (nombre, opciones, hacer) => pruebas.push({ nombre, opciones, hacer });

export function igual(a, b, que = '') {
  const [x, y] = [JSON.stringify(a), JSON.stringify(b)];
  if (x !== y) throw new Error(`${que ? que + ': ' : ''}esperaba ${y} y salió ${x}`);
}
export function cierto(condicion, que) {
  if (!condicion) throw new Error(que);
}

/** Texto como se ve, con espacios normales. */
export const texto = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();

/** Guarda datos directamente en el celular simulado, como si ya se hubiera usado la app. */
export async function sembrar(p, { finanzas, alimentacion, ajustes, antes }) {
  const ahora = new Date().toISOString();
  const modulos = alimentacion ? (finanzas ? ['finanzas', 'alimentacion'] : ['alimentacion']) : ['finanzas'];
  await p.evaluate(
    async (cajones) => {
      const base = await new Promise((bien, mal) => {
        const r = indexedDB.open('modulos', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('cajones');
        r.onsuccess = () => bien(r.result);
        r.onerror = () => mal(r.error);
      });
      const tx = base.transaction('cajones', 'readwrite');
      for (const [clave, valor] of Object.entries(cajones)) {
        if (valor) tx.objectStore('cajones').put({ valor, cambio: new Date().toISOString() }, clave);
      }
      await new Promise((bien) => (tx.oncomplete = bien));
      base.close();
    },
    { finanzas, alimentacion, antes, ajustes: ajustes ?? { version: 1, modulos, desde: ahora, ultimaCopia: ahora } },
  );
}

/** Lo que quedó guardado de verdad en el celular. */
export const guardado = (p, clave) =>
  p.evaluate(async (clave) => {
    const base = await new Promise((bien) => {
      const r = indexedDB.open('modulos', 1);
      r.onsuccess = () => bien(r.result);
    });
    const valor = await new Promise((bien) => {
      const r = base.transaction('cajones').objectStore('cajones').get(clave);
      r.onsuccess = () => bien(r.result?.valor);
    });
    base.close();
    return valor;
  }, clave);

/** Atajos para tocar cosas por su nombre, como las encuentra una persona. */
export function dedos(p) {
  const boton = (n) => p.getByRole('button', { name: n, exact: typeof n === 'string' });
  return {
    boton,
    tocar: (n) => boton(n).tap(),
    /** Escribe un monto con las teclas de la app: '45' + 'Tres ceros' */
    async teclear(cifras) {
      for (const parte of cifras.match(/000|\d/g)) await boton(parte === '000' ? 'Tres ceros' : parte).tap();
    },
    escoger: (n) => p.getByRole('radio', { name: n, exact: true }).locator('xpath=following-sibling::span').tap(),
    aviso: (t) => p.locator('.aviso').filter({ hasText: t }).waitFor(),
    async sinHoja() {
      await p.locator('.hoja').waitFor({ state: 'detached' });
    },
  };
}

/** Espera a que la app quede guardada para abrirla sin internet. */
export const guardarApp = (p) =>
  p.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    if (r.active.state !== 'activated') await new Promise((bien) => (r.active.onstatechange = bien));
  });

/** Corre todas las pruebas del archivo, varias a la vez, y dice cómo salieron. */
export async function correr({ carpeta = process.env.CARPETA ?? 'dist', aLaVez = 4 } = {}) {
  const { url, cerrar } = await servir(carpeta);
  const navegador = await chromium.launch();
  const soloEsta = process.argv[2];
  const cola = pruebas.filter((x) => !soloEsta || x.nombre.includes(soloEsta));
  const cuantas = cola.length;
  let malas = 0;
  const trabajar = async () => {
    for (let x = cola.shift(); x; x = cola.shift()) {
      const o = { ancho: 390, alto: 844, tema: 'light', ruta: '/', ...x.opciones };
      const contexto = await navegador.newContext({
        viewport: { width: o.ancho, height: o.alto },
        colorScheme: o.tema,
        locale: 'es-CO',
        timezoneId: 'America/Bogota',
        isMobile: true,
        hasTouch: true,
        acceptDownloads: true,
        serviceWorkers: o.sinInternet ? 'allow' : 'block',
        ...(o.agente && { userAgent: o.agente }),
      });
      const p = await contexto.newPage();
      p.setDefaultTimeout(5000);
      const errores = [];
      p.on('pageerror', (e) => errores.push(String(e)));
      p.on('console', (m) => {
        // Con el modo sin internet apagado por la prueba, este aviso es normal.
        if (m.type() === 'error' && !/Service Worker/.test(m.text())) errores.push(m.text());
      });
      const inicio = Date.now();
      try {
        if (o.antesDeAbrir) await o.antesDeAbrir(p, contexto);
        if (o.datos || o.comida || o.ajustes || o.antes) {
          await p.goto(`${url}/`);
          await p.locator('.app').waitFor();
          await sembrar(p, { finanzas: o.datos, alimentacion: o.comida, ajustes: o.ajustes, antes: o.antes });
        }
        await p.goto(url + o.ruta);
        await p.locator('.app').waitFor();
        await x.hacer({ p, contexto, url, navegador, ...dedos(p) });
        if (errores.length && !o.permitirErrores) throw new Error(`errores en la consola: ${errores.join(' | ').slice(0, 400)}`);
        console.log(`  bien  ${x.nombre} (${Date.now() - inicio} ms)`);
      } catch (e) {
        malas++;
        const foto = `/tmp/fallo-${x.nombre.replace(/\W+/g, '-').slice(0, 60)}.png`;
        await p.screenshot({ path: foto }).catch(() => {});
        console.log(`  MAL   ${x.nombre}\n        ${String(e.message ?? e).split('\n').slice(0, 14).join('\n        ')}\n        foto: ${foto}`);
      }
      await contexto.close();
    }
  };
  await Promise.all(Array.from({ length: aLaVez }, trabajar));
  await navegador.close();
  await cerrar();
  if (malas) {
    console.log(`${malas} de ${cuantas} fallaron`);
    process.exit(1);
  }
  console.log(`${cuantas} pruebas bien`);
}
