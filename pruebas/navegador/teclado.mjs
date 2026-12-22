/*
 * El teclado del celular no puede tapar lo que se escribe ni los botones. Se simulan los
 * dos comportamientos que hay:
 *   Android: la página se encoge.
 *   iPhone: la página sigue igual de alta, solo cambia la parte que se ve, y a veces se corre.
 * Se prueba cada campo de cada hoja.
 */
import { ejemplo } from '../ejemplo.mjs';
import { cierto, correr, prueba } from './ayuda.mjs';

const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
const datos = ejemplo(HOY);

const CELULARES = [
  { nombre: 'Android de 360×640', ancho: 360, alto: 640, teclado: 280, sistema: 'android' },
  { nombre: 'Android de 412×915', ancho: 412, alto: 915, teclado: 320, sistema: 'android' },
  { nombre: 'Android de 360×640 con letra grande', ancho: 360, alto: 640, teclado: 280, sistema: 'android', letra: 21 },
  { nombre: 'iPhone de 390×844', ancho: 390, alto: 844, teclado: 336, sistema: 'iphone' },
  { nombre: 'iPhone de 320×568', ancho: 320, alto: 568, teclado: 253, sistema: 'iphone' },
];

async function abrirTeclado(p, c) {
  if (c.sistema === 'android') {
    await p.setViewportSize({ width: c.ancho, height: c.alto - c.teclado });
  } else {
    await p.evaluate(({ alto, teclado }) => {
      const queda = alto - teclado;
      // El iPhone corre la página lo justo para que se vea el campo.
      const abajo = document.activeElement.getBoundingClientRect().bottom + 12;
      const corrida = Math.max(0, Math.min(teclado, abajo - queda));
      Object.defineProperty(visualViewport, 'height', { get: () => queda, configurable: true });
      Object.defineProperty(visualViewport, 'offsetTop', { get: () => corrida, configurable: true });
      visualViewport.dispatchEvent(new Event('resize'));
      visualViewport.dispatchEvent(new Event('scroll'));
    }, c);
  }
  await p.waitForTimeout(120);
}

async function cerrarTeclado(p, c) {
  await p.evaluate(() => document.activeElement.blur());
  if (c.sistema === 'android') await p.setViewportSize({ width: c.ancho, height: c.alto });
  else {
    await p.evaluate(() => {
      delete visualViewport.height;
      delete visualViewport.offsetTop;
      visualViewport.dispatchEvent(new Event('resize'));
    });
  }
  await p.waitForTimeout(90);
  cierto(!(await p.evaluate(() => document.documentElement.classList.contains('teclado-abierto'))), 'al cerrar el teclado, la pantalla no volvió a su forma normal');
}

/** Dentro de la página: ¿se ve el campo donde se escribe y se pueden tocar los botones? */
function revisar({ alto, teclado, sistema }) {
  const malas = [];
  const [desde, hasta] = sistema === 'android' ? [0, innerHeight] : [visualViewport.offsetTop, visualViewport.offsetTop + alto - teclado];
  const campo = document.activeElement;
  const seVe = (el, que) => {
    const r = el.getBoundingClientRect();
    if (r.top < desde - 0.5 || r.bottom > hasta + 0.5) {
      malas.push(`${que} no se ve completo (de ${Math.round(r.top)} a ${Math.round(r.bottom)}; se ve de ${Math.round(desde)} a ${Math.round(hasta)})`);
      return;
    }
    for (const y of [r.top + 4, r.top + r.height / 2, r.bottom - 4]) {
      const encima = document.elementFromPoint(r.left + r.width / 2, y);
      if (!encima || (!el.contains(encima) && !encima.contains(el))) {
        malas.push(`${que} está tapado por <${encima?.tagName.toLowerCase()} class="${encima?.className}">`);
        return;
      }
    }
  };
  if (!document.documentElement.classList.contains('teclado-abierto')) malas.push('la app no notó que se abrió el teclado');
  seVe(campo, 'el campo');
  const etiqueta = campo.labels?.[0];
  if (etiqueta && !etiqueta.contains(campo)) seVe(etiqueta, 'el nombre del campo');
  const hoja = [...document.querySelectorAll('.hoja')].at(-1);
  for (const b of hoja?.querySelectorAll('.hoja-pie .boton') ?? []) seVe(b, `el botón «${b.getAttribute('aria-label') ?? b.textContent}»`);
  if (hoja) seVe(hoja.querySelector('.hoja-cabeza .boton-icono'), 'la X para cerrar');
  return malas;
}

for (const c of CELULARES) {
  prueba(c.nombre, { ancho: c.ancho, alto: c.alto, datos, tema: c.sistema === 'iphone' ? 'dark' : 'light' }, async ({ p, tocar, boton, sinHoja }) => {
    if (c.letra) await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, c.letra);
    const malas = [];
    let probados = 0;
    /** Toca cada campo que abre el teclado en lo que se está viendo, y revisa. */
    const campos = async (donde) => {
      await p.waitForTimeout(260);
      const capa = (await p.locator('.hoja').count()) ? p.locator('.hoja').last() : p.locator('.app');
      const todos = capa.locator('input:not([type=date]):not([type=radio]):not([type=file]):not([inputmode=none]), textarea');
      for (let i = 0; i < (await todos.count()); i++) {
        const campo = todos.nth(i);
        const nombre = (await campo.getAttribute('aria-label')) ?? (await campo.evaluate((e) => e.labels[0].textContent));
        await campo.tap();
        await abrirTeclado(p, c);
        for (const m of await p.evaluate(revisar, c)) malas.push(`${donde}, «${nombre}»: ${m}`);
        await cerrarTeclado(p, c);
        probados++;
      }
    };
    const cerrar = async () => {
      await p.keyboard.press('Escape');
      await sinHoja();
    };
    const ir = (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
    await tocar('Abrir Finanzas');
    await ir('Anotar');
    await campos('Anotar');
    await tocar('Otra categoría');
    await campos('Categoría nueva');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
    await cerrar();
    await ir('Movimientos');
    await campos('Movimientos');
    await p.locator('.fila-mov').first().tap();
    await campos('Cambiar movimiento');
    await cerrar();
    await ir('Metas');
    await tocar('Nueva meta');
    await campos('Nueva meta');
    // Con el teclado abierto, el botón dice qué falta y lleva hasta el campo.
    await p.getByLabel('Ya tengo ahorrado (opcional)').tap();
    await abrirTeclado(p, c);
    await tocar('Crear meta');
    await p.getByText('Ponle un nombre.').waitFor();
    await p.waitForTimeout(120);
    for (const m of await p.evaluate(revisar, c)) malas.push(`Nueva meta, al faltar el nombre: ${m}`);
    await cerrarTeclado(p, c);
    await cerrar();
    await tocar('Nueva deuda');
    await campos('Nueva deuda');
    await cerrar();
    await p.locator('.avance-datos').first().tap();
    await campos('Cambiar meta');
    await cerrar();
    await p.locator('.avance-datos').last().tap();
    await campos('Cambiar deuda');
    await cerrar();
    cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
    // Las hojas de solo montos usan las teclas de la app: nunca abren el teclado del celular.
    for (const n of [/^Aportar a /, /^Anotar un pago de /]) {
      await boton(n).first().tap();
      cierto((await p.locator('.hoja .monto-grande input').getAttribute('inputmode')) === 'none', 'el monto abriría el teclado del celular');
      cierto(await p.locator('.teclas').isVisible(), 'no salen las teclas de la app');
      await cerrar();
    }
    cierto(probados >= 14, `solo se probaron ${probados} campos`);
    if (malas.length) throw new Error(malas.join('\n'));
  });
}

await correr({ aLaVez: 5 });
