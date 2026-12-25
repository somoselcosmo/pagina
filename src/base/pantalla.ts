/*
 * Mide la parte visible de la pantalla (sin el teclado) y la deja en variables de CSS:
 *   --alto-visible    alto disponible
 *   --arriba-visible  cuánto se corrió la página (el iPhone la mueve al abrir el teclado)
 * y marca <html class="teclado-abierto"> mientras el teclado está abierto.
 */

const abreTeclado = (el: Element | null) =>
  (el instanceof HTMLTextAreaElement && el.inputMode !== 'none') ||
  (el instanceof HTMLInputElement &&
    el.inputMode !== 'none' &&
    !['checkbox', 'radio', 'button', 'submit', 'file', 'range', 'date', 'month', 'time'].includes(el.type));

/** Trae a la vista un campo, con su nombre y lo que dice debajo. Si no cabe todo, el campo va primero. */
export const mostrar = (x: Element) => [x.closest('.campo'), x].forEach((y) => y?.scrollIntoView({ block: 'nearest' }));

export function vigilarPantalla() {
  const vv = window.visualViewport;
  const raiz = document.documentElement;
  // Alto máximo visto para cada ancho: el ancho cambia al girar el celular, no con el teclado.
  const maximos = new Map<number, number>();
  let altoAnterior = 0;

  const actualizar = () => {
    if (vv && vv.scale > 1.05) return; // la persona hizo zoom: no se toca nada
    const alto = vv ? vv.height : window.innerHeight;
    const maximo = Math.max(maximos.get(window.innerWidth) ?? 0, alto);
    maximos.set(window.innerWidth, maximo);
    raiz.style.setProperty('--alto-visible', `${Math.round(alto)}px`);
    raiz.style.setProperty('--arriba-visible', `${Math.round(vv ? vv.offsetTop : 0)}px`);
    const escribiendo = abreTeclado(document.activeElement);
    raiz.classList.toggle('teclado-abierto', escribiendo && maximo - alto > 120);
    // Al encogerse la pantalla, el campo donde se escribe puede quedar tapado: se trae a la vista.
    // En Avocado (`#root`) lo hace solo el navegador, como en la app de donde viene.
    const campo = document.activeElement;
    // Con el movimiento apagado, la hoja se encoge un cuadro después: por eso se esperan dos.
    if (escribiendo && alto < altoAnterior && !campo!.closest('#root')) requestAnimationFrame(() => requestAnimationFrame(() => mostrar(campo!)));
    altoAnterior = alto;
  };

  vv?.addEventListener('resize', actualizar);
  vv?.addEventListener('scroll', actualizar);
  window.addEventListener('resize', actualizar);
  document.addEventListener('focusin', () => setTimeout(actualizar, 50));
  document.addEventListener('focusout', () => setTimeout(actualizar, 50));
  actualizar();
}

/** El foco vuelve al botón que abrió algo, pero no a un campo: eso abriría el teclado otra vez. */
export function volverA(boton: Element | null) {
  if (!(boton instanceof HTMLElement) || !boton.isConnected || boton instanceof HTMLInputElement || boton instanceof HTMLTextAreaElement) return;
  // Con el dedo no hace falta dibujarle el marco: saldría después de escribir en un campo.
  const conDedo = window.matchMedia('(pointer: coarse)').matches;
  boton.focus({ preventScroll: true, ...(conDedo && { focusVisible: false }) });
}
