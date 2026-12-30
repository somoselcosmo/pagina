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
/** Con la luz apagada todo va oscuro, y la barra de arriba, negra. */
let apagada = false;

function aplicar() {
  const visto = apagada ? 'oscuro' : elegido === 'sistema' ? (prefiereOscuro().matches ? 'oscuro' : 'claro') : elegido;
  document.documentElement.dataset.tema = visto;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', apagada ? '#000000' : barra[visto]);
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

/** Lo que tarda en apagarse o prenderse, con un poco más. */
const LUZ = 1300;
let cambiando = 0;
/** Apaga la luz mientras `si`: la pantalla queda negra, aunque el tema sea el claro. Los colores cambian despacio solo en ese rato (`data-luz`). */
export function useLuzApagada(si: boolean) {
  useLayoutEffect(() => {
    if (!si) return;
    const poner = (esta: boolean) => {
      apagada = esta;
      const raiz = document.documentElement;
      raiz.toggleAttribute('data-luz', true);
      raiz.toggleAttribute('data-apagada', esta);
      aplicar();
      window.clearTimeout(cambiando);
      cambiando = window.setTimeout(() => raiz.removeAttribute('data-luz'), LUZ);
    };
    poner(true);
    return () => poner(false);
  }, [si]);
}

export const useTema = () =>
  useSyncExternalStore(
    (alCambiar) => {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
    () => elegido,
  );
