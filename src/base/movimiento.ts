import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import encima from '../estilos/encima.css?inline';
import { yaSeVioVolver } from './atras';

/*
 * Lo que el movimiento de la app necesita y el CSS no puede hacer solo. Todo lo demás, con sus
 * tiempos, está en src/estilos/movimiento.css.
 */

/** La persona pidió en su celular que las cosas no se muevan. */
export const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Si el celular sabe pasar de una pantalla a otra mostrando las dos a la vez. En las pruebas sin navegador no hay pantalla. */
const sabePasar = () => typeof document !== 'undefined' && 'startViewTransition' in document;
if (sabePasar()) {
  const estilos = new CSSStyleSheet();
  estilos.replaceSync(encima);
  document.adoptedStyleSheets.push(estilos);
}

interface Paso {
  va: 'entra' | 'vuelve';
  /** El alto de la pantalla donde se tocó: de ahí sale lo que se abre. Al volver se sabe solo. */
  toque?: string;
  /** Dónde está el dibujo del módulo antes y después del cambio. Si falta en uno de los dos, no viaja. */
  dibujo?: { antes: string; despues: string };
}

/** Uno que está, pero escondido, no cuenta. */
const buscar = (cual: string | undefined) => {
  const e = cual ? document.querySelector<HTMLElement>(cual) : null;
  return e?.getClientRects().length ? e : null;
};

/** El dibujo que viaja, uno a la vez. Se llama igual antes y después: así el navegador sabe que es el mismo. */
let viajero: HTMLElement | null = null;
function nombrar(e: HTMLElement | null) {
  viajero?.style.removeProperty('view-transition-name');
  viajero = e;
  viajero?.style.setProperty('view-transition-name', 'dibujo');
}

/** Lo que se está moviendo ahí y se va a acabar. Lo que se mueve siempre, como la ropa colgada de La casa, no tiene final. */
const conFinal = (e: Element) => e.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().endTime !== Infinity);

/** Un toque tan seguido es un toque doble: no toca lo que se acaba de abrir. */
const TOQUE_DOBLE_MS = 200;
let ultimo: ViewTransition | undefined;

/**
 * Entra a un módulo encima de lo que estaba, o vuelve a lo de abajo. `cambiar` hace el cambio de pantalla, y recibe
 * si ya se ve moverse por acá: si el celular no sabe hacerlo, la pantalla se mueve con sus propios estilos.
 */
export function pasarEncima(cambiar: (yaSeMueve: boolean) => void, { va, toque = '50%', dibujo }: Paso) {
  if (sinMovimiento() || yaSeVioVolver() || !sabePasar()) return cambiar(yaSeVioVolver());
  const raiz = document.documentElement;
  raiz.dataset.pasa = va;
  raiz.style.setProperty('--toque', toque);
  const sale = buscar(dibujo?.antes);
  nombrar(sale);
  const paso = document.startViewTransition(() => {
    flushSync(() => cambiar(true));
    const llega = buscar(dibujo?.despues);
    nombrar(sale && llega);
    // Llega como estaba: su contorno no se vuelve a pintar.
    if (viajero) for (const a of conFinal(viajero)) a.finish();
    const tarjeta = va === 'vuelve' && llega?.closest('.tarjeta, .celda')?.getBoundingClientRect();
    if (tarjeta) raiz.style.setProperty('--toque', `${Math.round(tarjeta.top + tarjeta.height / 2)}px`);
  });
  ultimo = paso;
  // Mientras pasa, el navegador no deja tocar la pantalla. Quien ya sabe a dónde va no espera: su toque la acaba de pasar.
  let desde = Infinity;
  const apurar = (e: PointerEvent) => {
    if (e.timeStamp - desde > TOQUE_DOBLE_MS) paso.skipTransition();
  };
  document.addEventListener('pointerdown', apurar);
  // Si no se alcanza a ver (otra empezó encima, o la app no está a la vista), el cambio se hace igual.
  paso.ready.then(() => (desde = performance.now())).catch(() => {});
  paso.finished.catch(() => {}).finally(() => {
    document.removeEventListener('pointerdown', apurar);
    if (ultimo !== paso) return;
    nombrar(null);
    delete raiz.dataset.pasa;
  });
}

/** De cada cosa que va de salida, su copia: si se cierran dos a la vez, cada una sale en su lugar. */
const copias = new WeakMap<Element, Element>();

/**
 * React quita de una vez lo que se cierra. Para que se vea salir, en su lugar queda por un momento una
 * copia con la clase «saliendo», que no se puede tocar ni leer. Hay que llamarla cuando `el` todavía está puesto.
 */
export function despedir(el: HTMLElement) {
  if (sinMovimiento()) return;
  const debajo = el.previousElementSibling;
  const sitio = el.parentElement!;
  const copia = el.cloneNode(true) as HTMLElement;
  copia.style.setProperty('--alto-entero', `${el.offsetHeight}px`);
  // Un lienzo se copia en blanco: se le pasa lo que tenía pintado.
  const lienzos = copia.querySelectorAll('canvas');
  el.querySelectorAll('canvas').forEach((c, i) => c.width && c.height && lienzos[i].getContext('2d')?.drawImage(c, 0, 0));
  // Una copia empieza desde arriba: se corre a donde iba.
  const corridos = [...el.querySelectorAll('*')].flatMap((x, i) => (x.scrollTop || x.scrollLeft ? [[i, x.scrollTop, x.scrollLeft]] : []));
  queueMicrotask(() => {
    if (el.isConnected) return; // con `npm run dev`, React la quita y la vuelve a poner para probarla
    if (!sitio.isConnected) return; // también se fue el lugar donde estaba
    copias.set(el, copia);
    copia.classList.add('saliendo');
    copia.inert = true;
    copia.setAttribute('aria-hidden', 'true');
    const partes = [...copia.querySelectorAll('*')];
    // Los de los colores de un dibujo se quedan: por ellos los encuentra, y sin ellos se despintaría.
    for (const x of partes) if (!x.closest('defs')) x.removeAttribute('id');
    const base = debajo && (debajo.isConnected ? debajo : copias.get(debajo));
    if (base?.parentElement === sitio) base.after(copia);
    else sitio.prepend(copia);
    for (const [i, top, left] of corridos) partes[i].scrollTo({ top, left, behavior: 'instant' });
    Promise.allSettled(conFinal(copia).map((a) => a.finished)).then(() => copia.remove());
  });
}

/**
 * Cuando algo se quita de una lista, se ve salir. `seFue` dice si de verdad se
 * quitó: lo que solo se deja de ver al buscar o al cambiar de mes sale de una vez.
 */
export function useDespedir(ref: RefObject<HTMLElement | null>, seFue: () => boolean) {
  const pregunta = useRef(seFue);
  pregunta.current = seFue;
  useLayoutEffect(() => {
    const yo = ref.current!;
    return () => {
      if (pregunta.current()) despedir(yo);
    };
  }, [ref]);
}

/** Hacia dónde se movió algo que va en orden, como un mes: así lo nuevo entra por el lado que toca. */
export function useGiro(valor: string): 'adelante' | 'atras' | undefined {
  const [antes, setAntes] = useState(valor);
  const [giro, setGiro] = useState<'adelante' | 'atras'>();
  if (antes !== valor) {
    setAntes(valor);
    setGiro(valor > antes ? 'adelante' : 'atras');
  }
  return giro;
}

/** Lo último que se vio de cada cosa, mientras la app esté abierta. */
const vistos = new Map<string, number>();

/** Lo último que se vio de algo. Al volver a una pantalla se sigue desde ahí: así se nota lo que cambió en otra parte. */
export function useLoVisto(que: string, valor: number, primera = valor) {
  const [antes] = useState(() => vistos.get(que) ?? primera);
  useEffect(() => void vistos.set(que, valor), [que, valor]);
  return antes;
}

/** Lo que dura una cuenta, y lo que espera si empieza con la pantalla: que primero se acomode. */
const [CUENTA_MS, ESPERA_MS] = [600, 250];

/** El número que se ve mientras pasa de uno a otro. Al aparecer sale completo, a no ser que se diga desde cuál empieza. */
export function useContando(meta: number, empieza = meta) {
  const [cuenta, setCuenta] = useState(() => {
    const desde = sinMovimiento() ? meta : empieza;
    return { meta, desde, visto: desde, espera: ESPERA_MS };
  });
  if (cuenta.meta !== meta) {
    const desde = sinMovimiento() ? meta : cuenta.visto;
    setCuenta({ meta, desde, visto: desde, espera: 0 });
  }
  useEffect(() => {
    if (cuenta.desde === meta) return;
    const inicio = performance.now() + cuenta.espera;
    let cuadro = requestAnimationFrame(function paso(ahora) {
      const parte = Math.min(1, Math.max(0, ahora - inicio) / CUENTA_MS);
      const visto = parte < 1 ? Math.round(meta + (cuenta.desde - meta) * (1 - parte) ** 3) : meta;
      setCuenta((c) => (c.meta === meta ? { ...c, visto } : c));
      if (parte < 1) cuadro = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [meta, cuenta.desde, cuenta.espera]);
  return cuenta.visto;
}
