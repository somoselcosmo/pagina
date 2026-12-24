/*
 * Botón o gesto «atrás» del celular.
 *
 * En una app instalada, «atrás» sin historial cierra la app. Para que primero cierre lo
 * que está abierto (una hoja, un módulo), cada capa se registra aquí. Mientras haya capas
 * hay entradas de guardia en el historial: cada «atrás» gasta una y cierra la capa de encima.
 *
 * Las guardias se ponen cuando la persona toca, no cuando va atrás: Chrome y Brave se saltan
 * las que se agregan sin un toque, y el segundo «atrás» seguido se saldría de la app. Por eso
 * siempre hay de sobra. Al cerrarse la última capa se quitan todas juntas.
 */

/** Las pantallas van debajo de las hojas, sin importar cuál se registró primero. */
export type Nivel = 'pantalla' | 'hoja';

interface Capa {
  nivel: Nivel;
  /** Devuelve true si la capa sigue abierta (por ejemplo, solo retrocedió un paso) */
  alAtras: () => boolean | void;
}

const pila: Capa[] = [];
/** Las que se ponen con cada toque, y las que puede haber: alcanzan para devolver todos los pasos de la bienvenida de Avocado. */
const POR_TOQUE = 2;
const TOPE = 12;
/** Cada guardia sabe qué número es: así se sabe cuántas quedan, aunque el navegador se salte alguna. */
const enElHistorial = (): number => history.state?.guardia ?? 0;
let guardias = 0; // cuántas hay encima de la primera entrada
let pendientes = 0; // movimientos silenciosos en camino, al cerrar capas desde la app
let seVio = false; // el celular mostró la pantalla de antes mientras se deslizaba el dedo

/** Mientras se atiende un «atrás»: si el celular ya mostró cómo se vuelve, la app no lo muestra otra vez. */
export const yaSeVioVolver = () => seVio;

function ponerGuardias(hasta: number) {
  if (pendientes) return; // se ponen apenas termine
  while (guardias < hasta) history.pushState({ guardia: ++guardias }, '');
}

function quitarGuardias() {
  if (!guardias || pendientes) return;
  pendientes++;
  history.go(-guardias);
}

if (typeof window !== 'undefined') {
  // Al ir «atrás», el navegador no corre la página por su cuenta a donde estaba antes.
  history.scrollRestoration = 'manual';
  // Si la app se volvió a cargar con algo abierto, sobran las de antes.
  guardias = enElHistorial();
  quitarGuardias();
  window.addEventListener('popstate', (e) => {
    const [habia, quedan] = [guardias, enElHistorial()];
    guardias = quedan;
    if (pendientes) {
      pendientes--;
      if (pila.length) ponerGuardias(pila.length);
      else quitarGuardias();
      return;
    }
    const tope = pila[pila.length - 1];
    if (tope && !(quedan > habia)) {
      seVio = e.hasUAVisualTransition;
      const sigue = tope.alAtras();
      seVio = false;
      if (!sigue) {
        const i = pila.indexOf(tope);
        if (i !== -1) pila.splice(i, 1);
      }
    }
    if (!pila.length) quitarGuardias();
    else if (!guardias) ponerGuardias(1);
  });
  const tocaron = () => pila.length && ponerGuardias(Math.min(guardias + POR_TOQUE, TOPE));
  for (const que of ['click', 'keydown']) window.addEventListener(que, tocaron, true);
}

/** Registra una capa. Devuelve la función para quitarla cuando se cierra desde la app. */
export function abrirCapa(nivel: Nivel, alAtras: () => boolean | void): () => void {
  const capa: Capa = { nivel, alAtras };
  if (nivel === 'hoja') pila.push(capa);
  else {
    const primeraHoja = pila.findIndex((c) => c.nivel === 'hoja');
    pila.splice(primeraHoja === -1 ? pila.length : primeraHoja, 0, capa);
  }
  ponerGuardias(pila.length);
  return () => {
    const i = pila.indexOf(capa);
    if (i === -1) return; // ya la cerró el gesto «atrás»
    pila.splice(i, 1);
    if (!pila.length) quitarGuardias();
  };
}
