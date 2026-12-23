/*
 * Recorre todas las pantallas en varios tamaños de celular, con letra normal y grande, y
 * con datos exagerados. Busca cosas que se salen, textos cortados, botones muy pequeños
 * para el dedo y botones tapados. Las de Alimentación no van aquí: son las de Avocado, y
 * igual-a-avocado.mjs revisa que salgan iguales.
 */
import { comoAvocado, ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, correr, HOY, prueba } from './ayuda.mjs';

const normal = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);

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
    if (el.parentElement.closest('.filtros')) continue; // esos se corren hacia los lados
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
    if (el.closest('svg')) return [];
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
  const botones = todos.filter((el) => el.matches('button, .segmento label')).flatMap((el) => aLaVista(el, [el.getBoundingClientRect()]));
  for (const t of letreros) {
    for (const b of botones) {
      if (!b.el.contains(t.el) && !t.el.contains(b.el) && seMontan(t, b)) malas.add(`un botón encima de un texto: ${nombre(b.el)} y ${nombre(t.el)}`);
    }
  }
  if (soloEncimados) return [...malas];

  // Los toques: 44 píxeles de lado, como piden Apple y las guías de accesibilidad.
  const toques = capa.querySelectorAll('button, summary, a[href], input:not([type=radio]):not([type=checkbox]):not([type=file]), .segmento label, .temas label, .escoger label, .casilla');
  for (const toque of toques) {
    // Un campo dentro de su nombre se abre tocando cualquiera de los dos.
    const el = toque.closest('label') ?? toque;
    if (!seVe(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) malas.add(`muy pequeño para el dedo: ${nombre(el)} (${Math.round(r.width)}×${Math.round(r.height)})`);
    // ¿Hay algo encima? Solo si su centro está dentro de la parte que se ve.
    const caja = el.closest(SE_DESLIZA)?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (y <= caja.top + 1 || y >= caja.bottom - 1) continue;
    const encima = document.elementFromPoint(x, y);
    if (encima && !el.contains(encima) && !encima.contains(el)) malas.add(`tapado: ${nombre(el)} por ${nombre(encima)}`);
  }

  // Lo de abajo siempre a la vista.
  for (const el of capa.querySelectorAll('.hoja-pie button, .barra-abajo button, .pie-fijo button')) {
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
const SE_DESLIZA = '.hoja-cuerpo, .contenido';

/** Lo que comparten los recorridos: mirar cada pantalla, moverse y, al final, decir los problemas. */
async function recorrer({ p, sinHoja }, letra) {
  const problemas = new Set();
  await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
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
      // También lo que queda más abajo. En una lista larguísima, unas pantallas y el final.
      for (let i = 1; i <= 4 && (await deslizar(i)); i++) await revisarAqui(`${donde}, más abajo`, true);
      if (await deslizar(Infinity)) await revisarAqui(`${donde}, abajo`);
    },
    subir: () => deslizar(0),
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

/** En «Traer datos», escoge una copia de Avocado. */
async function escogerCopia(p, suyo) {
  await p.locator('input[type=file]').setInputFiles({ name: 'avocado-copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(comoAvocado(suyo, `${HOY}T12:00:00.000Z`))) });
  await p.getByText('Esto trae tu copia de Avocado').waitFor();
}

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
  await escogerCopia(p, comida);
  await mirar('Traer datos, con otros aquí');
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

/** Lo que se ve la primera vez, y traer los datos de Avocado desde los Ajustes. */
async function primeraVez(t, letra, suyo) {
  const { p, tocar } = t;
  const { mirar, terminar } = await recorrer(t, letra);
  await mirar('Inicio sin nada');
  await tocar('Tienda');
  await mirar('Tienda, sin agregar nada');
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerCopia(p, suyo);
  await mirar('Lo que trae Avocado');
  await tocar('Traer estos datos');
  await mirar('Lo que trae Avocado, sin el permiso');
  for (const cual of ['first', 'last']) await p.locator('.casilla')[cual]().tap();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  await mirar('Avocado traído');
  await tocar('Volver');
  await tocar('Inicio');
  await mirar('Inicio, después de traer');
  terminar();
}

for (const [tamano, medidas] of TAMANOS) {
  for (const [variante, lleno, letra] of VARIANTES) {
    const opciones = { ...medidas, tema: letra === 16 ? 'light' : 'dark' };
    prueba(`Finanzas en ${tamano}${variante}`, { ...opciones, ...lleno }, (t) => finanzas(t, letra));
    prueba(`Por primera vez en ${tamano}${variante}`, opciones, (t) => primeraVez(t, letra, lleno.comida));
  }
}

await correr({ aLaVez: 6 });
