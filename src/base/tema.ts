import { useInsertionEffect, useSyncExternalStore } from 'react';

/** Claro, oscuro o lo que diga el celular. public/arranque.js lo aplica antes de dibujar. */
export type Tema = 'sistema' | 'claro' | 'oscuro';

const CLAVE = 'tema';
const COLOR_BARRA = { claro: '#F1F4F8', oscuro: '#0E1629' };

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
/** El módulo que se está viendo, si hay alguno. */
let enModulo: { id: string; barra: typeof COLOR_BARRA } | null = null;

function aplicar() {
  const visto = elegido === 'sistema' ? (prefiereOscuro().matches ? 'oscuro' : 'claro') : elegido;
  const { dataset } = document.documentElement;
  dataset.tema = visto;
  if (enModulo) dataset.modulo = enModulo.id;
  else delete dataset.modulo;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', (enModulo?.barra ?? COLOR_BARRA)[visto]);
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

/**
 * Mientras se ve un módulo, la página lleva su nombre: así puede traer sus propios colores y su letra.
 * La barra de arriba del celular sigue al encabezado, y por eso cambia con él.
 */
export function useColoresDe(id: string, barra: typeof COLOR_BARRA) {
  // Antes de que cualquier pantalla se mida: si no, el celular la acomoda dos veces y el módulo abre más despacio.
  useInsertionEffect(() => {
    enModulo = { id, barra };
    aplicar();
    return () => {
      enModulo = null;
      aplicar();
    };
  }, [id, barra]);
}

export const useTema = () =>
  useSyncExternalStore(
    (alCambiar) => {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
    () => elegido,
  );
