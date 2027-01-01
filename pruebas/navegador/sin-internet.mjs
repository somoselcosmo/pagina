/*
 * La app tiene que abrir y guardar sin internet, avisar cuando hay una versión nueva sin
 * recargarse sola, y poderse instalar.
 */
import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud } from '../ejemplo.mjs';
import { servir } from '../servidor.mjs';
import { ALIMENTOS, celda, cierto, correr, guardado, guardarApp, HOY, igual, prueba, sembrar, texto } from './ayuda.mjs';

const datos = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);
const mercado = ejemploMercado(HOY);
const habitos = ejemploHabitos(HOY);
const animo = ejemploAnimo(HOY);
const casa = ejemploCasa(HOY);
const almanaque = ejemploAlmanaque(HOY);
const estanteria = ejemploEstanteria(HOY);
const salud = ejemploSalud(HOY);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';

const huellaDe = (cuerpo) => createHash('sha256').update(cuerpo).digest('hex');
/** Anota en sw.js que un archivo cambió. */
async function cambiarHuella(carpeta, url, nueva) {
  const sw = join(carpeta, 'sw.js');
  const eran = await readFile(sw, 'utf8');
  const quedo = eran.replace(new RegExp(`("huella":")\\w+("[^{}]*"url":"${url.replace('.', '\\.')}")`), `$1${nueva}$2`).replace(/data-version=\\"\w+\\"/, 'data-version=\\"otra\\"');
  cierto(eran !== quedo, 'no se pudo publicar otra versión');
  await writeFile(sw, quedo);
}

/** Un sitio propio para la prueba, que se puede apagar o cambiar de versión. */
async function sitioPropio() {
  const carpeta = await mkdtemp(join(tmpdir(), 'app-de-modulos-'));
  await cp('dist', carpeta, { recursive: true });
  const sitio = await servir(carpeta);
  /** Publica otra versión: la misma, con una marca para reconocerla. */
  const publicarOtra = async () => {
    const pagina = join(carpeta, 'index.html');
    await writeFile(pagina, (await readFile(pagina, 'utf8')).replace(/data-version="\w+"/, 'data-version="otra"').replace('</head>', '<meta name="es-la-nueva" content="si"></head>'));
    await cambiarHuella(carpeta, 'index.html', huellaDe(await readFile(pagina)));
  };
  return { ...sitio, carpeta, publicarOtra, borrar: () => rm(carpeta, { recursive: true, force: true }) };
}

prueba('sin internet abre, anota, agrega módulos y guarda la copia', { sinInternet: true }, async ({ p, contexto, tocar, teclear, sinHoja, aviso }) => {
  const s = await sitioPropio();
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  await sembrar(p, { finanzas: datos, alimentacion: comida, mercado, habitos, animo, casa, almanaque, estanteria, salud });
  await guardarApp(p);
  // Sin internet de verdad: el sitio ya no existe.
  await s.cerrar();
  await contexto.setOffline(true);
  const fallaron = [];
  p.on('requestfailed', (r) => fallaron.push(r.url()));
  await p.goto(`${s.url}/?abrir=anotar`);
  await teclear('5000');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await aviso('Gasto anotado');
  await sinHoja();
  await p.goto(`${s.url}/`);
  await tocar('Abrir Finanzas');
  await p.locator('.fila').first().waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  cierto(await p.evaluate(() => document.fonts.check('700 16px "Nunito App"') && [...document.fonts].some((f) => f.status === 'loaded')), 'la letra no quedó guardada');
  await tocar('Volver a Inicio');
  await tocar('Ajustes');
  await tocar('Cómo funciona Finanzas');
  await tocar('Quitar este módulo');
  await sinHoja();
  await tocar('Cómo funciona Finanzas');
  // Se acaba de quitar y todavía está guardado: vuelve aunque no haya internet, y lo dice.
  await p.getByText('No hay internet, y hace falta para descargarlo.').waitFor();
  await tocar('Descargar');
  await aviso('Ya puedes abrir Finanzas'); // lo dice cuando ya quedó guardado
  // La lista de alimentos también quedó guardada.
  await p.goto(`${s.url}/?abrir=comida`);
  await p.getByRole('searchbox', { name: 'Buscar alimento' }).fill('ajiaco');
  await p.locator('.boton-rapido').first().tap();
  await aviso(/^Ajiaco.*: agregado /);
  cierto(await p.evaluate(() => [...document.fonts].some((f) => f.family === 'Nunito' && f.status === 'loaded')), 'la letra de Avocado no quedó guardada');
  await tocar('Listo');
  await p.goBack();
  await celda(p, 'alimentacion').waitFor();
  // Mercado se usa en la tienda, donde a veces no hay señal.
  await p.goto(`${s.url}/?abrir=mercado`);
  await p.getByRole('textbox', { name: 'Qué falta' }).fill('2 libras de panela');
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  await p.goBack();
  await sinHoja();
  await p.getByRole('checkbox', { name: 'Tomate' }).tap();
  await tocar('Terminar');
  await tocar('Guardar y anotar el gasto');
  await aviso('Compra guardada. El gasto quedó en Finanzas');
  await sinHoja();
  await p.goto(`${s.url}/?abrir=habito`);
  await p.getByRole('textbox', { name: 'Qué quieres hacer' }).fill('meditar');
  await tocar('Sembrar');
  await sinHoja();
  await p.getByRole('checkbox', { name: /^Meditar/ }).tap();
  await p.getByRole('checkbox', { name: /^Meditar/, checked: true }).waitFor();
  await tocar('Volver a Inicio');
  await tocar('Abrir Ánimo');
  await p.locator('.a-cielo').tap();
  await tocar('Guardar');
  await aviso('Guardado');
  await tocar('Volver a Inicio');
  await tocar('Abrir Casa');
  await p.getByRole('button', { name: /^Tanque\./ }).tap();
  await tocar('Ya lo hice');
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  await tocar(/^¿Costó algo\?/);
  await tocar('Listo');
  await tocar('Guardar');
  await aviso('Guardado. El gasto quedó en Finanzas');
  await sinHoja();
  await tocar('Volver');
  await tocar('Abrir Almanaque');
  await tocar('Anotar');
  await p.getByLabel('Qué vas a anotar').fill('Llevar el carro al taller mañana a las 8');
  await tocar('Guardar');
  await aviso('Quedó para mañana');
  await sinHoja();
  igual(await p.evaluate(() => ['Almanaque', 'Lapiz'].map((l) => [...document.fonts].some((f) => f.family === l && f.status === 'loaded'))), [true, true], 'las letras de Almanaque no quedaron guardadas');
  await tocar('Volver');
  await tocar('Abrir Estantería');
  await tocar('Agregar');
  await p.getByLabel('¿Cómo se llama?').fill('La vorágine, otra vez');
  await tocar('Ponerlo');
  await aviso('Quedó en la repisa de arriba');
  await sinHoja();
  igual(await p.evaluate(() => ['Lomo', 'A mano'].map((l) => [...document.fonts].some((f) => f.family === l && f.status === 'loaded'))), [true, true], 'las letras de los títulos no quedaron guardadas');
  await tocar('Volver');
  await tocar('Abrir Salud');
  await tocar('Anotar');
  await p.getByRole('textbox', { name: '¿Qué ejercicio hiciste?' }).fill('caminé 30 minutos');
  await tocar('Guardar');
  await aviso('Quedó anotado: Caminar');
  cierto(await p.evaluate(() => [...document.fonts].some((f) => f.family === 'Archivo App' && f.status === 'loaded')), 'la letra de Salud no quedó guardada');
  await tocar('Médico');
  await tocar('Otra cita');
  await p.getByLabel('Con quién y cuándo').fill('odontología mañana a las 3');
  await tocar('Guardar');
  await aviso('Cita anotada');
  await sinHoja();
  await tocar('Volver');
  await tocar('Volver');
  await tocar('Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  const copia = JSON.parse(await readFile(await bajada.path(), 'utf8')).datos;
  igual([copia.finanzas.movimientos.length, copia.alimentacion.registros.length], [datos.movimientos.length + 3, comida.registros.length + 1]);
  igual([copia.mercado.compras.length, copia.mercado.cosas.filter((c) => c.lista).length], [mercado.compras.length + 1, 12]);
  igual([copia.habitos.habitos.length, copia.habitos.habitos.at(-1).hechos], [habitos.habitos.length + 1, { [HOY]: 1 }]);
  igual(copia.animo.marcas.length, animo.marcas.length + 1);
  igual(copia.casa.tareas[0].veces.length, casa.tareas[0].veces.length + 1);
  igual(copia.almanaque.notas.length, almanaque.notas.length + 1);
  igual(copia.estanteria.cosas.length, estanteria.cosas.length + 1);
  igual([copia.salud.movs.length, copia.salud.citas.length], [salud.movs.length + 1, salud.citas.length + 1]);
  igual(fallaron, [], 'pidió cosas a internet');
  await s.borrar();
});

prueba('una versión nueva se avisa, no se recarga sola y no pierde nada', { sinInternet: true }, async ({ p, tocar, teclear, sinHoja }) => {
  const s = await sitioPropio();
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  await sembrar(p, { finanzas: datos });
  await guardarApp(p);
  await p.reload();
  await tocar('Anotar');
  await teclear('45000');
  /** A qué altura va cada cosa de la pantalla, sin contar el aviso. */
  const sitios = () => p.evaluate(() => [...document.querySelectorAll('.pantalla :is(h1, h2, p, button)')]
    .filter((e) => !e.closest('.version-nueva')).map((e) => `${e.textContent} en ${Math.round(e.getBoundingClientRect().top)}`));
  const antes = await sitios();
  cierto(antes.length > 10);
  await s.publicarOtra(); // mientras la persona está anotando
  await p.evaluate(async () => (await navigator.serviceWorker.ready).update());
  await p.locator('.version-nueva').waitFor();
  igual(await sitios(), antes, 'el aviso corrió la pantalla');
  igual(await p.getByLabel('Monto en pesos').inputValue(), '45.000', 'se perdió lo que se estaba escribiendo');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await sinHoja();
  igual(await p.locator('meta[name=es-la-nueva]').count(), 0);
  await Promise.all([p.waitForEvent('load'), tocar('Actualizar')]);
  await p.locator('.app').waitFor();
  igual(await p.locator('meta[name=es-la-nueva]').count(), 1, 'no quedó la versión nueva');
  igual(await p.locator('.version-nueva').count(), 0);
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  await s.cerrar();
  await s.borrar();
});

prueba('si la app no puede seguir, su botón trae la versión nueva', { sinInternet: true, permitirErrores: true }, async ({ p, tocar }) => {
  const s = await sitioPropio();
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  await sembrar(p, { finanzas: { version: 7 } });
  await guardarApp(p);
  await p.reload();
  await p.getByText('Falta actualizar la app').waitFor();
  // Sin una versión nueva publicada, sigue igual y no toca los datos.
  await Promise.all([p.waitForEvent('load'), tocar('Actualizar la app')]);
  await p.getByText('Falta actualizar la app').waitFor();
  await s.publicarOtra();
  await Promise.all([p.waitForEvent('load'), tocar('Actualizar la app')]);
  await p.getByText('Falta actualizar la app').waitFor();
  igual(await p.locator('meta[name=es-la-nueva]').count(), 1, 'no quedó la versión nueva');
  igual(await guardado(p, 'finanzas'), { version: 7 });
  await s.cerrar();
  await s.borrar();
});

prueba('si el programa no bajó completo no queda en blanco, y se puede bajar otra vez', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
  const s = await sitioPropio();
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  await sembrar(p, { finanzas: datos });
  await guardarApp(p);
  // Se daña a propósito el archivo que quedó guardado en el celular.
  const danados = await p.evaluate(async () => {
    let n = 0;
    for (const nombre of await caches.keys()) {
      const guardado = await caches.open(nombre);
      for (const pedido of await guardado.keys()) {
        if (!/\/assets\/index-.*\.js/.test(pedido.url)) continue;
        await guardado.put(pedido, new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }));
        n++;
      }
    }
    return n;
  });
  igual(danados, 1);
  await contexto.setOffline(true);
  await p.reload();
  await p.getByText('La app no bajó completa').waitFor();
  igual(await p.getByText('Abriendo…').count(), 0);
  await tocar('Bajar otra vez');
  await p.getByText('Todavía no hay internet.').waitFor();
  await contexto.setOffline(false);
  await Promise.all([p.waitForEvent('load'), tocar('Bajar otra vez')]);
  await celda(p, 'finanzas').waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length);
  await s.cerrar();
  await s.borrar();
});

prueba('con mala señal dice «Abriendo…» mientras baja, en vez de quedar en blanco', {}, async ({ p }) => {
  let soltar;
  const llego = new Promise((bien) => (soltar = bien));
  await p.route(/assets\/index-.*\.js$/, async (r) => {
    await llego;
    await r.continue();
  });
  await p.reload({ waitUntil: 'commit' });
  await p.waitForFunction(() => {
    const e = document.querySelector('.abriendo');
    return e && getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().height > 0;
  });
  soltar();
  await p.locator('.app').waitFor();
  igual(await p.getByText('Abriendo…').count(), 0);
});

prueba('si falta un archivo al publicar, el celular se queda con la versión que tenía', { sinInternet: true, permitirErrores: true }, async ({ p }) => {
  const s = await sitioPropio();
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  await guardarApp(p);
  await s.publicarOtra();
  await rm(join(s.carpeta, 'arranque.js'));
  await cambiarHuella(s.carpeta, 'arranque.js', huellaDe('otro'));
  await p.evaluate(async () => (await navigator.serviceWorker.ready).update().catch(() => {}));
  await p.waitForTimeout(600);
  igual(await p.locator('.version-nueva').count(), 0);
  await p.reload();
  await p.getByText('¿Por dónde quieres empezar?').waitFor();
  igual(await p.locator('meta[name=es-la-nueva]').count(), 0);
  await s.cerrar();
  await s.borrar();
});

prueba('cumple lo que pide el celular para instalarla', { sinInternet: true }, async ({ p, contexto, url }) => {
  await guardarApp(p);
  await p.reload();
  const cdp = await contexto.newCDPSession(p);
  const { errors, url: donde } = await cdp.send('Page.getAppManifest');
  igual(errors, []);
  igual(donde, `${url}/manifest.webmanifest`);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // La prueba corre en una ventana de incógnito, que nunca deja instalar.
  igual(installabilityErrors.map((e) => e.errorId).filter((e) => e !== 'in-incognito'), []);
  const m = await (await contexto.request.get(donde)).json();
  for (const i of [...m.icons, ...m.shortcuts.flatMap((x) => x.icons)]) {
    const r = await contexto.request.get(`${url}/${i.src}`);
    igual(r.headers()['content-type'], 'image/png', i.src);
    const png = await r.body();
    igual(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes, i.src);
  }
});

prueba('en Android ofrece instalarla con un botón', {}, async ({ p, tocar }) => {
  igual(await p.getByText('Instálala antes de anotar').count(), 0);
  await p.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => { window.pidio = true; };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
    window.freno = e.defaultPrevented;
  });
  await p.getByText('Instálala antes de anotar').waitFor();
  await tocar('Instalar');
  await p.getByText('Instálala antes de anotar').waitFor({ state: 'detached' });
  igual(await p.evaluate(() => [window.pidio, window.freno]), [true, true]);
});

prueba('en iPhone explica los pasos, y si se cierra no vuelve a salir', { agente: IPHONE }, async ({ p, boton }) => {
  const nota = p.getByRole('region', { name: 'Instalar la app' });
  cierto(/Compartir/.test(await texto(nota)), 'no explica los pasos');
  await nota.getByRole('button').last().tap();
  igual(await nota.count(), 0);
  await p.reload();
  await p.locator('.app').waitFor();
  igual(await nota.count(), 0);
  await boton('Ajustes').tap();
  cierto(/Compartir/.test(await texto(p.locator('main'))), 'los pasos no quedaron en Ajustes');
});

await correr({ aLaVez: 5 });
