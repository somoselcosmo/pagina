/*
 * El teclado del celular no puede tapar lo que se escribe ni los botones. Se simulan los
 * dos comportamientos que hay:
 *   Android: la página se encoge.
 *   iPhone: la página sigue igual de alta, solo cambia la parte que se ve, y a veces se corre.
 * Se prueba cada campo de cada hoja.
 */
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, HOY, prueba } from './ayuda.mjs';

const datos = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);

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
  for (const b of campo.closest('.contador')?.querySelectorAll('button, span') ?? []) seVe(b, `«${b.getAttribute('aria-label') ?? b.textContent}», al lado del campo,`);
  const hoja = [...document.querySelectorAll('.hoja')].at(-1);
  for (const b of hoja?.querySelectorAll('.hoja-pie .boton') ?? []) seVe(b, `el botón «${b.getAttribute('aria-label') ?? b.textContent}»`);
  if (hoja) seVe(hoja.querySelector('.hoja-cabeza .boton-icono'), 'la X para cerrar');
  return malas;
}

/** Lo que comparten los recorridos: tocar cada campo, moverse y, al final, decir los problemas. */
async function recorrer({ p, tocar, sinHoja }, c) {
  if (c.letra) await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, c.letra);
  const malas = [];
  let probados = 0;
  const revisarAqui = async (donde) => {
    for (const m of await p.evaluate(revisar, c)) malas.push(`${donde}: ${m}`);
  };
  return {
    malas,
    /** Toca cada campo que abre el teclado en lo que se está viendo, y revisa. */
    async campos(donde) {
      await p.waitForTimeout(260);
      const capa = (await p.locator('.hoja').count()) ? p.locator('.hoja').last() : p.locator('.app');
      const todos = capa.locator('input:not([type=date]):not([type=radio]):not([type=checkbox]):not([type=file]):not([inputmode=none]), textarea');
      for (let i = 0; i < (await todos.count()); i++) {
        const campo = todos.nth(i);
        const nombre = (await campo.getAttribute('aria-label')) ?? (await campo.evaluate((e) => e.labels[0].textContent));
        await campo.tap();
        await abrirTeclado(p, c);
        await revisarAqui(`${donde}, «${nombre}»`);
        await cerrarTeclado(p, c);
        probados++;
      }
    },
    /** Con el teclado abierto en un campo, el botón dice qué falta y lleva hasta el que es. */
    async alFaltar(campo, boton, error) {
      await campo.tap();
      await abrirTeclado(p, c);
      await tocar(boton);
      await p.getByText(error).waitFor();
      await p.waitForTimeout(120);
      await revisarAqui(`«${boton}», al faltar algo`);
      await cerrarTeclado(p, c);
    },
    ir: (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap(),
    async cerrar() {
      await p.keyboard.press('Escape');
      await sinHoja();
    },
    /** Cierra la hoja de encima y deja la otra. */
    async cerrarUna() {
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
    },
    terminar(menos) {
      cierto(probados >= menos, `solo se probaron ${probados} campos`);
      if (malas.length) throw new Error(malas.join('\n'));
    },
  };
}

async function finanzas(t, c) {
  const { p, tocar, boton } = t;
  const { campos, alFaltar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  await tocar('Abrir Finanzas');
  await ir('Anotar');
  await campos('Anotar');
  await tocar('Otra categoría');
  await campos('Categoría nueva');
  await cerrarUna();
  await cerrar();
  await ir('Movimientos');
  await campos('Movimientos');
  await p.locator('.fila').first().tap();
  await campos('Cambiar movimiento');
  await cerrar();
  await ir('Metas');
  await tocar('Nueva meta');
  await campos('Nueva meta');
  // Con el teclado abierto, el botón dice qué falta y lleva hasta el campo.
  await alFaltar(p.getByLabel('Ya tengo ahorrado (opcional)'), 'Crear meta', 'Ponle un nombre.');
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
  terminar(14);
}

async function alimentacion(t, c) {
  const { p, tocar, boton, escoger } = t;
  const { malas, campos, alFaltar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  const buscador = p.getByRole('textbox', { name: 'Buscar un alimento' });
  await tocar('Abrir Alimentación');

  // Buscar con el teclado abierto: tienen que caber por lo menos dos alimentos, con su «+».
  for (const [seccion, conMas] of [['Agregar al almuerzo', true], ['Ver la lista de alimentos', false]]) {
    if (!conMas) await ir('Ajustes');
    await tocar(seccion);
    await campos(seccion);
    await buscador.tap();
    await abrirTeclado(p, c);
    await buscador.pressSequentially('arepa');
    await p.waitForTimeout(60);
    for (const m of await p.evaluate(revisar, c)) malas.push(`${seccion}, buscando: ${m}`);
    const caben = await p.evaluate(({ alto, teclado, sistema }) => {
      const hasta = sistema === 'android' ? innerHeight : visualViewport.offsetTop + alto - teclado;
      return [...document.querySelectorAll('.fila-alimento')].filter((f) => {
        const b = [...f.querySelectorAll('button')].at(-1).getBoundingClientRect();
        const encima = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return b.bottom <= hasta && encima?.closest('.fila-alimento') === f;
      }).length;
    }, c);
    if (caben < 2) malas.push(`${seccion}, buscando: solo se ven ${caben} alimentos encima del teclado`);
    if (conMas) {
      await p.locator('.fila-alimento .boton-mas').nth(1).tap();
      await p.locator('.aviso').waitFor();
    }
    await cerrarTeclado(p, c);
    if (conMas) await tocar('Volver al diario');
  }

  await p.locator('.fila-alimento .fila').first().tap();
  await campos('Alimento');
  await cerrar();
  await buscador.fill('');
  // Está al final de cientos de alimentos: como una persona, primero se baja y luego se toca.
  await boton('Crear un alimento').scrollIntoViewIfNeeded();
  await p.waitForTimeout(60);
  await tocar('Crear un alimento');
  await campos('Crear alimento');
  await alFaltar(p.getByLabel('Grasas'), 'Crear alimento', 'Escribe el nombre del alimento.');
  await cerrar();
  await ir('Hoy');
  await p.locator('#t-desayuno').locator('xpath=ancestor::section').locator('.registros button').first().tap();
  await campos('Cambiar lo anotado');
  await cerrar();
  await boton(/^Meta: /).tap();
  await campos('Meta calculada');
  await p.getByLabel('Estatura').fill('');
  await alFaltar(p.getByLabel('Peso', { exact: true }), 'Guardar meta', 'Entre 120 y 220 cm.');
  await escoger('Escribirla yo');
  await campos('Meta a mano');
  await alFaltar(p.getByLabel('Calorías al día'), 'Guardar meta', 'Escribe un número entre 1.000 y 6.000.');
  await cerrar();
  await ir('Progreso');
  await tocar('Ver mi peso');
  await tocar('Anotar mi peso');
  await campos('Peso');
  await p.getByLabel('Peso en kilos').fill('');
  await alFaltar(p.getByLabel('Peso en kilos'), 'Guardar peso', 'Escribe tu peso, entre 20 y 400 kg.');
  await cerrar();
  await ir('Ajustes');
  await boton(/^Tu nombre/).tap();
  await campos('Tu nombre');
  await cerrar();
  await boton(/^Agua /).tap();
  await escoger(/^Poner la mía/);
  await campos('Meta de agua');
  await cerrar();
  await tocar('Agregar un suplemento');
  await campos('Suplemento');
  await alFaltar(p.getByLabel('Cuánto tomas (opcional)'), 'Agregar suplemento', 'Escribe el nombre del suplemento.');
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(17);
}

for (const c of CELULARES) {
  const opciones = { ancho: c.ancho, alto: c.alto, tema: c.sistema === 'iphone' ? 'dark' : 'light' };
  prueba(`Finanzas en ${c.nombre}`, { ...opciones, datos }, (t) => finanzas(t, c));
  prueba(`Alimentación en ${c.nombre}`, { ...opciones, comida }, (t) => alimentacion(t, c));
}

await correr({ aLaVez: 5 });
