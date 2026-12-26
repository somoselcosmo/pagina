import css from './avocado/estilos.css?inline';
import deLaCocina from './cocina/cocina.css?inline';

/*
 * Avocado fue hecho para ser toda la página: pone sus reglas en `body`, corre la ventana completa y usa los
 * mismos nombres que la app en sus estilos. Para que se vea igual, mientras está abierto la página es suya:
 * lo de la app se esconde, con sus estilos, y al salir vuelve.
 */

const [estilos, cocina] = [css, deLaCocina].map((texto) => {
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(texto);
  return hoja;
});

// Su letra se abre desde ya, con la app: así, al entrar, las palabras no cambian de forma un momento después.
const siempre = new CSSStyleSheet();
const i = [...estilos.cssRules].findIndex((regla) => regla instanceof CSSFontFaceRule);
siempre.replaceSync(estilos.cssRules[i].cssText);
estilos.deleteRule(i);
document.adoptedStyleSheets.push(siempre);
document.fonts.load('500 1rem Nunito').catch(() => {});

const deLaApp = () => ['raiz', 'hojas', 'avisos'].map((id) => document.getElementById(id)!);
const ponerEstilosDeLaApp = (puestos: boolean) => {
  for (const hoja of document.styleSheets) hoja.disabled = !puestos;
};

/** Le deja la página a Avocado, dibujado en `lugar`. Devuelve la función que la devuelve a la app. */
export function prestarPagina(lugar: HTMLElement) {
  const quitar = () => ponerEstilosDeLaApp(false);
  // Un módulo que termina de bajar mientras tanto trae más estilos: también esperan.
  const vigia = new MutationObserver((cambios) => {
    for (const nodo of cambios.flatMap((c) => [...c.addedNodes])) nodo.addEventListener('load', quitar, { once: true });
  });
  vigia.observe(document.head, { childList: true });
  quitar();
  document.adoptedStyleSheets.push(estilos, cocina);
  for (const parte of deLaApp()) parte.hidden = true;
  document.body.append(lugar);
  return () => {
    vigia.disconnect();
    lugar.remove();
    for (const parte of deLaApp()) parte.hidden = false;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((hoja) => hoja !== estilos && hoja !== cocina);
    ponerEstilosDeLaApp(true);
    window.scrollTo(0, 0);
  };
}
