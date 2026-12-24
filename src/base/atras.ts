/*
 * Botón o gesto «atrás» del celular.
 *
 * En una app instalada, «atrás» sin historial cierra la app. Para que primero cierre lo
 * que está abierto (una hoja, un módulo), cada capa se registra aquí. Mientras haya capas
 * hay UNA entrada de guardia en el historial: al ir atrás se consume, se cierra la capa
 * de encima y, si quedan más, se vuelve a poner.
 */

/** Las pantallas van debajo de las hojas, sin importar cuál se registró primero. */
export type Nivel = 'pantalla' | 'hoja';

interface Capa {
  nivel: Nivel;
  /** Devuelve true si la capa sigue abierta (por ejemplo, solo retrocedió un paso) */
  alAtras: () => boolean | void;
}

const pila: Capa[] = [];
let guardia = false; // hay una entrada de guardia encima del historial
let pendientes = 0; // «atrás» silenciosos en camino, al cerrar capas desde la app
let rearmar = false; // poner la guardia apenas terminen los silenciosos
let seVio = false; // el celular mostró la pantalla de antes mientras se deslizaba el dedo

/** Mientras se atiende un «atrás»: si el celular ya mostró cómo se vuelve, la app no lo muestra otra vez. */
export const yaSeVioVolver = () => seVio;

function ponerGuardia() {
  history.pushState({ guardia: true }, '');
  guardia = true;
}

if (typeof window !== 'undefined') {
  // Al ir «atrás», el navegador no corre la página por su cuenta a donde estaba antes.
  history.scrollRestoration = 'manual';
  window.addEventListener('popstate', (e) => {
    if (pendientes > 0) {
      pendientes--;
      if (pendientes === 0 && rearmar) {
        rearmar = false;
        if (pila.length) ponerGuardia();
      }
      return;
    }
    guardia = false;
    const tope = pila[pila.length - 1];
    if (!tope) return;
    seVio = e.hasUAVisualTransition;
    const sigue = tope.alAtras();
    seVio = false;
    if (!sigue) {
      const i = pila.indexOf(tope);
      if (i !== -1) pila.splice(i, 1);
    }
    if (pila.length) ponerGuardia();
  });
}

/** Registra una capa. Devuelve la función para quitarla cuando se cierra desde la app. */
export function abrirCapa(nivel: Nivel, alAtras: () => boolean | void): () => void {
  const capa: Capa = { nivel, alAtras };
  if (nivel === 'hoja') pila.push(capa);
  else {
    const primeraHoja = pila.findIndex((c) => c.nivel === 'hoja');
    pila.splice(primeraHoja === -1 ? pila.length : primeraHoja, 0, capa);
  }
  if (!guardia) {
    if (pendientes > 0) rearmar = true;
    else ponerGuardia();
  }
  return () => {
    const i = pila.indexOf(capa);
    if (i === -1) return; // ya la cerró el gesto «atrás»
    pila.splice(i, 1);
    if (pila.length === 0 && guardia) {
      guardia = false;
      rearmar = false;
      pendientes++;
      history.back();
    }
  };
}
