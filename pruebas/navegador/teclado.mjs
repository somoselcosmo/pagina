/*
 * El teclado del celular no puede tapar lo que se escribe ni los botones. Se simulan los
 * dos comportamientos que hay:
 *   Android: la página se encoge.
 *   iPhone: la página sigue igual de alta, solo cambia la parte que se ve, y a veces se corre.
 * Se prueba cada campo de cada hoja. En Alimentación, que es Avocado tal cual, se cuidan los botones.
 */
import { ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploHuecos, ejemploMercado, ejemploSalud } from '../ejemplo.mjs';
import { cosechaDe, enero, PRIMERO } from '../ejemplo-cosecha.mjs';
import { ALIMENTOS, cierto, correr, enFecha, HOY, igual, prueba } from './ayuda.mjs';

const datos = ejemploCompleto(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);
const conMercado = { datos, mercado: ejemploMercado(HOY, { lista: 'tienda' }) };
const conHabitos = { datos, habitos: ejemploHabitos(HOY, { huecos: ejemploHuecos(HOY) }) };
const conAnimo = { datos, animo: ejemploAnimo(HOY) };
const conCasa = { datos, casa: ejemploCasa(HOY) };
const conAlmanaque = { datos, almanaque: ejemploAlmanaque(HOY) };
const conEstanteria = { datos, estanteria: ejemploEstanteria(HOY) };
const conSalud = { datos, salud: ejemploSalud(HOY) };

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
  await p.waitForTimeout(60);
  // La pantalla se acomoda deslizándose.
  await p.waitForFunction(() => !document.getAnimations().some((a) => a.id === 'alto'));
  await p.waitForTimeout(60);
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
  await p.waitForFunction(() => !document.getAnimations().some((a) => a.id === 'alto'));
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
  if (!campo.closest('#root')) {
    seVe(campo, 'el campo');
    const etiqueta = campo.labels?.[0];
    if (etiqueta && !etiqueta.contains(campo)) seVe(etiqueta, 'el nombre del campo');
    // Con la letra muy grande puede no caber todo encima del teclado: ahí el campo va primero.
    const grupo = campo.closest('.campo');
    const error = grupo?.querySelector('.error');
    if (error && grupo.offsetHeight + 24 <= grupo.closest('.hoja-cuerpo, .contenido').clientHeight) seVe(error, 'lo que dice que falta');
  }
  const hoja = [...document.querySelectorAll('.hoja-fondo:not(.saliendo) .hoja')].at(-1);
  // Al escribir una nota se guardan los números de Finanzas: solo se revisan los botones que quedan.
  const pie = [...(hoja ?? document).querySelectorAll('.hoja-pie button, .ad-pie button, .bienvenida-pie button, .pie-fijo button, .co-llena .co-pie button, .cosecha:not([inert]) .cs-abajo > .boton')];
  const botones = pie.filter((b) => b.checkVisibility());
  if (pie.length && !botones.length) malas.push('no quedó ningún botón para guardar');
  for (const b of botones) seVe(b, `el botón «${b.getAttribute('aria-label') ?? b.textContent}»`);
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
      const hojas = p.locator('.hoja-fondo:not(.saliendo) .hoja');
      const llena = p.locator('.co-llena');
      const capa = (await hojas.count()) ? hojas.last() : (await llena.count()) ? llena.last() : p.locator((await p.locator('.cosecha').count()) ? '.cosecha section.aqui, .cosecha .cs-abajo' : '#root, .app');
      const todos = capa.locator('input:not([type=date]):not([type=time]):not([type=month]):not([type=radio]):not([type=checkbox]):not([type=file]):not([inputmode=none]), textarea');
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
      await (typeof boton === 'string' ? tocar(boton) : boton.tap());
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
      const habia = await p.locator('.hoja-fondo:not(.saliendo)').count();
      await p.keyboard.press('Escape');
      await p.waitForFunction((n) => document.querySelectorAll('.hoja').length === n, habia - 1);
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
  await tocar('Más categorías');
  await campos('Anotar, con todas las categorías');
  await tocar('Otra categoría');
  await campos('Categoría nueva');
  await alFaltar(p.getByLabel('Nombre'), 'Crear categoría', 'Escribe el nombre de la categoría.');
  await cerrarUna();
  await cerrar();
  await tocar('Cuentas');
  await tocar('Nueva cuenta');
  await campos('Cuenta nueva');
  await alFaltar(p.getByLabel('Cuánto hay hoy (opcional)'), 'Crear cuenta', 'Ponle un nombre.');
  await cerrarUna();
  await cerrar();
  await ir('Movimientos');
  await campos('Movimientos');
  await p.locator('.dia .fila').first().tap();
  await campos('Cambiar movimiento');
  await cerrar();
  await ir('Presupuesto');
  await tocar('Nuevo pago fijo');
  await campos('Pago fijo nuevo');
  await alFaltar(p.getByLabel('Nombre'), 'Guardar pago fijo', 'Escribe de cuánto es.');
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
  for (const [cual, que] of [['first', 'meta'], ['last', 'deuda']]) {
    await p.locator('.avance-datos')[cual]().tap();
    await tocar(`Cambiar la ${que}`);
    await campos(`Cambiar ${que}`);
    await cerrarUna();
    await cerrar();
  }
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  // Las hojas de solo montos usan las teclas de la app: nunca abren el teclado del celular.
  for (const n of [/^Aportar a /, /^Anotar un pago de /]) {
    await boton(n).first().tap();
    cierto((await p.locator('.hoja .monto-grande input').getAttribute('inputmode')) === 'none', 'el monto abriría el teclado del celular');
    cierto(await p.locator('.teclas').isVisible(), 'no salen las teclas de la app');
    await cerrar();
  }
  terminar(22);
}

async function alimentacion(t, c) {
  const { p, tocar, boton, opcion } = t;
  const { malas, campos, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  const buscador = p.getByRole('searchbox', { name: 'Buscar alimento' });
  await tocar('Abrir Alimentación');

  // Buscar con el teclado abierto: tiene que caber por lo menos un alimento, con su «+».
  await tocar('Agregar al almuerzo');
  await campos('Agregar');
  await buscador.tap();
  await abrirTeclado(p, c);
  await buscador.pressSequentially('arepa');
  await p.waitForTimeout(60);
  for (const m of await p.evaluate(revisar, c)) malas.push(`Buscando: ${m}`);
  const caben = await p.evaluate(({ alto, teclado, sistema }) => {
    const hasta = sistema === 'android' ? innerHeight : visualViewport.offsetTop + alto - teclado;
    return [...document.querySelectorAll('.fila-alimento')].filter((f) => {
      const b = f.querySelector('.boton-rapido').getBoundingClientRect();
      const encima = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return b.bottom <= hasta && encima?.closest('.fila-alimento') === f;
    }).length;
  }, c);
  if (caben < 1) malas.push('Buscando: no se ve ningún alimento encima del teclado');
  await p.locator('.boton-rapido').first().tap();
  await p.locator('.aviso').waitFor();
  await cerrarTeclado(p, c);
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 8000 });
  await p.locator('.fila-alimento-info').first().tap();
  await campos('Alimento');
  await opcion('En gramos');
  await campos('Alimento en gramos');
  await cerrar();
  await tocar('Borrar búsqueda');
  // Está al final de cientos de alimentos: como una persona, primero se baja y luego se toca.
  await boton('Crear un alimento').scrollIntoViewIfNeeded();
  await p.waitForTimeout(60);
  await tocar('Crear un alimento');
  await campos('Crear alimento');
  await cerrar();
  await tocar('Listo');

  await p.locator('.registros button').first().tap();
  await campos('Cambiar lo anotado');
  await cerrar();

  // Cocina: buscar una receta, y escribir la propia.
  await ir('Cocina');
  await p.locator('.co-arriba').getByRole('button', { name: 'Recetas' }).tap();
  await campos('Recetas');
  await tocar('Escribir una receta mía');
  await p.getByLabel(/¿Qué lleva\?/).fill('2 tazas de garbanzos\n1 chorizo\n1 cebolla cabezona\nsal al gusto\n2 tomates\n1 pimentón\ncilantro');
  await campos('Escribir una receta');
  await tocar('Cerrar');
  await tocar('Salir sin guardar');

  await ir('Ajustes');
  await tocar(/^Nombre/);
  await campos('Tu nombre');
  await cerrar();
  await tocar('Cambiar la meta');
  await opcion(/^Poner mi propia meta/);
  await campos('Cambiar la meta, a mano');
  await cerrar();
  await tocar('Agregar un suplemento');
  await campos('Suplemento');
  await cerrar();
  await tocar(/^Alimentos creados por ti/);
  await p.locator('.hoja button', { hasText: 'Salsa de la casa' }).tap();
  await campos('Cambiar un alimento creado');
  await cerrarUna();
  await cerrar();
  cierto(await p.locator('.navegacion').isVisible(), 'la barra de abajo no volvió');
  for (const dato of ['Edad', 'Altura', 'Peso']) {
    await tocar(new RegExp(`^${dato}`));
    cierto((await p.locator('.hoja input').count()) === 0, `«${dato}» abriría el teclado`);
    await cerrar();
  }

  // La primera vez, el nombre queda listo para escribir: el teclado sale solo.
  await tocar('Borrar todo y empezar de nuevo');
  await tocar('Borrar todo');
  await tocar('Crear mi perfil');
  await campos('El comienzo');
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('Lucía');
  await p.getByRole('textbox', { name: 'Tu nombre' }).tap();
  await abrirTeclado(p, c);
  await tocar('Siguiente');
  await p.getByRole('heading', { name: '¿Cuál es tu sexo?' }).waitFor();
  await cerrarTeclado(p, c);
  terminar(20);
}

async function mercado(t, c) {
  const { p, tocar } = t;
  const { malas, campos, alFaltar, ir, cerrar, terminar } = await recorrer(t, c);
  await tocar('Abrir Mercado');
  await ir('Agregar');
  await campos('Agregar');
  // Mientras se escribe, lo que se va entendiendo se ve encima del teclado, aunque el campo crezca.
  const campo = p.getByRole('textbox', { name: 'Qué falta' });
  await campo.tap();
  await abrirTeclado(p, c);
  /** De lo que se va entendiendo, lo que se ve completo. */
  const seVen = () => p.evaluate(() => {
    const [cuerpo, pie] = ['.hoja-cuerpo', '.hoja-pie'].map((x) => document.querySelector(`.hoja ${x}`).getBoundingClientRect());
    return [...document.querySelectorAll('.entendidas li')].filter((f) => {
      const r = f.getBoundingClientRect();
      return r.top >= cuerpo.top - 1 && r.bottom <= pie.top + 1;
    }).map((f) => f.querySelector('.fila-titulo').textContent);
  });
  for (const [que, seVe] of [['arr', 'Arr'], ['oz, leche x4 y media docena de huevos', 'Huevos'], [', panela, sal, 2 libras de papa y ajo', 'Ajo']]) {
    await campo.pressSequentially(que);
    await p.waitForTimeout(120);
    for (const m of await p.evaluate(revisar, c)) malas.push(`Agregar, al escribir «${que}»: ${m}`);
    cierto((await seVen()).includes(seVe), `al escribir «${que}» se ve ${await seVen()}, y no ${seVe}`);
  }
  // Una lista pegada se mira desde arriba.
  await campo.fill('');
  await campo.fill(['Papa', 'Yuca', 'Tomate', 'Cebolla', 'Ajo', 'Arroz', 'Lentejas', 'Pan', 'Queso', 'Leche', 'Jabón'].join('\n'));
  await p.waitForTimeout(120);
  for (const m of await p.evaluate(revisar, c)) malas.push(`Agregar, con una lista pegada: ${m}`);
  igual(await p.locator('.hoja-cuerpo').evaluate((e) => e.scrollTop), 0, 'con una lista pegada');
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  for (const m of await p.evaluate(revisar, c)) malas.push(`Después de agregar: ${m}`);
  await cerrarTeclado(p, c);
  await cerrar();
  await p.locator('.pasillo .cuanto').first().tap();
  await campos('Una cosa');
  const nombre = p.locator('.hoja').getByLabel('Nombre');
  await nombre.fill('papa');
  await alFaltar(nombre, 'Guardar', 'papa ya está en la lista.');
  await cerrar();
  await tocar('Terminar');
  cierto((await p.locator('.hoja .monto-grande input').getAttribute('inputmode')) === 'none', 'el monto abriría el teclado del celular');
  await tocar('Otro');
  await campos('Dónde fue la compra');
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(5);
}

async function habitos(t, c) {
  const { p, tocar } = t;
  const { malas, campos, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  await tocar('Abrir Hábitos');
  await ir('Nuevo');
  await campos('Nuevo');
  // Mientras se escribe, cómo va a quedar se ve completo encima del teclado.
  const campo = p.getByRole('textbox', { name: 'Qué quieres hacer' });
  await campo.tap();
  await abrirTeclado(p, c);
  for (const que of ['meditar', ' 10 minutos de noche', ' 3 veces por semana']) {
    await campo.pressSequentially(que);
    await p.waitForTimeout(120);
    for (const m of await p.evaluate(revisar, c)) malas.push(`Nuevo, al escribir «${que}»: ${m}`);
    const seVe = await p.evaluate(() => {
      const [queda, cuerpo, pie] = ['.h-queda', '.hoja-cuerpo', '.hoja-pie'].map((x) => document.querySelector(`.hoja ${x}`).getBoundingClientRect());
      return queda.top >= cuerpo.top - 1 && queda.bottom <= pie.top + 1;
    });
    cierto(seVe, `al escribir «${que}» no se ve cómo va a quedar`);
  }
  await tocar('Sembrar');
  await t.sinHoja();
  await cerrarTeclado(p, c);
  await tocar('Ver Meditar 10 minutos');
  await tocar('Cambiar');
  await campos('Cambiar');
  await cerrarUna();
  await cerrar();
  await ir('Nuevo');
  await t.escoger('Para dejar');
  await campos('Nuevo, para dejar');
  const malo = p.getByRole('textbox', { name: 'Qué quieres dejar' });
  await malo.tap();
  await abrirTeclado(p, c);
  await malo.pressSequentially('dejar de trasnochar');
  await p.waitForTimeout(120);
  cierto(
    await p.evaluate(() => {
      const [queda, cuerpo, pie] = ['.h-queda', '.hoja-cuerpo', '.hoja-pie'].map((x) => document.querySelector(`.hoja ${x}`).getBoundingClientRect());
      return queda.top >= cuerpo.top - 1 && queda.bottom <= pie.top + 1;
    }),
    'al escribir algo para dejar no se ve cómo va a quedar',
  );
  await cerrarTeclado(p, c);
  await cerrar();
  await p.locator('.hu-renglon .h-marca').first().tap();
  await tocar('Cambiar');
  await campos('Cambiar lo que dejo');
  await cerrarUna();
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(5);
}

async function animo(t, c) {
  const { p, tocar } = t;
  const { campos, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  await tocar('Abrir Ánimo');
  await p.locator('.a-cielo').tap({ position: { x: 60, y: 90 } });
  await p.locator('.a-mas[data-abierto]').waitFor();
  await tocar('Escribir algo');
  await campos('Escribir algo');
  await cerrar();
  // El cielo sigue siendo cielo: lo que se estaba marcando no se perdió.
  await p.locator('.a-mas[data-abierto]').waitFor();
  await tocar('Dejarlo sin guardar');
  await tocar('Diario');
  await campos('El diario, en blanco');
  await p.getByLabel('Lo que quieras contar').fill('Un renglón.\n'.repeat(3));
  await campos('El diario');
  // Con la hoja llena de lado a lado, lo que se escribe al final se ve por encima del teclado y de los botones.
  await p.getByLabel('Lo que quieras contar').fill('Un renglón cualquiera.\n'.repeat(40));
  await p.getByLabel('Lo que quieras contar').press('Control+End');
  await abrirTeclado(p, c);
  await p.keyboard.type('fin');
  await p.waitForTimeout(120);
  const [fin, pie] = await p.evaluate(() => [document.activeElement.getBoundingClientRect().bottom, document.querySelector('.ad-pie').getBoundingClientRect().top]);
  cierto(fin <= pie + 0.5, `en el diario, el último renglón queda en ${fin} y los botones empiezan en ${pie}`);
  await cerrarTeclado(p, c);
  await tocar('Buscar y ver todas las hojas');
  await campos('Buscar en el diario');
  await tocar('Volver a la hoja');
  await tocar('Volver a hoy');
  await tocar('Paraguas');
  await tocar('Guardar algo');
  await campos('Guardar en el paraguas');
  await cerrarUna();
  await cerrar();
  await tocar('Ver lo que marcaste hoy');
  await p.locator('.a-fila').first().tap();
  await campos('Corregir');
  await cerrarUna();
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(3);
}

async function almanaque(t, c) {
  const { p, tocar, escoger } = t;
  const { campos, alFaltar, ir, cerrar, terminar } = await recorrer(t, c);
  const que = p.getByLabel('Qué vas a anotar');
  await tocar('Abrir Almanaque');
  await ir('Anotar');
  await campos('Anotar');
  await alFaltar(que, 'Guardar', 'Escribe qué hay que hacer.');
  await que.fill('Llevar a Mota a la veterinaria todos los martes y jueves a las 10 de la mañana');
  await campos('Anotar, con lo que se entendió');
  await cerrar();
  // Lo que se repite pregunta además qué se cambia.
  await p.getByRole('button', { name: 'Hoja anterior', exact: false }).waitFor({ state: 'attached' });
  await p.locator('.al-taco > [data-cual=esta] .al-cambiar').first().tap();
  await campos('Cambiar');
  const solo = p.getByRole('radio', { name: 'Solo la de este día' });
  if (await solo.count()) {
    await escoger('Solo la de este día');
    await campos('Cambiar, solo la de ese día');
  }
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(3);
}

async function estanteria(t, c) {
  const { p, tocar, escoger } = t;
  const { campos, alFaltar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  await tocar('Abrir Estantería');
  await tocar(/^Libro: Cien años de soledad/);
  await campos('La cinta');
  await tocar('Lo terminé');
  await campos('Qué te dejó');
  await cerrarUna();
  await cerrar();
  await tocar(/^Libro: Satanás/);
  await tocar('Prestarlo');
  await campos('Prestar');
  await alFaltar(p.getByLabel('O escribe el nombre'), p.locator('.hoja').last().getByRole('button', { name: 'Prestarlo', exact: true }), 'Escribe un nombre.');
  await cerrarUna();
  await cerrar();
  await ir('Agregar');
  await escoger('Ya acabé');
  await p.getByRole('switch').tap();
  await campos('Poner');
  await alFaltar(p.getByLabel('¿Cómo se llama?'), 'Ponerlo', 'Escribe cómo se llama.');
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(4);
}

async function casa(t, c) {
  const { p, tocar } = t;
  const { campos, alFaltar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, c);
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  await tocar('Abrir Casa');
  await ir('Agregar');
  await p.getByRole('button', { name: /^Otras cosas\. / }).tap();
  await campos('Agregar');
  await alFaltar(p.getByLabel('Qué hay que hacer'), 'Agregar', 'Escribe qué hay que hacer.');
  await tocar('Volver');
  await tocar('Listo');
  await p.getByRole('button', { name: /^Tanque\. / }).tap();
  await tocar('Ya lo hice');
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  await tocar(/^¿Costó algo\?/);
  cierto((await p.locator('.hoja .monto-grande input').getAttribute('inputmode')) === 'none', 'el monto abriría el teclado del celular');
  await cerrarUna();
  await tocar('Cambiar qué se hace y cada cuánto');
  await campos('Cambiar');
  await alFaltarNombre();
  await p.locator('.v-fila-vez').first().tap();
  await campos('Corregir una vez');
  await cerrarUna();
  await cerrarUna();
  await cerrar();
  await ir('Nevera');
  await ir('Agregar');
  await enHoja('Un teléfono').tap();
  await p.getByRole('dialog', { name: 'Un teléfono' }).waitFor();
  await campos('Un teléfono');
  await alFaltar(p.getByRole('textbox', { name: 'Teléfono' }), 'Guardar', 'Escribe cómo se llama.');
  await cerrar();
  await ir('Agregar');
  await enHoja('Una garantía').tap();
  await p.getByRole('dialog', { name: 'Una garantía' }).waitFor();
  await campos('Una garantía');
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(7);

  async function alFaltarNombre() {
    const nombre = p.locator('.hoja').last().getByLabel('Qué hay que hacer');
    await nombre.fill('');
    await alFaltar(nombre, enHoja('Guardar'), 'Escribe qué hay que hacer.');
    await nombre.fill('Lavar el tanque');
  }
}

/** Lo que se escribe en las instrucciones de cada módulo, y dónde se ve cómo queda. */
const ENSENAN = [
  ['Salud', 'Troté 20 minutos', '.rg-entendi', 'Trotar'],
  ['Mercado', '2 leches y media libra de queso', '.ins-entendidas', 'Queso'],
  ['Hábitos', 'Leer 20 minutos de noche', '.h-queda', 'Leer 20 minutos'],
  ['Almanaque', 'Odontólogo el jueves a las 3', '.al-entendi', 'Odontólogo'],
  ['Estantería', 'Cien años de soledad', '.ins-campo', ''],
  ['Ánimo', 'Caminar por la tarde', '.ins-campo', '', 'Ahora no'],
];
/** Mientras se prueba cómo se escribe, se ve lo que entendió. */
async function instrucciones(t, c) {
  const { p, tocar } = t;
  const { malas, campos, terminar } = await recorrer(t, c);
  for (const [nombre, escribe, queda, dice, antes] of ENSENAN) {
    await tocar(`Abrir ${nombre}`);
    if (antes) await tocar(antes);
    await campos(`Las instrucciones de ${nombre}`);
    const campo = p.locator('.ins-cuerpo :is(textarea, input[type=text])');
    await campo.tap();
    await abrirTeclado(p, c);
    await campo.fill(escribe);
    await p.locator(queda, { hasText: dice }).waitFor();
    await p.waitForTimeout(150);
    const [va, hasta] = await p.evaluate((q) => [document.querySelector(q).getBoundingClientRect().bottom, Math.min(window.visualViewport.height + window.visualViewport.offsetTop, document.querySelector('.ins-pie').getBoundingClientRect().top)], queda);
    if (va > hasta + 1) malas.push(`Las instrucciones de ${nombre}: lo que entendió va hasta ${va}, y se ve hasta ${hasta}`);
    await cerrarTeclado(p, c);
    for (let i = antes ? 2 : 1; i; i--) await p.goBack();
  }
  terminar(6);
}

async function salud(t, c) {
  const { p, tocar } = t;
  const { malas, campos, alFaltar, cerrar, terminar } = await recorrer(t, c);
  const enHoja = (nombre) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last().getByRole('button', { name: nombre, exact: true });
  const parte = (titulo) => p.locator('section').filter({ has: p.getByRole('heading', { name: titulo, exact: true }) });
  await tocar('Abrir Salud');
  const ir = (nombre) => p.getByRole('navigation', { name: 'Secciones de Salud' }).getByRole('button', { name: nombre, exact: true }).tap();
  await ir('Info');
  await campos('Info');
  await ir('Registros');
  await campos('Registros');
  // Por largo que sea lo escrito, «Guardar» se ve y no tapa el campo.
  const registro = p.locator('#rg-campo');
  await registro.tap();
  await abrirTeclado(p, c);
  for (const que of ['Caminé 40 minutos ayer', ', sentadillas 3 de 12 con 20 kilos', ', pilates 45 minutos y cintura 87,5']) {
    await registro.pressSequentially(que);
    await p.waitForTimeout(160);
    const { campo, boton, hasta } = await p.evaluate(() => {
      const [campo, boton] = ['#rg-campo', '.rg-escribe .boton'].map((x) => document.querySelector(x).getBoundingClientRect().toJSON());
      return { campo, boton, hasta: window.visualViewport.height };
    });
    if (boton.bottom > hasta || campo.bottom > boton.top + 1) malas.push(`Registros, al escribir «${que}»: el campo va hasta ${campo.bottom}, «Guardar» de ${boton.top} a ${boton.bottom}, y se ve hasta ${hasta}`);
  }
  await cerrarTeclado(p, c);
  await registro.fill('');
  await tocar('Médico');
  await campos('Lo que ha sentido');
  await tocar('Ver la hoja para llevar');
  await campos('La hoja para llevar');
  await cerrar();
  await tocar('Otra cita');
  await campos('Una cita');
  await alFaltar(p.getByLabel('Con quién y cuándo'), enHoja('Guardar'), 'Escribe con quién es.');
  // Mientras se escribe se ve cómo va quedando.
  const campo = p.getByLabel('Con quién y cuándo');
  await campo.tap();
  await abrirTeclado(p, c);
  for (const que of ['odontología', ' el jueves a las 3']) {
    await campo.pressSequentially(que);
    await p.waitForTimeout(120);
    for (const m of await p.evaluate(revisar, c)) malas.push(`Una cita, al escribir «${que}»: ${m}`);
    const seVe = await p.evaluate(() => {
      const [queda, cuerpo, pie] = ['.sa-como', '.hoja-cuerpo', '.hoja-pie'].map((x) => document.querySelector(`.hoja ${x}`).getBoundingClientRect());
      return queda.top >= cuerpo.top - 1 && queda.bottom <= pie.top + 1;
    });
    if (!seVe) malas.push(`Una cita, al escribir «${que}»: no se ve cómo va quedando`);
  }
  await cerrarTeclado(p, c);
  await cerrar();
  await parte('Lo que tomas').getByRole('button', { name: 'Agregar' }).tap();
  await campos('Algo que toma');
  await alFaltar(p.getByLabel('Cómo se llama'), enHoja('Guardar'), 'Escribe cómo se llama.');
  await cerrar();
  await p.locator('.sa-acaba .enlace').first().tap();
  await campos('Compró más');
  await cerrar();
  await p.locator('.sa-sentido').first().tap();
  await campos('Lo que sintió');
  await cerrar();
  await parte('En una emergencia').getByRole('button', { name: 'Cambiar' }).tap();
  await campos('En una emergencia');
  await cerrar();
  cierto(await p.locator('.barra-abajo').isVisible(), 'la barra de abajo no volvió');
  terminar(13);
}

async function cosecha(t, c) {
  const { p, tocar } = t;
  const { campos, cerrarUna, terminar } = await recorrer(t, c);
  await p.locator('.aviso-cosecha').tap();
  await p.locator('.cosecha.sirviendo').waitFor();
  await p.locator('.cosecha:not(.sirviendo)').waitFor();
  await tocar('Cambiar el nombre');
  await campos('El nombre del mes');
  await cerrarUna();
  await p.locator('.cs-pasos button').nth(2).tap();
  await p.getByLabel('En una frase, si quieres').waitFor();
  await p.waitForTimeout(500);
  await campos('La frase');
  await p.locator('.cs-pasos button').last().tap();
  await tocar(/^Escribir/);
  await campos('La semilla');
  terminar(3);
}

for (const c of CELULARES) {
  const opciones = { ancho: c.ancho, alto: c.alto, tema: c.sistema === 'iphone' ? 'dark' : 'light' };
  prueba(`Finanzas en ${c.nombre}`, { ...opciones, datos }, (t) => finanzas(t, c));
  prueba(`Alimentación en ${c.nombre}`, { ...opciones, comida }, (t) => alimentacion(t, c));
  prueba(`Mercado en ${c.nombre}`, { ...opciones, ...conMercado }, (t) => mercado(t, c));
  prueba(`Hábitos en ${c.nombre}`, { ...opciones, ...conHabitos }, (t) => habitos(t, c));
  prueba(`Ánimo en ${c.nombre}`, { ...opciones, ...conAnimo }, (t) => animo(t, c));
  prueba(`Casa en ${c.nombre}`, { ...opciones, ...conCasa, de: 'casa' }, (t) => casa(t, c));
  prueba(`Almanaque en ${c.nombre}`, { ...opciones, ...conAlmanaque }, (t) => almanaque(t, c));
  prueba(`Estantería en ${c.nombre}`, { ...opciones, ...conEstanteria }, (t) => estanteria(t, c));
  prueba(`Las instrucciones en ${c.nombre}`, { ...opciones, ajustes: { version: 1, nombre: '', modulos: ['salud', 'mercado', 'habitos', 'almanaque', 'estanteria', 'animo'], instrucciones: [], desde: '', ultimaCopia: new Date().toISOString() } }, (t) => instrucciones(t, c));
  prueba(`Salud en ${c.nombre}`, { ...opciones, ...conSalud }, (t) => salud(t, c));
  prueba(`La cosecha en ${c.nombre}`, { ...opciones, ...enero(), cosecha: cosechaDe([], 'no'), ...enFecha(PRIMERO) }, (t) => cosecha(t, c));
}

await correr({ aLaVez: 5 });
