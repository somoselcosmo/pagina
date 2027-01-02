/*
 * Lo que comparten las pruebas en un celular simulado. Usan Playwright, que no está en
 * package.json: en este entorno ya viene instalado para todo el equipo.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { ALIMENTOS } from '../../src/modulos/alimentacion/avocado/datos/alimentos.ts';
import { SITIOS } from '../../src/panal/celdas.ts';
import { servir } from '../servidor.mjs';

const require = createRequire(import.meta.url);
export function traerPlaywright() {
  try {
    return require('playwright');
  } catch {
    return require(join(execSync('npm root -g').toString().trim(), 'playwright'));
  }
}
const { chromium } = traerPlaywright();

/** Hoy en Colombia, que es la hora del celular simulado. */
export const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
export { ALIMENTOS };

/** Mi panal con todo ya lleno, menos lo que se diga. Es el de las pruebas que no son de él: así su aviso no sale en la mitad. */
export const panalLleno = (...menos) => ({
  version: 1,
  llenas: Object.fromEntries(Object.keys(SITIOS).filter((id) => !menos.includes(id)).map((id) => [id, '2026-01-07'])),
  nuevas: [], dias: {}, platos: [],
});

/** El frasco del mes pasado, ya guardado: así su aviso no sale los primeros días del mes en las pruebas que no son de la cosecha. */
export const cosechaGuardada = () => {
  const [a, m] = HOY.split('-').map(Number);
  const mes = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
  return { version: 1, cielo: '', frascos: [{ mes, guardado: HOY, nombre: 'Un mes tranquilo', frase: '', semilla: null, foto: { capas: [{ id: 'finanzas', dias: 12 }], nombres: [], distinto: [], tambien: [], cora: null }, revisto: false }] };
};

/** Ese módulo está apagado: lo dice su ficha. */
export const apagado = (id) => readFileSync(new URL(`../../src/modulos/${id}/ficha.tsx`, import.meta.url), 'utf8').includes("estado: 'apagado'");

const pruebas = [];
/**
 * Anota una prueba. `opciones`: ancho, alto, tema, agente (qué celular dice ser), datos
 * (finanzas ya guardadas), comida (Alimentación ya guardada), mercado, habitos, animo, casa, almanaque, estanteria y salud
 * (ya guardados), ajustes, antes, mensajeria, panal, cosecha, ruta, quieto (el celular pide menos movimiento), sinInternet (deja guardar la app para abrirla sin
 * internet), permitirErrores y `de`, el módulo del que es: si está apagado, la prueba espera a que vuelva.
 */
export const prueba = (nombre, opciones, hacer) => pruebas.push({ nombre, opciones, hacer });

export function igual(a, b, que = '') {
  const [x, y] = [JSON.stringify(a), JSON.stringify(b)];
  if (x !== y) throw new Error(`${que ? que + ': ' : ''}esperaba ${y} y salió ${x}`);
}
export function cierto(condicion, que) {
  if (!condicion) throw new Error(que);
}

/** Texto como se ve, con espacios normales. En un dibujo (SVG) no hay «innerText». */
export const texto = async (l) => (await l.evaluate((e) => e.innerText ?? e.textContent)).replace(/\s+/g, ' ').trim();

/** Espera a que algo diga esto. Los números pasan del anterior al nuevo contando: al principio dicen otra cosa. */
export async function dice(l, esperado, que = '') {
  const sirve = (t) => (esperado instanceof RegExp ? esperado.test(t) : t === String(esperado));
  const limite = Date.now() + 3000;
  let t = await texto(l);
  while (!sirve(t)) {
    if (Date.now() > limite) throw new Error(`${que ? que + ': ' : ''}esperaba «${esperado}» y dice «${t}»`);
    await l.page().waitForTimeout(40);
    t = await texto(l);
  }
}

/** Para las opciones de una prueba: el celular está en ese día, y el reloj le sigue andando. */
export const enFecha = (fecha, hora = '15:40') => ({
  antesDeAbrir: (p) =>
    p.addInitScript((ahora) => {
      const De = Date;
      const corrido = De.parse(ahora) - De.now();
      window.Date = class extends De {
        constructor(...a) {
          super(...(a.length ? a : [De.now() + corrido]));
        }
        static now() {
          return De.now() + corrido;
        }
      };
    }, `${fecha}T${hora}:00-05:00`),
});

/** La celda de un módulo en Inicio. Si no se ha descargado, o a este celular le falta bajarlo, no cuenta. */
export const celda = (p, id) => p.locator(`.celda.modulo-${id}:not(.celda-nueva)`).filter({ hasNotText: /Falta bajar|Bajando/ });
/** Lo que sale en Inicio para hoy: todo, o solo lo que diga eso. */
export const paraHoy = (p, hasText) => p.locator('.lo-de-hoy .filas > li:not(.saliendo)').filter({ hasText });
/** Avocado ya se ve: la bienvenida, si todavía no hay datos, o el diario. Sin datos, antes se pregunta si se va a las recetas o a esto. */
export async function alimentacionAbierta(p) {
  const puerta = p.getByRole('button', { name: /^Lo que como cada día/ });
  const avocado = p.locator('#root .app, #root .bienvenida').first();
  await avocado.or(puerta).first().waitFor();
  if (await puerta.count()) await puerta.tap();
  // La primera vez, antes de pedir los datos, dice para quién no es.
  const entendido = p.locator('.ins-pie > .boton');
  await avocado.or(entendido).first().waitFor();
  if (await entendido.count()) await entendido.tap();
  await avocado.waitFor();
}
/** Espera a que la app haya abierto, aunque lo que se vea sea Alimentación, que la tapa. */
export const abierta = (p) => p.locator('#raiz .app').waitFor({ state: 'attached' });

const TODOS = ['alimentacion', 'finanzas', 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria', 'salud'];
/** El permiso para los datos de salud se da solo en todas sus páginas, a no ser que la prueba sea de eso. */
const daPermiso = (contexto) => contexto.on('page', (p) => void p.addLocatorHandler(p.locator('.permiso'), () => darPermiso(p)));
/** Marca las dos casillas del permiso y sigue. */
export async function darPermiso(p) {
  for (const c of await p.locator('.permiso input').all()) await c.check();
  await p.getByRole('button', { name: 'Dar permiso y seguir' }).tap();
  await p.locator('.permiso').waitFor({ state: 'detached' });
}
/** La primera vez que se abre un módulo enseña cómo se usa: se salta, pasando por lo importante si lo hay, y se entra. */
export async function saltarInstrucciones(p) {
  const [saltar, cuerpo, abajo] = ['.ins-saltar', '.ins-cuerpo', '.ins-pie > .boton'].map((x) => p.locator(x));
  await saltar.tap();
  await p.waitForFunction(() => !document.querySelector('.ins-saltar'));
  for (let i = 0; i < 9 && (await cuerpo.count()); i++) {
    await abajo.tap();
    await p.waitForTimeout(400);
  }
  await cuerpo.waitFor({ state: 'detached' });
}

/** Guarda datos directamente en el celular simulado, como si ya se hubiera usado la app. */
export async function sembrar(p, { finanzas, alimentacion, mercado, habitos, animo, casa, almanaque, estanteria, salud, ajustes, antes, mensajeria, panal, cosecha }) {
  const ahora = new Date().toISOString();
  const con = Object.entries({ finanzas, alimentacion, mercado, habitos, animo, casa, almanaque, estanteria, salud }).filter(([, datos]) => datos).map(([id]) => id);
  const modulos = con.length ? con : ['finanzas'];
  // Quien ya puso sus datos en Alimentación también puso su nombre.
  const nombre = alimentacion?.cuerpo ? 'Lucía' : '';
  // Las instrucciones de la primera vez ya se vieron, a no ser que la prueba diga cuáles.
  const puestos = { instrucciones: TODOS, permiso: { dado: true, fecha: ahora, texto: 1 }, ...(ajustes ?? { version: 1, nombre, modulos, desde: ahora, ultimaCopia: ahora }) };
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
      // La app abierta se entera, como si se hubiera hecho en otra pestaña.
      const canal = new BroadcastChannel('modulos');
      canal.postMessage(Object.keys(cajones));
      canal.close();
    },
    { finanzas, alimentacion, mercado, habitos, animo, casa, almanaque, estanteria, salud, antes, mensajeria, panal, cosecha, ajustes: puestos },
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

/** Gira una rueda hasta uno de sus valores, como lo dejaría el dedo, y espera a que quede escogido. */
export async function girar(p, rueda, valor) {
  const lista = p.getByRole('listbox', { name: rueda, exact: true });
  const opcion = lista.getByRole('option', { name: String(valor), exact: true });
  await opcion.evaluate((o) => o.parentElement.scrollTo({ top: [...o.parentElement.children].indexOf(o) * o.offsetHeight }));
  await p.waitForFunction((o) => o.getAttribute('aria-selected') === 'true', await opcion.elementHandle());
}

/** Corre el dedo por la pantalla, de un punto a otro. Con `antes`, primero lo deja quieto esos milisegundos. `alFinal` mira cómo va antes de levantarlo. */
export async function arrastrar(p, [x, y], [x2, y2], { ms = 160, pasos = 8, antes = 0, alFinal, aTiempo } = {}) {
  const cdp = await p.context().newCDPSession(p);
  const empezo = Date.now();
  // Con `aTiempo`, cada toque lleva la hora que le tocaba: un empujón es rápido aunque el computador esté ocupado.
  const dedo = (type, parte, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints, ...(aTiempo && { timestamp: (empezo + ms * parte) / 1000 }) });
  await dedo('touchStart', 0, { x, y });
  if (antes) await p.waitForTimeout(antes);
  for (let i = 1; i <= pasos; i++) {
    await p.waitForTimeout(ms / pasos);
    await dedo('touchMove', i / pasos, { x: x + ((x2 - x) * i) / pasos, y: y + ((y2 - y) * i) / pasos });
  }
  if (alFinal) await p.waitForTimeout(50); // que se alcance a pintar lo último
  const vio = await alFinal?.();
  await dedo('touchEnd', 1);
  await cdp.detach();
  return vio;
}

/** Atajos para tocar cosas por su nombre, como las encuentra una persona. */
export function dedos(p) {
  const boton = (n) => p.getByRole('button', { name: n, exact: typeof n === 'string' });
  /** Espera a que un módulo acabe de abrirse, o de cerrarse. */
  const yaPaso = () => p.waitForFunction(() => !document.documentElement.dataset.pasa);
  /** Como una persona, espera a que la hoja acabe de subir o de irse: tocar en el camino es tocar otra cosa. */
  const tocar = async (que) => {
    await yaPaso();
    await p.waitForFunction(() => [...document.querySelectorAll('.hoja')].every((h) => h.getAnimations().every((a) => a.playState !== 'running')));
    await que.tap();
    await yaPaso();
  };
  const sinHoja = () => p.waitForFunction(() => !document.querySelector('.hoja'));
  return {
    boton,
    tocar: (n) => tocar(boton(n)),
    /** La primera vez que se toca un módulo: se lee cómo funciona, se descarga y se vuelve a Inicio. */
    async descargar(nombre) {
      await tocar(boton(`Conocer ${nombre}`));
      await tocar(boton('Descargar'));
      await p.locator('.aviso').filter({ hasText: `Ya puedes abrir ${nombre}` }).waitFor();
      await tocar(boton('Cerrar'));
      await sinHoja();
    },
    /** Escribe un monto con las teclas de la app: '45' + 'Tres ceros' */
    async teclear(cifras) {
      for (const parte of cifras.match(/000|\d/g)) await tocar(boton(parte === '000' ? 'Tres ceros' : parte));
    },
    escoger: (n) => tocar(p.getByRole('radio', { name: n, exact: true }).locator('xpath=following-sibling::span')),
    /** Lo mismo en Alimentación (Avocado), donde cada opción es un botón. */
    opcion: (n) => tocar(p.getByRole('radio', { name: n, exact: typeof n === 'string' })),
    /** El «atrás» del celular. Entre dos seguidos deja lo que tarda un dedo: sin ese momento, la herramienta va más rápido que el navegador y se sale de la app. */
    async atras() {
      await p.goBack();
      await p.waitForTimeout(100);
      await yaPaso();
    },
    aviso: (t) => p.locator('.aviso').filter({ hasText: t }).waitFor(),
    /** Ni abierta ni saliendo. */
    sinHoja,
  };
}

/** Los archivos que esta app guardó en el celular para abrir sin internet. */
export const archivosGuardados = (p) =>
  p.evaluate(async () => {
    const { scope } = await navigator.serviceWorker.ready;
    const suyos = (await caches.keys()).filter((c) => c.endsWith(scope));
    const listas = await Promise.all(suyos.map(async (c) => (await (await caches.open(c)).keys()).map((k) => k.url)));
    return listas.flat();
  });

/** Cambia algunos de esos archivos por otra cosa, o los borra. Devuelve cuántos. */
export const danar = (p, cuales, otraCosa = null) =>
  p.evaluate(
    async ([cuales, otraCosa]) => {
      const { scope } = await navigator.serviceWorker.ready;
      let n = 0;
      for (const c of (await caches.keys()).filter((c) => c.endsWith(scope))) {
        const guardado = await caches.open(c);
        for (const k of await guardado.keys()) {
          if (!new RegExp(cuales).test(k.url)) continue;
          if (otraCosa) await guardado.put(k, new Response(otraCosa, { headers: { 'Content-Type': 'text/html' } }));
          else await guardado.delete(k);
          n++;
        }
      }
      return n;
    },
    [cuales.source, otraCosa],
  );

/** Qué le falta al celular para abrir sin internet: nombres de archivos de la base y de los módulos agregados. */
export const loQueFalta = (p) =>
  p.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    const lista = [...(await (await fetch(r.active.scriptURL)).text()).matchAll(/"huella":"(\w+)"[^{}]*"paquete":"([\w-]+)"[^{}]*"url":"([^"]+)"/g)];
    if (!lista.length) return []; // es la app de al lado
    const base = await new Promise((bien) => (indexedDB.open('modulos', 1).onsuccess = (e) => bien(e.target.result)));
    const ajustes = await new Promise((bien) => (base.transaction('cajones').objectStore('cajones').get('ajustes').onsuccess = (e) => bien(e.target.result)));
    base.close();
    const falta = async ([, huella, paquete, url]) => {
      if (url.startsWith('modulos/') && !ajustes?.valor.modulos.includes(url.split('/')[1])) return null;
      const esta = caches.open(`${paquete}-${r.scope}`).then((g) => g.match(`${new URL(url, r.scope).href}?${huella}`));
      // Un lugar trabado no contesta nunca: es como si faltara.
      return (await Promise.race([esta, new Promise((b) => setTimeout(b, 1000))])) ? null : url;
    };
    return (await Promise.all(lista.map(falta))).filter(Boolean);
  });

/** Espera a que la app quede guardada para abrirla sin internet. */
export async function guardarApp(p, limiteMs = 8000) {
  await p.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    if (r.active.state !== 'activated') await new Promise((bien) => (r.active.onstatechange = bien));
  });
  const limite = Date.now() + limiteMs;
  for (let falta = await loQueFalta(p); falta.length; falta = await loQueFalta(p)) {
    if (Date.now() > limite) throw new Error(`no quedó guardada: falta ${falta.join(', ')}`);
    await p.waitForTimeout(50);
  }
}

/** Corre todas las pruebas del archivo, varias a la vez, y dice cómo salieron. */
export async function correr({ carpeta = process.env.CARPETA ?? 'dist', aLaVez = 4 } = {}) {
  const { url, cerrar } = await servir(carpeta);
  const navegador = await chromium.launch();
  // Los otros celulares que abra una prueba, igual.
  const nuevo = navegador.newContext.bind(navegador);
  navegador.newContext = async (...a) => {
    const c = await nuevo(...a);
    daPermiso(c);
    return c;
  };
  const soloEsta = process.argv[2];
  const pedidas = pruebas.filter((x) => !soloEsta || x.nombre.includes(soloEsta));
  const cola = pedidas.filter((x) => !x.opciones.de || !apagado(x.opciones.de));
  if (cola.length < pedidas.length) console.log(`  esperan ${pedidas.length - cola.length}, de un módulo apagado`);
  const cuantas = cola.length;
  let malas = 0;
  const trabajar = async () => {
    for (let x = cola.shift(); x; x = cola.shift()) {
      const o = { ancho: 390, alto: 844, tema: 'light', ruta: '/', ...x.opciones };
      const contexto = await nuevo({
        viewport: { width: o.ancho, height: o.alto },
        colorScheme: o.tema,
        locale: 'es-CO',
        timezoneId: 'America/Bogota',
        isMobile: true,
        hasTouch: true,
        acceptDownloads: true,
        serviceWorkers: o.sinInternet ? 'allow' : 'block',
        reducedMotion: o.quieto ? 'reduce' : 'no-preference',
        ...(o.agente && { userAgent: o.agente }),
      });
      if (!o.sinPermiso) daPermiso(contexto);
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
        if (o.datos || o.comida || o.mercado || o.habitos || o.animo || o.casa || o.almanaque || o.estanteria || o.salud || o.ajustes || o.antes) {
          await p.goto(`${url}/`);
          await abierta(p);
          await sembrar(p, { finanzas: o.datos, alimentacion: o.comida, mercado: o.mercado, habitos: o.habitos, animo: o.animo, casa: o.casa, almanaque: o.almanaque, estanteria: o.estanteria, salud: o.salud, ajustes: o.ajustes, antes: o.antes, mensajeria: o.mensajeria, panal: o.panal ?? panalLleno(), cosecha: o.cosecha ?? cosechaGuardada() });
        }
        await p.goto(url + o.ruta);
        await abierta(p);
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
