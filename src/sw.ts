/// <reference lib="webworker" />
/*
 * La parte de la app que trabaja sin internet. Guarda la base y los módulos agregados, todos de la
 * misma versión: si falta un solo archivo, la versión nueva no entra y el celular sigue con la que tenía.
 */
import { cambiarCajones, leerCajon } from './base/almacen';
import { alDespertar, CAJON_AVISO, ETIQUETA, leerAviso, loQueSeAvisa, paraMostrar } from './base/avisoDelDia';
import { ABRE, RECIBE, recibir } from './base/recibido';
import { claveDe, completar, conTurno, loQueHay, lugarDe, pausa, type Archivo } from './base/bajar';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: Archivo[] };

const DIRECCION = self.registration.scope;
/** Todos los archivos de esta versión, con su huella y su paquete. La lista la escribe vite.config.ts. */
const TODOS = self.__WB_MANIFEST.filter((a) => a.huella);
const POR_DIRECCION = new Map(TODOS.map((a) => [new URL(a.url, DIRECCION).href, a]));
const PAGINA = new URL('index.html', DIRECCION).href;
const moduloDe = (url: string) => url.match(/^modulos\/([\w-]+)\//)?.[1];

const MODULOS = [...new Set(TODOS.map((a) => moduloDe(a.url)))].filter((id) => id !== undefined);

/** Los módulos agregados. Si no se puede leer cuáles son, todos: mejor que sobre a que falte. */
const agregados = () =>
  leerCajon('ajustes').then(
    (r) => (r?.valor as { modulos?: string[] } | undefined)?.modulos ?? [],
    () => MODULOS,
  );

/** Baja lo que falte de lo que este celular necesita: la base y los módulos agregados. */
async function bajarTodo() {
  const suyos = await agregados();
  const hacenFalta = TODOS.filter((a) => {
    const id = moduloDe(a.url);
    return !id || suyos.includes(id);
  });
  await completar(hacenFalta, DIRECCION);
}

/** Bota lo de versiones anteriores y lo de los módulos que se quitaron. Los datos no viven aquí. */
async function botarLoQueSobra() {
  // Lo que no es de esta versión puede ser de la que viene: esa limpia cuando entre.
  if (self.registration.installing || self.registration.waiting) return;
  const suyos = await agregados();
  for (const lugar of await caches.keys()) {
    if (!lugar.endsWith(DIRECCION)) continue; // es de otra app
    const archivos = TODOS.filter((a) => lugarDe(a, DIRECCION) === lugar);
    const id = moduloDe(archivos[0]?.url ?? '');
    if (archivos.length && (!id || suyos.includes(id))) continue;
    // Uno completo que no está agregado es que se quitó. Uno a medias es que se cortó al bajarlo: se deja, para seguir.
    const hay = archivos.length && (await loQueHay(lugar)).size;
    if (!hay || hay === archivos.length) await caches.delete(lugar);
  }
}

/**
 * Espera a que la app esté abierta. Si una versión nueva termina de entrar justo cuando la app se está
 * abriendo otra vez, Chrome puede dejar esa pantalla en blanco. Si en medio minuto nadie la abre, entra.
 */
async function conLaAppAbierta() {
  const abierta = () =>
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(
      (l) => l.some((c) => c.url.startsWith(DIRECCION)),
      () => true,
    );
  for (let i = 0; i < 60 && self.registration.active && !(await abierta()); i++) await new Promise((seguir) => setTimeout(seguir, 500));
}

self.addEventListener('install', (e) => {
  const entrar = async () => {
    await bajarTodo();
    await conLaAppAbierta();
    // Mientras tanto pudo agregarse un módulo. Se mira con el turno en la mano: el que se agregue después ya
    // ve esta versión y se pone en ella. Así, a ninguna le falta lo que la app dijo que ya estaba.
    await conTurno(DIRECCION, bajarTodo);
  };
  e.waitUntil(entrar());
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('message', (e) => {
  // Antes de entrar se vuelve a mirar: pudo agregarse un módulo después de bajar esta versión.
  if (e.data?.type === 'SKIP_WAITING') e.waitUntil(bajarTodo().then(() => self.skipWaiting()));
  if (e.data?.type === 'COMPLETAR') e.waitUntil(bajarTodo().then(() => conTurno(DIRECCION, botarLoQueSobra)));
});

// ---------- El aviso de una vez al día ----------

const lasAbiertas = async () => (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter((c) => c.url.startsWith(DIRECCION));

/** El celular despertó la app: si hay algo que decir, lo dice. Si la persona la está mirando, no hace falta. */
async function avisar() {
  const [ahora, aviso] = [new Date(), leerAviso((await leerCajon(CAJON_AVISO))?.valor)];
  if (!aviso.prendido) return;
  const mirando = (await lasAbiertas()).some((c) => c.visibilityState === 'visible');
  let dicho = mirando ? undefined : loQueSeAvisa(aviso, ahora);
  // Sin permiso, no se muestra: queda anotado que despertó, y nada más.
  if (dicho) await self.registration.showNotification(dicho.titulo, paraMostrar(dicho, 'almanaque')).catch(() => (dicho = undefined));
  await cambiarCajones([CAJON_AVISO], (g) => ({ [CAJON_AVISO]: alDespertar(leerAviso(g[CAJON_AVISO]), ahora, dicho) }));
}
self.addEventListener('periodicsync', (e) => {
  // Todavía no está en los tipos del navegador.
  const despierta = e as ExtendableEvent & { tag: string };
  if (despierta.tag === ETIQUETA) despierta.waitUntil(avisar());
});

self.addEventListener('notificationclick', (e) => {
  const { ver } = e.notification.data as { ver: string };
  e.notification.close();
  const abrir = async () => {
    const [una] = await lasAbiertas();
    if (!una) return void (await self.clients.openWindow(`${DIRECCION}?ver=${ver}`));
    await una.focus();
    una.postMessage({ ver });
  };
  e.waitUntil(abrir());
});

/** Lugares que no contestaron. Por ellos no se vuelve a esperar con cada archivo. */
const callados = new Set<string>();

/** Lo guardado. Si no está, por internet; y si no contesta, lo que llegue primero. */
async function responder(request: Request, a: Archivo) {
  const lugar = lugarDe(a, DIRECCION);
  const guardado = caches
    .open(lugar)
    .then((g) => g.match(claveDe(a, DIRECCION)))
    .then((r) => {
      callados.delete(lugar);
      return r ?? Promise.reject(new Error(`No está guardado ${a.url}`));
    });
  const r = await Promise.race([guardado, pausa(callados.has(lugar) ? 0 : 4000)]).catch(() => null);
  if (r) return r;
  if (r === undefined) callados.add(lugar); // se acabó el tiempo y no contestó
  return Promise.any([guardado, fetch(request)]);
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  // Una copia que se mandó desde Archivos o Drive, con «Compartir».
  if (request.method === 'POST' && request.url === `${DIRECCION}${RECIBE}`) {
    const abrir = () => Response.redirect(`${DIRECCION}?abrir=${ABRE}`, 303);
    return e.respondWith(recibir(request).then(abrir, abrir));
  }
  if (request.method !== 'GET') return;
  const esLaApp = request.mode === 'navigate' && [DIRECCION, PAGINA].includes(request.url.split(/[?#]/)[0]);
  const a = POR_DIRECCION.get(esLaApp ? PAGINA : request.url);
  if (a) e.respondWith(responder(request, a)); // lo que no es de esta versión lo responde el servidor
});
