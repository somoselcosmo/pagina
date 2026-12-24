import { useLayoutEffect, useSyncExternalStore } from 'react';

/** Claro, oscuro o lo que diga el celular. public/arranque.js lo aplica antes de dibujar. */
export type Tema = 'sistema' | 'claro' | 'oscuro';

const CLAVE = 'tema';
/** La barra de arriba del celular va del color del fondo (src/estilos/base.css). */
const COLOR_BARRA = { claro: '#EEF2FB', oscuro: '#0E1424' };

const oyentes = new Set<() => void>();
const prefiereOscuro = () => window.matchMedia('(prefers-color-scheme: dark)');

function leer(): Tema {
  try {
    const t = localStorage.getItem(CLAVE);
    if (t === 'claro' || t === 'oscuro') return t;
  } catch {
    /* sin acceso: se usa el del celular */
  }
  return 'sistema';
}

let elegido: Tema = typeof window === 'undefined' ? 'sistema' : leer();
let barra = COLOR_BARRA;

function aplicar() {
  const visto = elegido === 'sistema' ? (prefiereOscuro().matches ? 'oscuro' : 'claro') : elegido;
  document.documentElement.dataset.tema = visto;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', barra[visto]);
}

export function vigilarTema() {
  aplicar();
  prefiereOscuro().addEventListener('change', aplicar);
  // Si se cambia en otra pestaña, aquí también.
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return;
    elegido = leer();
    aplicar();
    for (const avisar of oyentes) avisar();
  });
}

export const temaElegido = (): Tema => elegido;

export function cambiarTema(t: Tema) {
  elegido = t;
  try {
    localStorage.setItem(CLAVE, t);
  } catch {
    /* se aplica igual, solo que no se recuerda */
  }
  aplicar();
  for (const avisar of oyentes) avisar();
}

/** Mientras se ve un módulo con otro fondo, la barra de arriba del celular va de ese color. */
export function useColorDeBarra(suya: typeof COLOR_BARRA) {
  useLayoutEffect(() => {
    barra = suya;
    aplicar();
    return () => {
      barra = COLOR_BARRA;
      aplicar();
    };
  }, [suya]);
}

export const useTema = () =>
  useSyncExternalStore(
    (alCambiar) => {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
    () => elegido,
  );
