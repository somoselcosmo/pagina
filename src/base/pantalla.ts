/*
 * Mide la parte visible de la pantalla (sin el teclado) y la deja en variables de CSS:
 *   --alto-visible    alto disponible
 *   --arriba-visible  cuánto se corrió la página (el iPhone la mueve al abrir el teclado)
 * y marca <html class="teclado-abierto"> mientras el teclado está abierto.
 *
 * El celular encoge la pantalla de un solo golpe. Para que no se sienta tosco, lo que llega hasta abajo (la hoja, o la pantalla si no
 * hay hoja) pasa de un alto al otro deslizándose, y el campo donde se escribe va con él.
 */
import { sinMovimiento } from './movimiento';

const PASA = { duration: 240, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', id: 'alto' };
/** Las pantallas que llegan hasta abajo. Las de Alimentación tienen las suyas. */
const PANTALLAS = '.app, .pantalla-completa, .bienvenida, .co-cocina, .sa-encima, .cosecha';
/** Lo que tarda en irse el teclado, por mucho. Si después la pantalla sigue chica, es por otra cosa: hay dos apps a la vez. */
const SE_VA_MS = 600;

const alto = (e: Element) => e.getBoundingClientRect().height;
const pasando = (e: Element) => e.getAnimations().filter((a) => a.id === PASA.id);

/** Lleva algo de un alto al que tiene ahora. */
function pasar(e: HTMLElement, de: number, a: number) {
  for (const x of pasando(e)) x.cancel();
  if (Math.abs(a - de) > 1 && !sinMovimiento()) e.animate([{ height: `${de}px`, minHeight: 0 }, { height: `${a}px`, minHeight: 0 }], PASA);
}

/** Lo que se va a mover, con el alto que se le ve en este momento. */
function loDeAbajo() {
  const fondo = [...document.querySelectorAll<HTMLElement>('.hoja-fondo:not(.saliendo)')].at(-1);
  const hoja = fondo?.querySelector<HTMLElement>('.hoja');
  const van = fondo && hoja ? [fondo, hoja] : [...document.querySelectorAll<HTMLElement>(PANTALLAS)].filter((e) => e.getClientRects().length);
  return new Map(van.map((e) => [e, alto(e)]));
}

/** Mientras la hoja se encoge, su borde va empujando el campo hacia arriba. */
function empujar(campo: Element) {
  let caja = campo.parentElement;
  while (caja && !(caja.scrollHeight > caja.clientHeight && /auto|scroll/.test(getComputedStyle(caja).overflowY))) caja = caja.parentElement;
  if (!caja) return;
  const falta = (campo.closest('.campo') ?? campo).getBoundingClientRect().bottom - (caja.getBoundingClientRect().top + caja.clientHeight);
  const sobra = campo.getBoundingClientRect().top - caja.getBoundingClientRect().top;
  if (falta > 0 && sobra > 0) caja.scrollTop += Math.min(falta, sobra);
}

/**
 * Mientras se escribe, la hoja no se encoge: si se borra algo y vuelve a crecer, no sube y baja. Y cuando crece, crece deslizándose.
 * Devuelve cómo dejar de vigilarla.
 */
export function vigilarAlto(hoja: HTMLElement) {
  let era = 0;
  const mira = new ResizeObserver(() => {
    const es = alto(hoja);
    if (!pasando(hoja).length && document.documentElement.classList.contains('teclado-abierto')) {
      if (es > (parseFloat(hoja.style.getPropertyValue('--piso')) || 0)) hoja.style.setProperty('--piso', `${es}px`);
      // Lo que ya crece de a poquitos va solo.
      if (era && es - era > 24) return pasar(hoja, era, es);
    }
    era = es;
  });
  mira.observe(hoja);
  return () => mira.disconnect();
}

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
  let anchoAnterior = 0;
  let abierto = false;
  /** Cuándo dejó de escribir con el teclado todavía ahí */
  let soltoEn = 0;

  /** Pasa del alto que tenían al que les quedó, con el campo a la vista. */
  const mover = (eran: Map<HTMLElement, number>) => {
    for (const e of eran.keys()) {
      for (const x of pasando(e)) x.cancel();
      if (e.matches('#hojas .hoja')) e.style.removeProperty('--piso');
    }
    const quedan = [...eran.keys()].map((e) => alto(e));
    [...eran].forEach(([e, era], i) => {
      if (abierto && e.matches('#hojas .hoja')) e.style.setProperty('--piso', `${quedan[i]}px`);
      pasar(e, era, quedan[i]);
    });
    const sigue = () => {
      const campo = document.activeElement;
      if (!abreTeclado(campo)) return;
      if ([...eran.keys()].some((e) => pasando(e).length)) {
        empujar(campo!);
        requestAnimationFrame(sigue);
      } else if (campo!.closest('#root')) empujar(campo!);
      else mostrar(campo!);
    };
    requestAnimationFrame(() => requestAnimationFrame(sigue));
  };

  const actualizar = () => {
    if (vv && vv.scale > 1.05) return; // la persona hizo zoom: no se toca nada
    const altoVisible = vv ? vv.height : window.innerHeight;
    const maximo = Math.max(maximos.get(window.innerWidth) ?? 0, altoVisible);
    maximos.set(window.innerWidth, maximo);
    const escribiendo = abreTeclado(document.activeElement);
    const cabe = maximo - altoVisible <= 120;
    // Al soltar el campo, el teclado se demora en irse. Lo que se escondió vuelve cuando se haya ido, no antes: si no, salta dos veces.
    if (escribiendo || cabe || !abierto) soltoEn = 0;
    else if (!soltoEn) {
      soltoEn = performance.now();
      setTimeout(actualizar, SE_VA_MS + 20);
    }
    const estaba = abierto;
    abierto = !cabe && (escribiendo || (soltoEn > 0 && performance.now() - soltoEn < SE_VA_MS));
    const seMueve = window.innerWidth === anchoAnterior && Math.abs(altoVisible - altoAnterior) > 24 && (abierto || estaba);
    const eran = seMueve ? loDeAbajo() : null;
    raiz.style.setProperty('--alto-visible', `${Math.round(altoVisible)}px`);
    raiz.style.setProperty('--arriba-visible', `${Math.round(vv ? vv.offsetTop : 0)}px`);
    raiz.classList.toggle('teclado-abierto', abierto);
    // Al encogerse la pantalla, el campo donde se escribe puede quedar tapado: se trae a la vista.
    // En Avocado (`#root`) lo hace solo el navegador, como en la app de donde viene.
    const campo = document.activeElement;
    if (eran) mover(eran);
    // Con el movimiento apagado, la hoja se encoge un cuadro después: por eso se esperan dos.
    else if (escribiendo && altoVisible < altoAnterior && !campo!.closest('#root')) requestAnimationFrame(() => requestAnimationFrame(() => mostrar(campo!)));
    altoAnterior = altoVisible;
    anchoAnterior = window.innerWidth;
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
