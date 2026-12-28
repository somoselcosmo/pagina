import { useSyncExternalStore } from 'react';
import { esModulo, type IdModulo } from '../modulos/catalogo';
import { NoBajo } from './bajar';

/** Con mala señal no se espera más. */
const ESPERA_MS = 6000;
/** Cada cuánto se busca una versión nueva, como mucho, si la app sigue abierta. */
const CADA_MS = 60 * 60 * 1000;

let hayNueva = false;
const oyentes = new Set<() => void>();
const recargar = () => location.reload();

/**
 * Prepara la app para funcionar sin internet y avisa cuando una versión nueva queda lista para entrar,
 * aunque ya viniera bajando cuando se abrió la app.
 */
export async function vigilarVersiones() {
  if (!import.meta.env.PROD || !navigator.serviceWorker) return; // con `npm run dev` no hay
  if (document.readyState !== 'complete') await new Promise((lista) => window.addEventListener('load', lista, { once: true }));
  const registro = await navigator.serviceWorker.register('./sw.js');
  // En GitHub Pages, Mis Finanzas borra al instalarse lo que las demás apps tenían guardado.
  registro.active?.postMessage({ type: 'COMPLETAR' });

  const mirar = () => {
    registro.installing?.addEventListener('statechange', mirar);
    if (!registro.waiting || !registro.active) return; // en la primera visita no hay nada que avisar
    registro.waiting.postMessage({ type: 'COMPLETAR' });
    // Entra cuando la persona lo pida, aquí o en otra ventana. Lo de esta deja de estar guardado.
    navigator.serviceWorker.addEventListener('controllerchange', recargar);
    hayNueva = true;
    for (const avisar of oyentes) avisar();
  };
  registro.addEventListener('updatefound', mirar);
  mirar();

  let ultima = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - ultima < CADA_MS) return;
    ultima = Date.now();
    registro.update().catch(() => {}); // sin internet: se intenta después
  });
}

export const useHayNueva = () =>
  useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => hayNueva,
  );

/** Espera a que una versión llegue a donde se dice. Si no llega, no se espera más de `ms`. */
const llegarA = (cual: ServiceWorker, estados: ServiceWorkerState[], ms: number) =>
  new Promise<void>((lista) => {
    const mirar = () => estados.includes(cual.state) && lista();
    cual.addEventListener('statechange', mirar);
    mirar();
    window.setTimeout(lista, ms);
  });

/** Busca la versión más nueva y la baja. Devuelve la que quedó lista para entrar, si hay. */
async function traerNueva(ms: number) {
  const registro = await navigator.serviceWorker?.getRegistration();
  await registro?.update().catch(() => {}); // sin internet sirve la que ya esté bajada
  if (!registro?.active) return null; // primera visita: la que está abierta es la única
  if (registro.installing) await llegarA(registro.installing, ['installed', 'redundant'], ms);
  return registro.waiting;
}

async function abrir(nueva: ServiceWorker | null) {
  for (let cual = nueva; cual; ) {
    cual.postMessage({ type: 'SKIP_WAITING' });
    await llegarA(cual, ['activated', 'redundant'], ESPERA_MS);
    // Si justo la reemplazó otra más nueva, se sigue con esa.
    const otra = (await navigator.serviceWorker.getRegistration())?.waiting;
    cual = cual.state === 'redundant' && otra ? otra : null;
  }
  recargar();
}
/** Pone la que está lista para entrar y vuelve a abrir la app. */
export const ponerLaNueva = async () => abrir((await navigator.serviceWorker.getRegistration())?.waiting ?? null);

/**
 * Busca la versión más nueva de la app, la pone y vuelve a abrir. Es para cuando la app no
 * puede seguir como está; si no hay otra, abre otra vez la que hay.
 */
export const abrirLaMasNueva = async () => abrir(await traerNueva(ESPERA_MS));

/** Si hay una versión lista para entrar, le pide que baje lo que le falte de los módulos agregados. */
export async function completarLaNueva() {
  (await navigator.serviceWorker?.getRegistration())?.waiting?.postMessage({ type: 'COMPLETAR' });
}

const PENDIENTE = 'agregar';

/** El módulo que se estaba agregando cuando la app se abrió otra vez, si hay. */
export function pendiente(): IdModulo | null {
  try {
    const id = sessionStorage.getItem(PENDIENTE);
    return esModulo(id) ? id : null;
  } catch {
    return null; // el navegador no deja guardar nada
  }
}
export function tomarPendiente() {
  const id = pendiente();
  if (id) sessionStorage.removeItem(PENDIENTE);
  return id;
}

/** Si ya hay otra versión bajada o bajando. */
export async function hayOtraVersion() {
  const registro = await navigator.serviceWorker?.getRegistration();
  return !!registro?.active && !!(registro.waiting || registro.installing);
}

/**
 * Un módulo se agrega siempre en la versión más nueva: así no queda en una que ya va de salida. Si hay
 * otra, la pone y al abrir sigue agregándolo; si no hay, no hace nada, a menos que haya que `recargar`.
 */
export async function actualizarYSeguir(id: IdModulo, { sigueAqui, recargar }: { sigueAqui: () => boolean; recargar: boolean }) {
  const nueva = await traerNueva(60_000);
  if (!nueva && !recargar) return;
  sessionStorage.setItem(PENDIENTE, id);
  // Si ya está en otra cosa no se recarga: perdería lo que esté escribiendo.
  if (!sigueAqui()) throw new NoBajo('Hay una versión nueva. Actualiza la app para terminar de descargarlo.');
  await abrir(nueva);
  await new Promise(() => {}); // la página ya se está abriendo otra vez
}
