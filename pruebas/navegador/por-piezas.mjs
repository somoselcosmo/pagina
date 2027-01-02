/*
 * La base de la app y cada módulo se bajan por aparte. Aquí se le hace la vida difícil: la señal se
 * corta, llega otra cosa, se publica otra versión en mal momento. Tres cosas no pueden pasar nunca:
 * que la app no abra, que un módulo agregado no abra sin internet y que se pierda un dato.
 */
import { readFileSync } from 'node:fs';
import { cp, mkdtemp, rename, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { servir } from '../servidor.mjs';
import { alimentacionAbierta, ALIMENTOS, archivosGuardados, celda, cierto, correr, danar, dedos, guardado, guardarApp, HOY, igual, loQueFalta, prueba, saltarInstrucciones, sembrar, texto } from './ayuda.mjs';

const datos = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);
const DOS = ['finanzas', 'alimentacion'];

/** Versiones de verdad: la que está en dist y otra, armada igual pero con otro número. */
const actual = resolve(process.env.CARPETA ?? 'dist');
const temporales = await mkdtemp(join(tmpdir(), 'por-piezas-'));
const siguiente = join(temporales, 'siguiente');
const { log, warn } = console;
/** Y dos en las que Alimentación pesa 5 MB más, como podría pesar un módulo con fotos o sonidos. */
const PESADOS = ['guia.mp3', ...Array.from({ length: 8 }, (_, i) => `foto-${i}.webp`)].map((x) => `modulos/alimentacion/${x}`);
const engordar = {
  name: 'engordar',
  generateBundle() {
    for (const [i, fileName] of PESADOS.entries()) this.emitFile({ type: 'asset', fileName, source: Buffer.alloc(i ? 256 * 1024 : 3 * 1024 * 1024, i + 1) });
  },
};
const pesada = join(temporales, 'pesada');
const pesadaSiguiente = join(temporales, 'pesada-siguiente');
Object.assign(console, { log() {}, warn() {} }); // que al armarlas no llene la pantalla
await build({ logLevel: 'silent', define: { __VERSION_APP__: '"9.9.9"' }, build: { outDir: siguiente } });
await build({ logLevel: 'silent', define: { __VERSION_APP__: '"9.9.1"' }, build: { outDir: pesada }, plugins: [engordar] });
await build({ logLevel: 'silent', define: { __VERSION_APP__: '"9.9.2"' }, build: { outDir: pesadaSiguiente }, plugins: [engordar] });
Object.assign(console, { log, warn });
/** Algunos servicios siguen entregando un rato los archivos de la versión anterior. */
const conLosViejos = join(temporales, 'con-los-viejos');
for (const c of [actual, siguiente]) await cp(c, conLosViejos, { recursive: true });
const listaDe = (carpeta) => JSON.parse(readFileSync(join(carpeta, 'index.html'), 'utf8').match(/id="paquetes">(.+?)<\/script>/)[1]);

/** Un sitio propio: anota lo que le piden, puede fallar a propósito y publicar otra versión. */
async function abrirSitio(cual = actual) {
  const carpeta = join(await mkdtemp(join(temporales, 'sitio-')), 'publicada');
  await symlink(cual, carpeta, 'junction'); // así también deja Windows
  const s = { pedidos: [], falla: null, esperan: [] };
  const responder = (ruta, r) => {
    const nombre = ruta.replace(/^\/pagina/, '').slice(1);
    s.pedidos.push(nombre);
    const como = s.falla?.(nombre);
    if (!como) return false;
    if (como === 'callado') return true; // recibe el pedido y no contesta nunca
    if (typeof como === 'number') return !!r.writeHead(como).end();
    if (como === 'otra cosa') return !!r.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><p>Red del café</p>');
    const cuerpo = readFileSync(join(carpeta, nombre));
    if (como === 'espera') return !!s.esperan.push(() => r.writeHead(200, { 'Content-Type': 'text/javascript' }).end(cuerpo)); // contesta cuando se le diga
    if (como === 'despacio') {
      // De a poquitos: 64 KB cada 50 ms por archivo.
      r.writeHead(200, { 'Content-Type': 'application/octet-stream' });
      const seguir = (i) => (i < cuerpo.length ? !r.destroyed && r.write(cuerpo.subarray(i, i + 65_536), () => setTimeout(seguir, 50, i + 65_536)) : r.end());
      seguir(0);
      return true;
    }
    const mitad = cuerpo.subarray(0, cuerpo.length >> 1);
    r.writeHead(200, { 'Content-Type': nombre.endsWith('.css') ? 'text/css' : 'text/javascript', ...(como === 'se corta' && { 'Content-Length': cuerpo.length }) });
    if (como === 'incompleto') return !!r.end(mitad); // la mitad, sin decir que faltaba
    if (como === 'a medias') return r.write(mitad), true; // la mitad, y lo demás no acaba de llegar
    r.write(mitad, () => setTimeout(() => r.destroy(), 30));
    return true;
  };
  const sitio = await servir(carpeta, 0, null, responder);
  /** Publica de una sola vez, como lo hacen los servicios de publicación. */
  s.publicar = async (cual) => {
    await symlink(cual, `${carpeta}-nueva`, 'junction');
    if (process.platform === 'win32') await rm(carpeta); // Windows no deja poner una encima de la otra
    await rename(`${carpeta}-nueva`, carpeta);
  };
  s.modulosPedidos = () => [...new Set(s.pedidos.filter((x) => x.startsWith('modulos/')).map((x) => x.split('/')[1]))];
  return Object.assign(s, sitio);
}

/** Abre el sitio propio y espera a que la base quede guardada. */
async function abrir(p, opciones = {}) {
  const s = await abrirSitio(opciones.cual);
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  if (opciones.finanzas || opciones.alimentacion) await sembrar(p, opciones);
  await guardarApp(p);
  return s;
}
const versionDe = (p) => p.evaluate(() => document.documentElement.dataset.version);
const versionEn = (carpeta) => readFileSync(join(carpeta, 'index.html'), 'utf8').match(/data-version="(\w+)"/)[1];
const buscarNueva = (p) => p.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update().then(() => {}, () => {}));

/** En qué lugar del celular guarda una versión la base o un módulo. */
const lugarDe = (s, carpeta, que) => `${readFileSync(join(carpeta, 'sw.js'), 'utf8').match(new RegExp(`"paquete":"(${que}-\\w+)"`))[1]}-${s.url}/`;
/** Una página del mismo sitio, sin la app. */
async function paginaPelada(contexto, s) {
  const q = await contexto.newPage();
  await q.goto(`${s.url}/robots.txt`);
  return q;
}
/**
 * A veces, si el celular mata la app a la fuerza mientras guarda un archivo, Chrome deja trabado ese
 * lugar: no contesta más. Aquí se logra de verdad: se mata una página que guarda ahí, hasta que pase.
 */
async function trabar(contexto, s, lugar) {
  for (let i = 0; i < 100; i++) {
    const q = await paginaPelada(contexto, s);
    const cdp = await contexto.newCDPSession(q);
    const guardando = q.waitForEvent('console');
    const guardar = async (lugar) => {
      const g = await caches.open(lugar);
      console.log('guardando');
      await g.put('/algo', new Response(new Uint8Array(200 * 1024)));
    };
    q.evaluate(guardar, lugar).catch(() => {});
    await guardando;
    const murio = q.waitForEvent('crash');
    cdp.send('Page.crash').catch(() => {}); // no contesta: es lo que la mata
    await murio;
    await q.close();
    const otra = await paginaPelada(contexto, s);
    const callado = (lugar) => Promise.race([caches.open(lugar).then((g) => g.keys()).then(() => false), new Promise((b) => setTimeout(b, 1000, true))]);
    const quedoTrabado = await otra.evaluate(callado, lugar);
    await otra.close();
    if (quedoTrabado) return;
  }
  throw new Error('no se pudo trabar: puede que este navegador ya no tenga esa falla');
}
/** Abre la app en otra ventana. Tiene que quedar lista antes del límite. */
async function abrirDeNuevo(contexto, s, limite = 5000) {
  const q = await contexto.newPage();
  const inicio = Date.now();
  await q.goto(`${s.url}/`, { timeout: limite });
  await celda(q, 'finanzas').waitFor({ timeout: limite - (Date.now() - inicio) });
  q.setDefaultTimeout(5000);
  return q;
}

/** Cierra la app, quita el internet de verdad (el sitio ya no existe) y la abre otra vez. */
async function abrirSinInternet(p, contexto, s) {
  await s.cerrar();
  // Si a la app la mataron, la herramienta de pruebas se queda esperando a la que ya no existe.
  await Promise.race([contexto.setOffline(true).catch(() => {}), p.waitForTimeout(1000)]);
  await p.close();
  const q = await contexto.newPage();
  q.setDefaultTimeout(5000);
  await q.goto(`${s.url}/`);
  await q.locator('.app').waitFor();
  return q;
}
/** Entra a cada módulo y comprueba que abre completo, con sus datos. */
async function entrarALosDos(q) {
  const { tocar } = dedos(q);
  await tocar('Abrir Finanzas');
  cierto((await texto(q.locator('.franja .cifra'))) !== '$ 0', 'Finanzas abrió sin datos');
  await tocar('Volver a Inicio');
  await tocar('Abrir Alimentación');
  await q.locator('.resumen').waitFor();
  await tocar('Agregar al almuerzo');
  await q.getByRole('searchbox', { name: 'Buscar alimento' }).fill('arepa');
  cierto((await q.locator('.fila-alimento-nombre').allTextContents())[0].startsWith('Arepa'), 'no está la lista de alimentos');
}

prueba('la primera vez baja solo la base, y cada módulo baja al descargarlo', { sinInternet: true }, async ({ p, contexto, descargar }) => {
  const s = await abrir(p);
  igual(s.modulosPedidos(), []);
  await descargar('Finanzas');
  igual(s.modulosPedidos(), ['finanzas']);
  await descargar('Alimentación');
  igual(s.modulosPedidos(), DOS);
  await descargar('Mercado');
  igual(s.modulosPedidos(), [...DOS, 'mercado']);
  await descargar('Hábitos');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos'].toSorted());
  await descargar('Ánimo');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos', 'animo'].toSorted());
  await descargar('Casa');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos', 'animo', 'casa'].toSorted());
  await descargar('Almanaque');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos', 'animo', 'casa', 'almanaque'].toSorted());
  await descargar('Estantería');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria'].toSorted());
  await descargar('Salud');
  igual(s.modulosPedidos().toSorted(), [...DOS, 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria', 'salud'].toSorted());
  // Apenas dice que ya está, ya sirve sin internet: no hay que esperar nada más.
  const q = await abrirSinInternet(p, contexto, s);
  const d = dedos(q);
  await d.tocar('Abrir Finanzas');
  await saltarInstrucciones(q);
  await d.tocar('Volver a Inicio');
  await d.tocar('Abrir Mercado');
  await saltarInstrucciones(q);
  await q.locator('.en-bolsa .bolsa').waitFor();
  await d.tocar('Volver a Inicio');
  await d.tocar('Abrir Hábitos');
  await saltarInstrucciones(q);
  await q.locator('.h-primero .matera').waitFor();
  await d.tocar('Volver a Inicio');
  await d.tocar('Abrir Ánimo');
  await saltarInstrucciones(q);
  await q.locator('.a-vuela .cometa').waitFor();
  await d.tocar('Volver a Inicio');
  await d.tocar('Abrir Casa');
  await saltarInstrucciones(q);
  await q.locator('.c-casa, .contenido').first().waitFor();
  await d.tocar('Volver');
  await d.tocar('Abrir Almanaque');
  await saltarInstrucciones(q);
  await q.locator('.al-taco').waitFor();
  await d.tocar('Volver');
  await d.tocar('Abrir Estantería');
  await saltarInstrucciones(q);
  await q.locator('.e-mueble').waitFor();
  await d.tocar('Volver');
  await d.tocar('Abrir Salud');
  await saltarInstrucciones(q);
  await q.locator('.sa-empieza').waitFor();
  await d.tocar('Volver');
  await d.tocar('Abrir Alimentación');
  await alimentacionAbierta(q);
});

prueba('sin internet no se puede agregar, lo dice, y lo demás sigue igual', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos });
  const q = await abrirSinInternet(p, contexto, s);
  const d = dedos(q);
  await d.tocar('Conocer Alimentación');
  await d.tocar('Descargar');
  await d.aviso('No se pudo bajar. Revisa el internet y vuelve a intentarlo.');
  igual((await guardado(q, 'ajustes')).modulos, ['finanzas']);
  await d.tocar('Cerrar');
  await d.sinHoja();
  await d.tocar('Abrir Finanzas');
  cierto((await texto(q.locator('.franja .cifra'))) !== '$ 0', 'Finanzas abrió sin datos');
});

/** Uno de los archivos de Alimentación: la letra de Avocado. */
const LETRA = /\/nunito-/;
for (const como of ['se corta', 'incompleto', 'otra cosa', 503]) {
  prueba(`si un archivo falla (${como}) no queda agregado, y al insistir sigue donde iba`, { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar, aviso }) => {
    const s = await abrir(p);
    await tocar('Conocer Alimentación');
    s.falla = (x) => LETRA.test(x) && como;
    await tocar('Descargar');
    await aviso(/No llegó bien|No se pudo bajar|no respondió bien/);
    igual((await guardado(p, 'ajustes'))?.modulos ?? [], []);
    s.falla = null;
    s.pedidos.length = 0;
    await tocar('Descargar');
    await aviso('Ya puedes abrir Alimentación');
    igual(s.pedidos.filter((x) => x.startsWith('modulos/')), [listaDe(actual).alimentacion.find((a) => LETRA.test(a.url)).url], 'bajó otra vez lo que ya tenía');
    igual(await loQueFalta(p), []);
    const q = await abrirSinInternet(p, contexto, s);
    await dedos(q).tocar('Abrir Alimentación');
  });
}

prueba('si el servidor se queda callado no espera para siempre', { sinInternet: true, permitirErrores: true }, async ({ p, tocar, aviso, boton }) => {
  const s = await abrirSitio();
  await p.clock.install();
  await p.goto(`${s.url}/`);
  await tocar('Conocer Finanzas');
  s.falla = (x) => x.startsWith('modulos/') && 'callado';
  await tocar('Descargar');
  await p.locator('.hoja').getByText('Descargando…').waitFor();
  await tocar('Cerrar');
  await tocar('Conocer Alimentación');
  cierto(await boton('Descargando Finanzas…').isDisabled(), 'deja descargar otro mientras baja uno');
  while (!s.pedidos.some((x) => x.startsWith('modulos/'))) await p.waitForTimeout(20); // la espera se cuenta desde que lo pide
  await p.clock.fastForward(21_000);
  await aviso('No se pudo bajar.');
  s.falla = null;
  await tocar('Cerrar');
  await tocar('Conocer Finanzas');
  await tocar('Descargar');
  await aviso('Ya puedes abrir Finanzas');
  await s.cerrar();
});

prueba('una versión nueva trae los módulos agregados, y apenas se actualiza abre sin internet', { sinInternet: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await s.publicar(siguiente);
  s.pedidos.length = 0;
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  igual(await versionDe(p), versionEn(actual));
  // Lo pesado que no cambió no se baja otra vez.
  igual(s.pedidos.filter((x) => /alimentos-|letra\/|iconos\//.test(x)), []);
  await Promise.all([p.waitForEvent('load'), tocar('Actualizar')]);
  await p.locator('.app').waitFor();
  igual(await versionDe(p), versionEn(siguiente));
  const q = await abrirSinInternet(p, contexto, s);
  igual(await versionDe(q), versionEn(siguiente));
  await entrarALosDos(q);
  igual((await guardado(q, 'finanzas')).movimientos.length, datos.movimientos.length);
});

prueba('al limpiar no se bota lo de la versión que viene', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await s.publicar(siguiente);
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  s.falla = () => 503; // lo que se bote no se puede volver a bajar
  await p.reload(); // al abrir, la versión de ahora revisa lo guardado y limpia
  await p.locator('.version-nueva').waitFor();
  await p.waitForTimeout(300);
  const q = await abrirSinInternet(p, contexto, s);
  igual(await versionDe(q), versionEn(siguiente));
  await entrarALosDos(q);
});

prueba('solo se actualiza lo agregado', { sinInternet: true }, async ({ p }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(siguiente);
  s.pedidos.length = 0;
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  igual(s.modulosPedidos(), ['finanzas']);
  await s.cerrar();
});

prueba('si cierran la app mientras baja una versión nueva, esa espera a que la abran otra vez', { sinInternet: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await s.publicar(siguiente);
  s.falla = (x) => x.startsWith('assets/index-') && x.endsWith('.js') && 'espera';
  await buscarNueva(p);
  while (!s.esperan.length) await p.waitForTimeout(20);
  await p.close();
  for (const contestar of s.esperan) contestar();
  s.falla = null;
  const q = await contexto.newPage(); // en blanco: la app sigue cerrada
  await q.waitForTimeout(1200);
  const suya = contexto.serviceWorkers().find((w) => w.url().startsWith(s.url));
  igual(await suya.evaluate(() => [!!self.registration.installing, !!self.registration.waiting]), [true, false]);
  await q.goto(`${s.url}/`);
  await q.locator('.version-nueva').waitFor();
  igual(await versionDe(q), versionEn(actual));
  await Promise.all([q.waitForEvent('load'), dedos(q).tocar('Actualizar')]);
  await q.locator('.app').waitFor();
  igual(await versionDe(q), versionEn(siguiente));
  await entrarALosDos(await abrirSinInternet(q, contexto, s));
});

prueba('avisa de la versión nueva aunque ya viniera bajando cuando se abrió la app', { sinInternet: true }, async ({ p }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(siguiente);
  s.falla = (x) => x.startsWith('assets/index-') && x.endsWith('.js') && 'espera';
  await buscarNueva(p);
  while (!s.esperan.length) await p.waitForTimeout(20);
  await p.reload();
  await p.locator('.app').waitFor();
  await p.waitForTimeout(700);
  igual(await p.locator('.version-nueva').count(), 0);
  for (const contestar of s.esperan) contestar();
  await p.locator('.version-nueva').waitFor();
  await s.cerrar();
});

prueba('avisa de la versión nueva aunque las primeras veces no haya bajado', { sinInternet: true, permitirErrores: true }, async ({ p }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(siguiente);
  s.falla = (x) => x.startsWith('assets/index-') && 503;
  for (let i = 0; i < 4; i++) {
    await buscarNueva(p);
    await p.waitForFunction(async () => !(await navigator.serviceWorker.getRegistration()).installing);
  }
  igual(await p.locator('.version-nueva').count(), 0);
  s.falla = null;
  s.pedidos.length = 0;
  while (!s.pedidos.includes('sw.js')) await buscarNueva(p); // si la búsqueda de antes no ha terminado del todo, Chrome no hace otra
  await p.locator('.version-nueva').waitFor();
  await s.cerrar();
});

prueba('si al tocar Actualizar llega otra todavía más nueva, queda en esa', { sinInternet: true, permitirErrores: true }, async ({ p, tocar }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(siguiente);
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  // La que estaba lista perdió un archivo, y mientras lo espera llega la otra y la reemplaza.
  const [programa] = readFileSync(join(siguiente, 'index.html'), 'utf8').match(/assets\/index-[\w-]+\.js/);
  igual(await danar(p, new RegExp(programa)), 1);
  s.falla = (x) => x === programa && 'callado';
  await s.publicar(pesada);
  const abierta = p.waitForEvent('load', { timeout: 15_000 });
  await tocar('Actualizar');
  await buscarNueva(p);
  await abierta;
  await celda(p, 'finanzas').waitFor();
  igual(await versionDe(p), versionEn(pesada));
  igual(await p.locator('.version-nueva').count(), 0);
  await s.cerrar();
});

prueba('si el celular la mata mientras guarda un módulo, abre como siempre y se puede agregar', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const ahora = new Date().toISOString();
  // Alguna vez usó Alimentación y la quitó: los datos siguen ahí.
  const s = await abrir(p, { finanzas: datos, alimentacion: comida, ajustes: { version: 1, nombre: 'Lucía', modulos: ['finanzas'], desde: ahora, ultimaCopia: ahora } });
  await p.close();
  await trabar(contexto, s, lugarDe(s, actual, 'alimentacion'));
  const q = await abrirDeNuevo(contexto, s);
  await dedos(q).tocar('Conocer Alimentación');
  await dedos(q).tocar('Descargar');
  await q.locator('.aviso').filter({ hasText: 'Ya puedes abrir Alimentación' }).waitFor({ timeout: 15_000 });
  await entrarALosDos(await abrirSinInternet(q, contexto, s));
});

prueba('si la mata mientras guarda una versión nueva, abre la que tenía, y la nueva entra después', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await p.close();
  await trabar(contexto, s, lugarDe(s, siguiente, 'base'));
  await s.publicar(siguiente);
  const q = await abrirDeNuevo(contexto, s);
  igual(await versionDe(q), versionEn(actual));
  await q.locator('.version-nueva').waitFor({ timeout: 15_000 });
  await Promise.all([q.waitForEvent('load'), dedos(q).tocar('Actualizar')]);
  await q.locator('.app').waitFor();
  igual(await versionDe(q), versionEn(siguiente));
  await entrarALosDos(await abrirSinInternet(q, contexto, s));
});

prueba('si se traba hasta lo que está usando, con internet abre y se repone sola', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await p.close();
  await trabar(contexto, s, lugarDe(s, actual, 'base'));
  const q = await abrirDeNuevo(contexto, s, 9000);
  await guardarApp(q, 20_000);
  await entrarALosDos(await abrirSinInternet(q, contexto, s));
});

prueba('si se traba todo lo guardado, con internet abre completa', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await p.close();
  const lugar = lugarDe(s, actual, 'base');
  await trabar(contexto, s, lugar);
  // Preguntar así por un lugar trabado traba los demás. La app no lo hace, pero en GitHub Pages las de al lado sí.
  const vecina = await paginaPelada(contexto, s);
  const preguntar = (lugar) => {
    caches.match('/algo', { cacheName: lugar });
    return Promise.race([caches.open('otro').then(() => false), new Promise((b) => setTimeout(b, 1000, true))]);
  };
  cierto(await vecina.evaluate(preguntar, lugar), 'no se trabó todo');
  const q = await abrirDeNuevo(contexto, s, 16_000);
  await entrarALosDos(q);
  await s.cerrar();
});

prueba('si a la versión nueva le falta un archivo de un módulo, sigue completa la de antes', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  await s.publicar(siguiente);
  const falta = listaDe(siguiente).finanzas[0].url;
  s.falla = (x) => x === falta && 404;
  await buscarNueva(p);
  await p.waitForTimeout(400);
  igual(await p.locator('.version-nueva').count(), 0);
  const q = await abrirSinInternet(p, contexto, s);
  igual(await versionDe(q), versionEn(actual));
  await entrarALosDos(q);
});

prueba('si al agregar ya hay otra versión publicada, se actualiza sola y termina de agregar', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p, { finanzas: datos });
  await tocar('Conocer Alimentación');
  await s.publicar(siguiente); // los archivos de la versión abierta ya no están en el servidor
  await tocar('Descargar');
  await p.locator('.aviso').filter({ hasText: 'Ya puedes abrir Alimentación' }).waitFor({ timeout: 15_000 });
  igual(await versionDe(p), versionEn(siguiente));
  igual((await guardado(p, 'ajustes')).modulos, DOS);
  const q = await abrirSinInternet(p, contexto, s);
  await dedos(q).tocar('Abrir Alimentación');
  await alimentacionAbierta(q);
});

prueba('con una versión nueva esperando, el módulo se agrega en esa y no en la que va de salida', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(conLosViejos);
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  await p.locator('.aviso').filter({ hasText: 'Ya puedes abrir Alimentación' }).waitFor({ timeout: 15_000 });
  igual(await versionDe(p), versionEn(siguiente));
  // Aunque la señal se vaya apenas lo dice, abre sin internet.
  const q = await abrirSinInternet(p, contexto, s);
  igual(await versionDe(q), versionEn(siguiente));
  await dedos(q).tocar('Abrir Alimentación');
  await alimentacionAbierta(q);
});

prueba('si llega una versión nueva mientras baja un módulo, el módulo queda en esa', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(conLosViejos);
  await tocar('Conocer Alimentación');
  s.falla = (x) => x.startsWith('modulos/alimentacion/') && 'espera';
  await tocar('Descargar');
  while (!s.esperan.length) await p.waitForTimeout(20);
  await buscarNueva(p);
  await p.waitForTimeout(500); // la nueva ya bajó lo suyo, y el módulo todavía viene en camino
  // Lo que se pida desde ahora se demora: si dijera «ya está» antes de tiempo, a la nueva le faltaría.
  const deAntes = s.esperan.splice(0);
  s.falla = (x) => x.startsWith('modulos/alimentacion/') && 'espera';
  const reloj = setInterval(() => s.esperan.length && setTimeout((l) => l.forEach((f) => f()), 1000, s.esperan.splice(0)), 20);
  for (const contestar of deAntes) contestar();
  await p.locator('.aviso').filter({ hasText: 'Ya puedes abrir Alimentación' }).waitFor({ timeout: 15_000 });
  const q = await abrirSinInternet(p, contexto, s);
  clearInterval(reloj);
  igual(await versionDe(q), versionEn(siguiente));
  await dedos(q).tocar('Abrir Alimentación');
  await alimentacionAbierta(q);
});

prueba('si la persona se fue a anotar algo, la app no se recarga sola, y al actualizar termina de agregar', { sinInternet: true, permitirErrores: true }, async ({ p, tocar, aviso, teclear, sinHoja }) => {
  const s = await abrir(p, { finanzas: datos });
  await s.publicar(siguiente); // agregar en la versión abierta ya no se puede: hay que poner la nueva
  s.falla = (x) => x.startsWith('assets/index-') && x.endsWith('.js') && 'espera';
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  while (!s.esperan.length) await p.waitForTimeout(20);
  await tocar('Cerrar');
  await sinHoja();
  await tocar('Abrir Finanzas');
  await tocar('Anotar');
  await teclear('7000');
  for (const contestar of s.esperan) contestar();
  s.falla = null;
  await aviso('Actualiza la app para terminar de descargarlo.');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  igual(await versionDe(p), versionEn(actual));
  await tocar('Actualizar');
  await p.locator('.aviso').filter({ hasText: 'Ya puedes abrir Alimentación' }).waitFor({ timeout: 15_000 });
  igual(await versionDe(p), versionEn(siguiente));
  igual((await guardado(p, 'ajustes')).modulos, DOS);
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  await s.cerrar();
});

prueba('al traer una copia en un celular nuevo se bajan sus módulos; si no hay internet, los datos quedan y se baja después', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p);
  const copia = { formato: 'copia-de-modulos', version: 2, creada: new Date().toISOString(), nombre: 'Lucía', modulos: DOS, datos: { finanzas: datos, alimentacion: comida } };
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  s.falla = (x) => x.startsWith('modulos/') && 'se corta';
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), tocar('Escoger el archivo')]);
  await selector.setFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(copia)) });
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length);
  await tocar('Ir a Inicio');
  await p.locator('#dato-finanzas', { hasText: 'Falta bajar' }).waitFor();
  await p.locator('#dato-alimentacion', { hasText: 'Falta bajar' }).waitFor();
  s.falla = null;
  await contexto.setOffline(true);
  await contexto.setOffline(false); // vuelve el internet
  await celda(p, 'finanzas').waitFor();
  await celda(p, 'alimentacion').waitFor();
  igual(await p.getByText('Falta bajar').count(), 0);
  await guardarApp(p);
  await entrarALosDos(await abrirSinInternet(p, contexto, s));
});

prueba('si falta un módulo y no hay internet, la app abre, lo dice y los datos siguen ahí', { sinInternet: true, permitirErrores: true }, async ({ p, contexto }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  cierto((await danar(p, /\/modulos\/finanzas\//)) > 0, 'no había nada que borrar');
  const q = await abrirSinInternet(p, contexto, s);
  await celda(q, 'alimentacion').waitFor();
  await q.locator('#dato-finanzas', { hasText: 'Falta bajar' }).waitFor();
  igual((await guardado(q, 'finanzas')).movimientos.length, datos.movimientos.length);
  await dedos(q).tocar('Abrir Finanzas');
  await q.getByText('Falta bajar Finanzas').waitFor();
  await dedos(q).tocar('Bajar');
  await dedos(q).aviso('No se pudo bajar.');
});

prueba('un módulo dañado en el celular se arregla solo', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  cierto((await danar(p, /\/modulos\/alimentacion\/.*\.js/, '<!doctype html>')) > 0, 'no había nada que dañar');
  await (await contexto.newCDPSession(p)).send('Network.clearBrowserCache'); // que no use una copia buena que tenga en la memoria
  await p.reload();
  await celda(p, 'finanzas').waitFor(); // lo demás abre
  await tocar('Abrir Alimentación');
  await tocar('Bajar');
  await p.reload();
  await celda(p, 'alimentacion').waitFor();
  igual((await guardado(p, 'alimentacion')).registros.length, comida.registros.length);
  await s.cerrar();
});

prueba('al quitar un módulo se bota lo que pesaba y quedan sus datos', { sinInternet: true }, async ({ p, contexto, tocar, aviso }) => {
  const s = await abrir(p, { finanzas: datos, alimentacion: comida });
  const guardados = async () => (await archivosGuardados(p)).filter((x) => x.includes('/modulos/alimentacion/')).length;
  const todos = listaDe(actual).alimentacion.length;
  await tocar('Ajustes');
  await tocar('Cómo funciona Alimentación');
  await tocar('Quitar este módulo');
  await aviso('Sus datos siguen guardados');
  igual(await guardados(), todos); // mientras se puede deshacer, no se bota
  await p.reload();
  while (await guardados()) await p.waitForTimeout(50);
  await celda(p, 'finanzas').waitFor();
  igual((await guardado(p, 'alimentacion')).registros.length, comida.registros.length);
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  await aviso('Ya puedes abrir Alimentación');
  igual(await guardados(), todos);
  await entrarALosDos(await abrirSinInternet(p, contexto, s));
});

prueba('si el celular está lleno lo dice y no deja nada a medias', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar, aviso }) => {
  const s = await abrir(p, { finanzas: datos });
  const cdp = await contexto.newCDPSession(p);
  const { usage } = await cdp.send('Storage.getUsageAndQuota', { origin: new URL(s.url).origin });
  await cdp.send('Storage.overrideQuotaForOrigin', { origin: new URL(s.url).origin, quotaSize: usage + 40_000 });
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  await aviso('el celular no tiene espacio');
  igual((await guardado(p, 'ajustes')).modulos, ['finanzas']);
  await cdp.send('Storage.overrideQuotaForOrigin', { origin: new URL(s.url).origin });
  await tocar('Descargar');
  await aviso('Ya puedes abrir Alimentación');
  await s.cerrar();
});

prueba('un módulo pesado no frena la app, y si se corta sigue donde iba', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar, aviso, teclear, sinHoja }) => {
  const s = await abrir(p, { finanzas: datos, cual: pesada });
  igual(s.pedidos.filter((x) => x.startsWith('modulos/alimentacion/')), []); // lo pesado no viene con la base
  // Unos llegan despacio y otros se quedan a medias: solo alcanzan a bajar algunas fotos.
  s.falla = (x) => PESADOS.includes(x) && (PESADOS.indexOf(x) % 2 ? 'despacio' : 'a medias');
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  await p.locator('.hoja').getByText('Descargando…').waitFor();
  // Mientras baja se puede usar lo demás.
  await tocar('Cerrar');
  await sinHoja();
  await tocar('Abrir Finanzas');
  await tocar('Anotar');
  await teclear('5000');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  const fotos = async () => (await archivosGuardados(p)).filter((x) => x.includes('.webp')).length;
  while ((await fotos()) < 3) await p.waitForTimeout(30);
  await p.reload(); // se cierra la app a mitad de camino
  await celda(p, 'finanzas').waitFor();
  const tenia = await fotos();
  cierto(tenia >= 3 && tenia < 8, `tenía ${tenia} de 8 fotos`);
  igual((await guardado(p, 'ajustes')).modulos, ['finanzas']);
  s.falla = null;
  s.pedidos.length = 0;
  await tocar('Conocer Alimentación');
  await tocar('Descargar');
  await aviso('Ya puedes abrir Alimentación');
  await tocar('Cerrar');
  await sinHoja();
  igual(s.pedidos.filter((x) => x.includes('.webp')).length, 8 - tenia, 'fotos que faltaban');
  // Una versión nueva no vuelve a bajar lo pesado que no cambió.
  await s.publicar(pesadaSiguiente);
  s.pedidos.length = 0;
  await buscarNueva(p);
  await p.locator('.version-nueva').waitFor();
  igual(s.pedidos.filter((x) => PESADOS.includes(x)), []);
  await Promise.all([p.waitForEvent('load'), tocar('Actualizar')]);
  await p.locator('.app').waitFor();
  const q = await abrirSinInternet(p, contexto, s);
  igual(await versionDe(q), versionEn(pesadaSiguiente));
  igual(await q.evaluate((urls) => Promise.all(urls.map((u) => fetch(u).then((r) => r.arrayBuffer()).then((b) => b.byteLength))), PESADOS), [3 * 1024 * 1024, ...Array(8).fill(256 * 1024)]);
  await dedos(q).tocar('Abrir Alimentación');
  await alimentacionAbierta(q);
  igual((await guardado(q, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
});

for (const como of ['ni mirar', 'ni abrir']) {
  const sinGuardarArchivos = (p) =>
    p.addInitScript((como) => {
      const no = () => {
        throw new DOMException('No se puede', 'SecurityError');
      };
      if (como === 'ni mirar') Object.defineProperty(window, 'caches', { get: no });
      else CacheStorage.prototype.open = async () => no();
    }, como);
  prueba(`si el navegador no deja guardar archivos (${como}), los módulos sirven con internet`, { antesDeAbrir: sinGuardarArchivos }, async ({ p, tocar, descargar }) => {
    await descargar('Alimentación');
    await p.reload();
    await tocar('Abrir Alimentación');
    await alimentacionAbierta(p);
  });
}

try {
  await correr();
} finally {
  await rm(temporales, { recursive: true, force: true });
}
