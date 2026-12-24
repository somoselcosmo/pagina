import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

/*
 * Lo que el movimiento de la app necesita y el CSS no puede hacer solo. Todo lo demás, con sus
 * tiempos, está en src/estilos/movimiento.css.
 */

/** La persona pidió en su celular que las cosas no se muevan. */
export const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Para abrir un módulo que ocupa toda la página: crece desde donde se tocó, encima de lo que estaba. Cómo crece
 * lo dicen los estilos de esa página. Si el celular no sabe hacerlo, cambia de una vez.
 */
export function crecerEncima(cambiar: () => void, toque = '50%') {
  if (sinMovimiento() || !('startViewTransition' in document)) return cambiar();
  document.documentElement.style.setProperty('--toque', toque);
  const paso = document.startViewTransition(() => flushSync(cambiar));
  // Si no se alcanza a ver (otra empezó encima, o la app no está a la vista), el cambio se hace igual.
  for (const parte of [paso.ready, paso.finished]) parte.catch(() => {});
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
  // Una copia empieza desde arriba: se corre a donde iba.
  const corridos = [...el.querySelectorAll('*')].flatMap((x, i) => (x.scrollTop || x.scrollLeft ? [[i, x.scrollTop, x.scrollLeft]] : []));
  queueMicrotask(() => {
    if (el.isConnected) return; // con `npm run dev`, React la quita y la vuelve a poner para probarla
    copias.set(el, copia);
    copia.classList.add('saliendo');
    copia.inert = true;
    copia.setAttribute('aria-hidden', 'true');
    const partes = [...copia.querySelectorAll('*')];
    for (const x of partes) x.removeAttribute('id');
    const base = debajo && (debajo.isConnected ? debajo : copias.get(debajo));
    if (base?.parentElement === sitio) base.after(copia);
    else sitio.prepend(copia);
    for (const [i, top, left] of corridos) partes[i].scrollTo({ top, left, behavior: 'instant' });
    Promise.allSettled(copia.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => copia.remove());
  });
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
