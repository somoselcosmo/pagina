/*
 * Recorre todas las pantallas en varios tamaños de celular, con letra normal y grande, y
 * con datos exagerados. Busca cosas que se salen, textos cortados, botones muy pequeños
 * para el dedo y botones tapados.
 */
import { comoAvocado, ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, correr, HOY, prueba } from './ayuda.mjs';

const normal = ejemplo(HOY);
const comida = conNombresLargos(ejemploComida(HOY, ALIMENTOS));

/** De los que sí existen: un suplemento y un plato con una palabra larga. */
function conNombresLargos(d) {
  d.suplementos.push({ id: 'l-1', nombre: 'Multivitamínico', cantidad: '1 cápsula' });
  for (const dia of Object.keys(d.tomas)) d.tomas[dia].push('l-1');
  const plato = ALIMENTOS.find((a) => a.nombre === 'Mute santandereano');
  const { nombre: porcion, gramos } = plato.porciones[0];
  const de = (campo) => (plato[campo] * gramos) / 100;
  d.registros.push({
    id: 'l-2', fecha: HOY, comida: 'almuerzo', alimentoId: plato.id, nombre: plato.nombre, porcion, cantidad: 1, gramos,
    kcal: de('kcal'), proteinas: de('proteinas'), carbohidratos: de('carbohidratos'), grasas: de('grasas'),
  });
  return d;
}

/** Lo más grande y largo que la app deja escribir. */
function exagerado() {
  const d = structuredClone(normal);
  const largo = 'Otorrinolaringólogos y más so';
  d.categorias.gasto.push(largo, 'Supercalifragilisticoespialido');
  d.movimientos.push(
    { id: 'g1', tipo: 'ingreso', monto: 9999999999999, categoria: 'Salario', fecha: HOY, nota: 'N'.repeat(120) },
    { id: 'g2', tipo: 'gasto', monto: 8888888888888, categoria: 'Supercalifragilisticoespialido', fecha: HOY, nota: 'Una nota larga que explica con mucho detalle para qué fue este gasto tan grande que se anotó hoy por la mañana en la plaza' },
    { id: 'g3', tipo: 'gasto', monto: 1777777777777, categoria: largo, fecha: HOY, nota: '' },
  );
  d.presupuestos = { ...d.presupuestos, Supercalifragilisticoespialido: 7777777777777, [largo]: 1777777777778 };
  d.metas.push({ id: 'g4', nombre: 'Apartamentofrentealmarconvistabonitayalt', objetivo: 9999999999999, fechaLimite: '2039-12-31', aportes: [{ fecha: HOY, monto: 1234567890123 }] });
  d.deudas.push({ id: 'g5', nombre: 'Cooperativa de ahorro y crédito del llano', tipo: 'debo', monto: 9999999999999, nota: 'Nota larguísima de la deuda para ver que no se salga de la pantalla nunca', abonos: [] });
  return d;
}

function comidaExagerada() {
  const d = structuredClone(comida);
  const nombre = 'Supercalifragilisticoespialidosamentedeliciosoconquesoyarroz';
  const porcion = 'cucharadasoperacolmadagigantes';
  const nutrientes = { proteinas: 99.9, carbohidratos: 99.9, grasas: 99.9 };
  const anotado = { fecha: HOY, alimentoId: 'g-1', porcion, cantidad: 49.75, gramos: 248750, kcal: 2238501, proteinas: 248501, carbohidratos: 248501, grasas: 248501 };
  d.propios.unshift({ id: 'g-1', nombre, categoria: 'Arepas, amasijos y fritos', kcal: 899.9, ...nutrientes, porciones: [{ nombre: porcion, gramos: 5000 }], propio: true });
  d.registros.push(
    { ...anotado, id: 'g-2', comida: 'desayuno', nombre },
    { ...anotado, id: 'g-3', comida: 'cena', nombre: 'Arroz con pollo de la abuela con mucha verdura y papa criolla', porcion: 'g', cantidad: 5000, gramos: 5000 },
  );
  d.suplementos.push({ id: 'g-4', nombre: 'Multivitamínicoconmineralesyantioxidante', cantidad: '12345678901234567890' });
  for (const dia of Object.keys(d.tomas)) d.tomas[dia].push('g-4');
  return { ...d, metaKcal: 6000, metaAguaMl: 5000, agua: { ...d.agua, [HOY]: 9750 }, pesos: { ...d.pesos, [HOY]: 399.9 } };
}

/**
 * Corre dentro de la página: devuelve la lista de problemas de lo que se está viendo.
 * A mitad de una pantalla larga basta con soloEncimados: lo demás se mide aunque no se vea.
 */
function revisar([SE_DESLIZA, soloEncimados]) {
  const malas = new Set();
  const capa = [...document.querySelectorAll('.hoja-fondo:not(.saliendo) .hoja')].at(-1) ?? document.querySelector('.app');
  const marco = capa.getBoundingClientRect();
  const nombre = (el) => `<${el.tagName.toLowerCase()} class="${el.className?.baseVal ?? el.className}"> «${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50)}»`;
  const seVe = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest('.oculto, [inert], .tabla-corre') && el.checkVisibility({ visibilityProperty: true });
  };
  const todos = [...capa.querySelectorAll('*')].filter(seVe);
  if (document.scrollingElement.scrollWidth > innerWidth + 1) malas.add('la página se corre hacia los lados');

  for (const el of soloEncimados ? [] : todos) {
    if (el.parentElement.closest('.filtros, .av-filtros, .av-chips:not(.av-envolver)')) continue; // esos se corren hacia los lados
    const r = el.getBoundingClientRect();
    if (r.right > marco.right + 1 || r.left < marco.left - 1) malas.add(`se sale de la pantalla: ${nombre(el)}`);
    const textos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (!textos.length) continue;
    for (const t of textos) {
      const rango = document.createRange();
      rango.selectNodeContents(t);
      const rt = rango.getBoundingClientRect();
      if (rt.right > marco.right + 1 || rt.left < marco.left - 1) malas.add(`texto por fuera de la pantalla: ${nombre(el)} (${Math.round(rt.left)} a ${Math.round(rt.right)}, y la pantalla va de ${Math.round(marco.left)} a ${Math.round(marco.right)})`);
    }
    // Una palabra de las que caben en un renglón no se parte en dos.
    for (const t of textos) {
      for (const { 0: palabra, index } of t.textContent.matchAll(/[\p{L}\p{N}]+/gu)) {
        if (palabra.length > 20) continue; // esas no caben
        const rango = document.createRange();
        rango.setStart(t, index);
        rango.setEnd(t, index + palabra.length);
        if (new Set([...rango.getClientRects()].map((x) => Math.round(x.top))).size > 1) malas.add(`palabra partida: «${palabra}» en ${nombre(el)}`);
      }
    }
    // Lo que dice un botón queda dentro del botón.
    const boton = el.closest('button, .segmento span, .temas span')?.getBoundingClientRect();
    if (boton) {
      const rango = document.createRange();
      rango.selectNodeContents(el);
      const rt = rango.getBoundingClientRect();
      if (rt.right > boton.right + 1 || rt.left < boton.left - 1) malas.add(`no cabe en su botón: ${nombre(el)}`);
    }
    const s = getComputedStyle(el);
    if (s.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) malas.add(`texto cortado: ${nombre(el)} (${el.scrollWidth} en ${el.clientWidth})`);
  }

  // Dos textos que quedaron uno encima del otro, o un texto y un botón.
  const ENCIMA = '.av-grafica-globo, .av-rueda, svg'; // el globo y las ruedas van encima a propósito
  /** Solo la parte que se ve de esos rectángulos: lo que se desliza por debajo de otra cosa no cuenta. */
  const aLaVista = (el, rectangulos) => {
    const ventana = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    for (let x = el; x && x !== document.body; x = x.parentElement) {
      if (getComputedStyle(x).overflowY === 'visible') continue;
      const r = x.getBoundingClientRect();
      for (const lado of ['left', 'top']) ventana[lado] = Math.max(ventana[lado], r[lado]);
      for (const lado of ['right', 'bottom']) ventana[lado] = Math.min(ventana[lado], r[lado]);
    }
    return [...rectangulos].map((r) => ({
      el, alto: r.height, left: Math.max(r.left, ventana.left), right: Math.min(r.right, ventana.right), top: Math.max(r.top, ventana.top), bottom: Math.min(r.bottom, ventana.bottom),
    })).filter((r) => r.right > r.left && r.bottom > r.top);
  };
  const seMontan = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1
    && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.4 * Math.min(a.alto, b.alto);
  const letreros = todos.flatMap((el) => {
    if (el.closest(ENCIMA)) return [];
    const textos = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    return textos.flatMap((t) => {
      const rango = document.createRange();
      rango.selectNodeContents(t);
      return aLaVista(el, rango.getClientRects());
    });
  });
  letreros.forEach((a, i) => letreros.slice(i + 1).forEach((b) => {
    if (a.el !== b.el && seMontan(a, b)) malas.add(`textos encimados: ${nombre(a.el)} y ${nombre(b.el)}`);
  }));
  const botones = todos.filter((el) => el.matches('button, .segmento label') && !el.closest(ENCIMA)).flatMap((el) => aLaVista(el, [el.getBoundingClientRect()]));
  for (const t of letreros) {
    for (const b of botones) {
      if (!b.el.contains(t.el) && !t.el.contains(b.el) && seMontan(t, b)) malas.add(`un botón encima de un texto: ${nombre(b.el)} y ${nombre(t.el)}`);
    }
  }
  // Y los números al lado del aguacate, que no lo rocen.
  const aguacate = capa.querySelector('.av-resumen .av-medidor svg')?.getBoundingClientRect();
  for (const { el, left, right } of letreros) {
    if (el.matches('.av-resumen-valor') && left < aguacate.right - 1 && right > aguacate.left + 1) malas.add(`roza el aguacate: ${nombre(el)}`);
  }
  if (soloEncimados) return [...malas];

  // Los toques: 44 píxeles de lado, como piden Apple y las guías de accesibilidad.
  const toques = capa.querySelectorAll('button, summary, a[href], input:not([type=radio]):not([type=checkbox]):not([type=file]), .segmento label, .temas label, .escoger label, .casilla, .av-suplemento');
  for (const toque of toques) {
    // Un campo dentro de su nombre se abre tocando cualquiera de los dos.
    const el = toque.closest('label') ?? toque;
    if (!seVe(el)) continue;
    const r = el.getBoundingClientRect();
    // Siete columnas de una gráfica no caben a ese ancho: son altas, y tocar la de al lado solo muestra otro día.
    if (r.height < 43.5 || r.width < (el.matches('.av-grafica-columna') ? 24 : 43.5)) malas.add(`muy pequeño para el dedo: ${nombre(el)} (${Math.round(r.width)}×${Math.round(r.height)})`);
    // ¿Hay algo encima? Solo si su centro está dentro de la parte que se ve.
    const caja = el.closest(SE_DESLIZA)?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (y <= caja.top + 1 || y >= caja.bottom - 1) continue;
    const encima = document.elementFromPoint(x, y);
    if (encima && !el.contains(encima) && !encima.contains(el)) malas.add(`tapado: ${nombre(el)} por ${nombre(encima)}`);
  }

  // Lo de abajo siempre a la vista.
  for (const el of capa.querySelectorAll('.hoja-pie button, .barra-abajo button, .pie-fijo button, .av-navegacion button, .av-agregar-pie button, .av-bienvenida-pie button')) {
    if (el.closest('[inert]')) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > innerHeight + 1 || r.top < 0) malas.add(`no se ve completo: ${nombre(el)}`);
  }
  return [...malas];
}

const TAMANOS = [
  ['320×568', { ancho: 320, alto: 568 }],
  ['360×640', { ancho: 360, alto: 640 }],
  ['412×915', { ancho: 412, alto: 915 }],
  ['acostado, 740×360', { ancho: 740, alto: 360 }],
];
const NOMBRE_LARGO = { version: 1, modulos: ['finanzas', 'alimentacion'], desde: `${HOY}T05:00:00.000Z`, ultimaCopia: `${HOY}T05:00:00.000Z`, nombre: 'Supercalifragilisticoespialido' };
const VARIANTES = [
  ['', { datos: normal, comida }, 16],
  [', datos exagerados', { datos: exagerado(), comida: comidaExagerada(), ajustes: NOMBRE_LARGO }, 16],
  [', letra grande', { datos: normal, comida }, 22],
];

/** Lo que se desliza hacia abajo en cada pantalla. */
const SE_DESLIZA = '.hoja-cuerpo, .contenido, .av-contenido, .av-agregar-lista, .av-bienvenida-cuerpo';

/** Lo que comparten los recorridos: mirar cada pantalla, moverse y, al final, decir los problemas. */
async function recorrer({ p, sinHoja }, letra) {
  const problemas = new Set();
  const ponerLetra = () => p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
  await ponerLetra();
  const revisarAqui = async (donde, soloEncimados = false) => {
    for (const m of await p.evaluate(revisar, [SE_DESLIZA, soloEncimados])) problemas.add(`${donde}: ${m}`);
  };
  /** Baja lo que se está viendo esas pantallas (0 es arriba; Infinity, el final). Dice si había hasta dónde. */
  const deslizar = (pantallas) => p.evaluate(async ([cuales, pantallas]) => {
    const c = [...document.querySelectorAll(cuales)].filter((e) => !e.closest('.saliendo, [inert]')).at(-1);
    const [tope, hasta] = [c?.scrollHeight - c?.clientHeight, pantallas && pantallas * c?.clientHeight * 0.85];
    if (!c || tope <= 4 || (hasta >= tope && pantallas !== null)) return false;
    // Dos veces: en una lista larga, los renglones se miden cuando ya se van a ver.
    for (let i = 0; i < 2; i++) {
      c.scrollTo(0, pantallas === null ? c.scrollHeight : hasta);
      await new Promise((bien) => requestAnimationFrame(() => requestAnimationFrame(bien)));
    }
    return true;
  }, [SE_DESLIZA, Number.isFinite(pantallas) ? pantallas : null]);
  return {
    async mirar(donde) {
      await p.waitForTimeout(60);
      await p.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished))); // que termine de abrir
      await revisarAqui(donde);
      // También lo que queda más abajo. En la lista de alimentos, que es larguísima, unas pantallas y el final.
      for (let i = 1; i <= 4 && (await deslizar(i)); i++) await revisarAqui(`${donde}, más abajo`, true);
      if (await deslizar(Infinity)) await revisarAqui(`${donde}, abajo`);
    },
    subir: () => deslizar(0),
    /** Cierra la app y la vuelve a abrir. */
    async otraVez() {
      await p.reload();
      await p.locator('.app').waitFor();
      await ponerLetra();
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
    terminar() {
      if (problemas.size) throw new Error([...problemas].slice(0, 14).join('\n'));
    },
  };
}

const hojaDeEncima = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();

/** Lo que hay por fuera de los módulos, y Finanzas. */
async function finanzas(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, subir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  await mirar('Inicio');
  await tocar('Tienda');
  await mirar('Tienda');
  for (const m of ['Finanzas', 'Alimentación']) {
    await tocar(`Ver qué trae ${m}`);
    await mirar(`Ficha de ${m}`);
    await cerrar();
  }
  await tocar('Ajustes');
  await mirar('Ajustes');
  await tocar('Escoger un archivo');
  await mirar('Traer datos');
  await tocar('Volver');
  await tocar('Inicio');
  await tocar('Abrir Finanzas');
  await mirar('Resumen');
  await ir('Movimientos');
  await mirar('Movimientos');
  await subir();
  await p.locator('.fila').first().tap();
  await mirar('Cambiar movimiento');
  await cerrar();
  await ir('Presupuestos');
  await mirar('Presupuestos');
  await p.locator('.limites button').first().tap();
  await mirar('Límite');
  await cerrar();
  await ir('Metas');
  await mirar('Metas');
  for (const [n, que] of [[/^Aportar a /, 'Aporte'], [/^Anotar un pago de /, 'Pago'], ['Nueva deuda', 'Deuda nueva']]) {
    await boton(n).last().tap();
    await mirar(que);
    await cerrar();
  }
  await p.locator('.avance-datos').last().tap();
  await mirar('Cambiar deuda');
  await cerrar();
  await p.locator('.avance-datos').first().tap();
  await mirar('Cambiar meta');
  await cerrar();
  await ir('Anotar');
  await mirar('Anotar');
  await tocar('Otra categoría');
  await mirar('Categoría nueva');
  await cerrarUna();
  await cerrar();
  await tocar('Opciones de Finanzas');
  await mirar('Opciones');
  await tocar('Borrar los datos de Finanzas');
  await mirar('Borrar');
  terminar();
}

async function alimentacion(t, letra) {
  const { p, tocar, boton, opcion } = t;
  const { mirar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const buscador = p.getByRole('searchbox', { name: 'Buscar un alimento' });
  await tocar('Abrir Alimentación');
  await mirar('Hoy');
  await p.getByRole('article', { name: 'Desayuno' }).locator('.av-registros button').last().tap();
  await mirar('Cambiar lo anotado');
  await cerrar();
  await tocar('Semana anterior');
  await mirar('Otro día');
  await tocar('Agregar a la cena');
  await mirar('Agregar en otro día');
  await tocar('Volver');
  await ir('Hoy');
  await tocar('Agregar al almuerzo');
  await mirar('Agregar');
  await buscador.fill('arepa');
  await mirar('Buscar');
  await p.locator('.av-fila-alimento-info').first().tap();
  await p.getByText('De dónde salen estos datos').tap();
  await mirar('Alimento');
  await cerrar();
  await buscador.fill('algo que no está en ninguna parte');
  await mirar('Buscar sin resultados');
  await boton(/^Crear «/).tap();
  await mirar('Crear alimento');
  await tocar('Guardar alimento');
  await mirar('Crear alimento, con errores');
  await boton(/^Categoría/).tap();
  await mirar('Categorías');
  await cerrarUna();
  await cerrar();
  await tocar('Borrar la búsqueda');
  await opcion('Creados por ti');
  await mirar('Creados por ti');
  await p.locator('.av-fila-alimento-info').first().tap();
  await mirar('Alimento propio');
  await tocar('Cambiar datos o categoría');
  await p.getByRole('dialog', { name: 'Cambiar alimento' }).waitFor();
  await mirar('Cambiar alimento');
  await p.keyboard.press('Escape'); // vuelve al alimento
  await p.getByRole('dialog', { name: 'Cambiar alimento' }).waitFor({ state: 'detached' });
  await cerrar();
  await tocar('Listo');

  await ir('Progreso');
  await p.locator('.av-grafica-columna').first().tap();
  await tocar(/^Ver todos/);
  await p.getByText('Ver los datos en una tabla').tap();
  await mirar('Progreso');
  await tocar('Anotar el peso');
  await mirar('Anotar el peso');
  await cerrar();

  await ir('Ajustes');
  await p.getByText(/^De dónde salen los /).tap();
  await mirar('Ajustes de Alimentación');
  for (const dato of ['Nombre', 'Sexo', 'Edad', 'Altura', 'Peso', 'Ejercicio', 'Objetivo']) {
    await boton(new RegExp(`^${dato}`)).tap();
    await mirar(dato);
    await cerrar();
  }
  for (const que of ['Cambiar la meta', /^Meta de agua/]) {
    await tocar(que);
    await mirar(`${que}, la calculada`);
    await opcion(/^Poner mi propia meta/);
    await mirar(`${que}, a mano`);
    await cerrar();
  }
  await tocar('Agregar un suplemento');
  await mirar('Agregar suplemento');
  await cerrar();
  await boton(/^(Vitamina D|Multivitamínicoconminerales)/).last().tap();
  await mirar('Cambiar suplemento');
  await cerrar();
  await tocar(/^Alimentos creados por ti/);
  await mirar('Alimentos propios');
  await hojaDeEncima(p).locator('.av-fila').first().tap();
  await mirar('Cambiar un alimento desde la lista');
  await cerrarUna();
  await cerrar();
  await tocar('Borrar todo y empezar de nuevo');
  await mirar('Borrar');
  terminar();
}

/** Lo que se ve la primera vez: las preguntas, todo vacío, y traer los datos de Avocado. */
async function alimentacionNueva(t, letra, suyo) {
  const { p, tocar, opcion } = t;
  const { mirar, ir, cerrar, otraVez, terminar } = await recorrer(t, letra);
  await mirar('Inicio sin nada');
  await tocar('Abrir Alimentación');
  await mirar('Comienzo');
  await tocar('Crear mi perfil');
  for (const [pregunta, responder] of [
    ['¿Cómo te llamas?', () => p.getByRole('textbox', { name: 'Tu nombre' }).fill('Maximiliano Bartolomé del Río').then(() => tocar('Siguiente'))],
    ['¿Cuál es tu sexo?', () => opcion('Hombre')],
    ['¿Cuándo naciste?', () => tocar('Siguiente')],
    ['¿Cuánto mides?', () => tocar('Siguiente')],
    ['¿Cuánto pesas hoy?', () => tocar('Siguiente')],
    ['¿Cuánto ejercicio vas a hacer?', () => opcion(/^3 a 5 días/)],
    ['¿Qué quieres lograr?', () => opcion(/^Subir de peso/)],
    ['¿Qué tan rápido quieres subir?', () => opcion(/^Más rápido/)],
  ]) {
    await p.getByRole('heading', { name: pregunta }).waitFor();
    await mirar(pregunta);
    await responder();
  }
  await p.getByRole('heading', { name: /esta es tu meta diaria/ }).waitFor();
  await mirar('La meta');

  // Sin responder: poniendo la meta a mano y quitándola después.
  await otraVez();
  await tocar('Abrir Alimentación');
  await tocar('Crear mi perfil');
  await tocar('Siguiente');
  await tocar('Prefiero poner mi meta a mano');
  await tocar('Guardar');
  await mirar('La meta a mano, con errores');
  await p.getByLabel('Calorías al día').fill('1000');
  await tocar('Guardar');
  await p.locator('nav').waitFor();
  await mirar('Hoy, vacío');
  await ir('Ajustes');
  await tocar('Cambiar la meta');
  await mirar('Cambiar la meta puesta a mano');
  await tocar('Quitar la meta');
  await t.sinHoja();
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 8000 }); // «Deshacer» se queda un rato encima
  await mirar('Ajustes, sin nada');
  await tocar(/^Alimentos creados por ti/);
  await mirar('Sin alimentos propios');
  await cerrar();
  await ir('Hoy');
  await mirar('Hoy, sin meta');
  await ir('Progreso');
  await mirar('Progreso, vacío');
  await tocar('Anotar el peso');
  await mirar('El primer peso');
  await cerrar();

  await ir('Ajustes');
  await tocar(/^Traer mis datos de Avocado/);
  await p.locator('input[type=file]').setInputFiles({ name: 'avocado-copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(comoAvocado(suyo, `${HOY}T12:00:00.000Z`))) });
  await p.getByText('Esto trae tu copia de Avocado').waitFor();
  await mirar('Lo que trae Avocado');
  await p.locator('.casilla').last().tap();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  await mirar('Avocado traído');
  terminar();
}

for (const [tamano, medidas] of TAMANOS) {
  for (const [variante, lleno, letra] of VARIANTES) {
    const opciones = { ...medidas, tema: letra === 16 ? 'light' : 'dark' };
    prueba(`Finanzas en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => finanzas(t, letra));
    prueba(`Alimentación en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => alimentacion(t, letra));
    prueba(`Alimentación por primera vez en ${tamano}${variante}`, { ...opciones, ajustes: { version: 1, modulos: ['alimentacion'], desde: '', ultimaCopia: '' } }, (t) => alimentacionNueva(t, letra, lleno.comida));
  }
}

await correr({ aLaVez: 6 });
