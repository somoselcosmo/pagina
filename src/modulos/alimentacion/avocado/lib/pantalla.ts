/*
 * Mide la parte visible de la pantalla (sin el teclado) y la deja en variables CSS:
 *   --alto-visible   alto disponible
 *   --arriba-visible desplazamiento (iPhone mueve la página al abrir el teclado)
 * y marca <html class="teclado-abierto"> mientras el teclado está abierto.
 */
export function vigilarPantalla() {
  const vv = window.visualViewport;
  const raiz = document.documentElement;
  // Alto máximo visto para cada ancho (el ancho cambia al girar el celular, no con el teclado).
  const maximos = new Map<number, number>();

  const esEditable = (el: Element | null) =>
    !!el && (el instanceof HTMLTextAreaElement ||
      (el instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit', 'file', 'range'].includes(el.type)));

  const actualizar = () => {
    if (vv && vv.scale > 1.05) return; // la persona hizo zoom: no tocar nada
    const alto = vv ? vv.height : window.innerHeight;
    const ancho = window.innerWidth;
    const maximo = Math.max(maximos.get(ancho) ?? 0, alto);
    maximos.set(ancho, maximo);
    raiz.style.setProperty('--alto-visible', `${Math.round(alto)}px`);
    raiz.style.setProperty('--arriba-visible', `${Math.round(vv ? vv.offsetTop : 0)}px`);
    raiz.classList.toggle('teclado-abierto', esEditable(document.activeElement) && maximo - alto > 120);
  };

  vv?.addEventListener('resize', actualizar);
  vv?.addEventListener('scroll', actualizar);
  window.addEventListener('resize', actualizar);
  document.addEventListener('focusin', () => setTimeout(actualizar, 50));
  document.addEventListener('focusout', () => setTimeout(actualizar, 50));
  actualizar();
}

const COLOR_BARRA = { claro: '#F3F6E6', oscuro: '#11170D' };

/** Pone el color de la barra de estado del celular según el tema que se ve. */
export function colorBarraEstado(oscuro: boolean) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', oscuro ? COLOR_BARRA.oscuro : COLOR_BARRA.claro);
}
