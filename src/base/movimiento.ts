import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/*
 * Lo que el movimiento de la app necesita y el CSS no puede hacer solo. Todo lo demás, con sus
 * tiempos, está en src/estilos/movimiento.css.
 */

/** La persona pidió en su celular que las cosas no se muevan. */
export const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/** Sigue en `true` un momento después de que algo se cierra, para que se alcance a ver salir. */
export function useSaliendo(abierto: boolean, ms = 200) {
  const [antes, setAntes] = useState(abierto);
  const [saliendo, setSaliendo] = useState(false);
  if (antes !== abierto) {
    setAntes(abierto);
    setSaliendo(!abierto && !sinMovimiento());
  }
  useEffect(() => {
    if (!saliendo) return;
    const t = window.setTimeout(() => setSaliendo(false), ms);
    return () => window.clearTimeout(t);
  }, [saliendo, ms]);
  return saliendo;
}

/** Para una fila de opciones que se corre hacia los lados: la escogida queda siempre a la vista, en el centro si se puede. */
export function useALaVista(escogida: string) {
  const fila = useRef<HTMLDivElement>(null);
  const antes = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const [f, b] = [fila.current, fila.current?.querySelector<HTMLElement>('[aria-checked="true"]')];
    // Al abrir la pantalla ya está en su sitio: solo se ve correr cuando se escoge otra.
    const seguida = f === antes.current && !sinMovimiento();
    antes.current = f;
    if (f && b) f.scrollTo({ left: b.offsetLeft - f.offsetLeft - (f.clientWidth - b.offsetWidth) / 2, behavior: seguida ? 'smooth' : 'instant' });
  }, [escogida]);
  return fila;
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

/** El número que se ve mientras pasa de uno a otro. Al abrir la pantalla sale completo: solo cuenta lo que cambia. */
export function useContando(meta: number, ms = 600) {
  const [cuenta, setCuenta] = useState({ meta, desde: meta, visto: meta });
  if (cuenta.meta !== meta) {
    const desde = sinMovimiento() ? meta : cuenta.visto;
    setCuenta({ meta, desde, visto: desde });
  }
  useEffect(() => {
    if (cuenta.desde === meta) return;
    const inicio = performance.now();
    let cuadro = requestAnimationFrame(function paso(ahora) {
      const parte = Math.min(1, Math.max(0, ahora - inicio) / ms);
      const visto = parte < 1 ? Math.round(meta + (cuenta.desde - meta) * (1 - parte) ** 3) : meta;
      setCuenta((c) => (c.meta === meta ? { ...c, visto } : c));
      if (parte < 1) cuadro = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [meta, cuenta.desde, ms]);
  return cuenta.visto;
}
