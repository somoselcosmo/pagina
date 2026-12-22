import { useSyncExternalStore } from 'react';

/** Claro, oscuro o lo que diga el celular. public/arranque.js lo aplica antes de dibujar. */
export type Tema = 'sistema' | 'claro' | 'oscuro';

const CLAVE = 'tema';
const COLOR_BARRA = { claro: '#F1F4F8', oscuro: '#0E1629' };
const COLOR_MODULO = { claro: '#24489E', oscuro: '#1D3A80' };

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
/** El color de la barra de arriba del celular sigue al encabezado que se está viendo. */
let enModulo = false;

function aplicar() {
  const visto = elegido === 'sistema' ? (prefiereOscuro().matches ? 'oscuro' : 'claro') : elegido;
  document.documentElement.dataset.tema = visto;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', (enModulo ? COLOR_MODULO : COLOR_BARRA)[visto]);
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

export function barraDeModulo(si: boolean) {
  enModulo = si;
  aplicar();
}

export const useTema = () =>
  useSyncExternalStore(
    (alCambiar) => {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
    () => elegido,
  );
