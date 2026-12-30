/*
 * En GitHub Pages la app vive en la carpeta /pagina/ de una dirección que comparte con Avocado y
 * Mis Finanzas: tiene que servir igual que en la raíz, sin estorbarles y sin que ellas la dañen.
 * Las pruebas con Mis Finanzas necesitan una copia de app-financiera al lado, o su ruta en
 * MIS_FINANZAS. A esa carpeta no le cambian nada.
 */
import { existsSync } from 'node:fs';
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { servir } from '../servidor.mjs';
import { ALIMENTOS, celda, cierto, correr, danar, guardado, guardarApp, HOY, igual, prueba, sembrar } from './ayuda.mjs';

const dist = process.env.CARPETA ?? 'dist';
const datos = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);
const vieja = process.env.MIS_FINANZAS ?? '../somoselcosmo/app-financiera';
const vecinas = { 'app-financiera': vieja };

/** Qué apps de esta dirección quedaron guardadas para abrir sin internet. */
const guardadas = (p) =>
  p.evaluate(async () => ({
    listas: [...new Set((await caches.keys()).map((c) => c.replace(/^.*\/(\w+)\/$/, '$1')))].sort(),
    registradas: (await navigator.serviceWorker.getRegistrations()).map((r) => new URL(r.scope).pathname).sort(),
  }));
const LAS_DOS = { listas: ['mis-finanzas-v1', 'pagina'], registradas: ['/app-financiera/', '/pagina/'] };

prueba('en /pagina/ abre, se puede instalar, y sin internet sirven los atajos', { sinInternet: true }, async ({ p, contexto }) => {
  const s = await servir(dist, 0, {});
  await p.goto(s.url); // sin la barra del final, como la escribe cualquiera
  await p.locator('.app').waitFor();
  igual(p.url(), `${s.url}/`);
  await sembrar(p, { finanzas: datos, alimentacion: comida });
  await guardarApp(p);
  await p.reload();
  const cdp = await contexto.newCDPSession(p);
  const { errors, url: donde, data } = await cdp.send('Page.getAppManifest');
  igual(errors, []);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  // La prueba corre en una ventana de incógnito, que nunca deja instalar.
  igual(installabilityErrors.map((e) => e.errorId).filter((e) => e !== 'in-incognito'), []);
  const m = JSON.parse(data);
  // Con un color fijo, la barra de abajo del celular sale clara en modo oscuro.
  igual(m.theme_color, undefined);
  const completa = (url) => new URL(url, donde).href;
  igual([completa(m.start_url), completa(m.scope)], [`${s.url}/`, `${s.url}/`]);
  for (const i of m.icons) igual((await contexto.request.get(completa(i.src))).status(), 200, i.src);
  // Los del iPhone: el primero va dentro de la página, y el otro es un archivo que sí está. Los dos se pueden pintar.
  const deIphone = await p.locator('link[rel=apple-touch-icon]').evaluateAll((l) =>
    Promise.all(l.map((e) => new Promise((bien) => Object.assign(new Image(), { onload: ({ target: i }) => bien([e.href.slice(0, 15), i.naturalWidth, i.naturalHeight]), onerror: () => bien([e.href, 'no abre']), src: e.href })))),
  );
  igual(deIphone, [['data:image/png;', 180, 180], [`${s.url}/iconos/iphone-180.png`.slice(0, 15), 180, 180]]);
  await s.cerrar();
  await contexto.setOffline(true);
  const [gasto, plato] = m.shortcuts.map((a) => completa(a.url));
  await p.goto(gasto);
  await p.getByLabel('Monto en pesos').waitFor();
  igual(p.url(), `${s.url}/`);
  await p.goto(plato);
  await p.getByRole('searchbox', { name: 'Buscar alimento' }).waitFor();
});

prueba('las reglas de seguridad también valen allá', { sinInternet: true, permitirErrores: true }, async ({ p }) => {
  const s = await servir(dist, 0, {});
  await p.goto(`${s.url}/`);
  await p.locator('.app').waitFor();
  const frenada = await p.evaluate(
    () => new Promise((bien) => {
      addEventListener('securitypolicyviolation', (e) => bien(e.effectiveDirective));
      fetch('https://example.com/').catch(() => {});
    }),
  );
  igual(frenada, 'connect-src');
  await s.cerrar();
});

if (existsSync(vieja)) {
  prueba('repararse no toca lo de Mis Finanzas', { sinInternet: true, permitirErrores: true }, async ({ p, contexto, tocar }) => {
    const s = await servir(dist, 0, vecinas);
    const otra = new URL('/app-financiera/', s.url).href;
    await p.goto(otra);
    await guardarApp(p);
    await p.evaluate((d) => localStorage.setItem('mis-finanzas-v1', d), JSON.stringify(datos));
    await p.goto(`${s.url}/`);
    await p.locator('.app').waitFor();
    await sembrar(p, { finanzas: datos });
    await guardarApp(p);
    igual(await guardadas(p), LAS_DOS);
    // Se daña a propósito el programa que quedó guardado en el celular.
    igual(await danar(p, /assets\/index-.*\.js/, '<!doctype html>'), 1);
    await p.reload();
    await Promise.all([p.waitForEvent('load'), tocar('Bajar otra vez')]);
    await celda(p, 'finanzas').waitFor();
    await guardarApp(p);
    igual(await guardadas(p), LAS_DOS);
    igual(await p.evaluate(() => localStorage.getItem('mis-finanzas-v1')), JSON.stringify(datos));
    await s.cerrar();
    await contexto.setOffline(true);
    for (const cual of [otra, `${s.url}/`]) igual((await p.goto(cual)).status(), 200, cual);
  });

  prueba('si Mis Finanzas borra lo que la app guardó para abrir sin internet, la app lo repone', { sinInternet: true }, async ({ p, contexto }) => {
    const s = await servir(dist, 0, vecinas);
    await p.goto(`${s.url}/`);
    await p.locator('.app').waitFor();
    await sembrar(p, { finanzas: datos, alimentacion: comida });
    await guardarApp(p);
    await p.goto(new URL('/app-financiera/', s.url).href);
    await guardarApp(p);
    igual((await guardadas(p)).listas, ['mis-finanzas-v1'], 'Mis Finanzas ya no borra lo de las demás');
    // Al abrirla se da cuenta y lo vuelve a guardar.
    await p.goto(`${s.url}/`);
    await celda(p, 'finanzas').waitFor();
    await guardarApp(p);
    igual(await guardadas(p), LAS_DOS);
    igual(await p.locator('.version-nueva').count(), 0);
    await s.cerrar();
    await contexto.setOffline(true);
    await p.goto(`${s.url}/`);
    await celda(p, 'alimentacion').waitFor();
    igual([(await guardado(p, 'finanzas')).movimientos.length, (await guardado(p, 'alimentacion')).registros.length], [datos.movimientos.length, comida.registros.length]);
    cierto(await p.evaluate(() => document.fonts.check('700 16px "Nunito App"')), 'falta la letra');
  });
} else {
  console.log(`No está ${vieja}: las pruebas con Mis Finanzas se saltan.`);
}

await correr();
