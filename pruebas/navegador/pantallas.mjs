/*
 * Recorre todas las pantallas en varios tamaños de celular, con letra normal y grande, y
 * con datos exagerados. Busca cosas que se salen, textos cortados, botones muy pequeños
 * para el dedo y botones tapados.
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

/** Corre dentro de la página: devuelve la lista de problemas de lo que se está viendo. */
function revisar() {
  const malas = new Set();
  const hojas = document.querySelectorAll('.hoja');
  const capa = hojas[hojas.length - 1] ?? document.querySelector('.app');
  const marco = capa.getBoundingClientRect();
  const nombre = (el) => `<${el.tagName.toLowerCase()} class="${el.className?.baseVal ?? el.className}"> «${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 50)}»`;
  const seVe = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.closest('.oculto, [inert], .tabla-corre') && getComputedStyle(el).visibility !== 'hidden';
  };
  const todos = [...capa.querySelectorAll('*')].filter(seVe);
  if (document.scrollingElement.scrollWidth > innerWidth + 1) malas.add('la página se corre hacia los lados');

  for (const el of todos) {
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
    const s = getComputedStyle(el);
    if (s.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) malas.add(`texto cortado: ${nombre(el)} (${el.scrollWidth} en ${el.clientWidth})`);
  }

  // Los toques: 44 píxeles de lado, como piden Apple y las guías de accesibilidad.
  const toques = capa.querySelectorAll('button, summary, a[href], input:not([type=radio]):not([type=checkbox]):not([type=file]), .segmento label, .temas label, .escoger label, .casilla, .marcar label');
  for (const toque of toques) {
    // Un campo dentro de su nombre se abre tocando cualquiera de los dos.
    const el = toque.closest('label') ?? toque;
    if (!seVe(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.height < 43.5 || r.width < 43.5) malas.add(`muy pequeño para el dedo: ${nombre(el)} (${Math.round(r.width)}×${Math.round(r.height)})`);
    // ¿Hay algo encima? Solo si su centro está dentro de la parte que se ve.
    const caja = el.closest('.contenido, .hoja-cuerpo')?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight };
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    if (y <= caja.top + 1 || y >= caja.bottom - 1) continue;
    const encima = document.elementFromPoint(x, y);
    if (encima && !el.contains(encima) && !encima.contains(el)) malas.add(`tapado: ${nombre(el)} por ${nombre(encima)}`);
  }

  // Lo de abajo siempre a la vista.
  for (const el of capa.querySelectorAll(':scope > .hoja-pie .boton, :scope > .barra-abajo button, :scope > .pie-fijo .boton')) {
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
const VARIANTES = [
  ['', { datos: normal, comida }, 16],
  [', datos exagerados', { datos: exagerado(), comida: comidaExagerada() }, 16],
  [', letra grande', { datos: normal, comida }, 22],
];

/** Lo que comparten los recorridos: mirar cada pantalla, moverse y, al final, decir los problemas. */
async function recorrer({ p, sinHoja }, letra) {
  const problemas = new Set();
  await p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
  const revisarAqui = async (donde) => {
    for (const m of await p.evaluate(revisar)) problemas.add(`${donde}: ${m}`);
  };
  return {
    async mirar(donde) {
      await p.waitForTimeout(60);
      await p.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished))); // que termine de abrir
      await revisarAqui(donde);
      // También lo que queda más abajo.
      const sigue = await p.evaluate(() => {
        const c = [...document.querySelectorAll('.hoja-cuerpo')].at(-1) ?? document.querySelector('.contenido');
        if (!c || c.scrollHeight <= c.clientHeight + 4) return false;
        c.scrollTo(0, 99999);
        return true;
      });
      if (sigue) await revisarAqui(`${donde}, abajo`);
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

/** Lo que hay por fuera de los módulos, y Finanzas. */
async function finanzas(t, letra) {
  const { p, tocar, boton } = t;
  const { mirar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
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
  await p.evaluate(() => document.querySelector('.contenido').scrollTo(0, 0));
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
  const { p, tocar, boton, escoger } = t;
  const { mirar, ir, cerrar, cerrarUna, terminar } = await recorrer(t, letra);
  const buscador = p.getByRole('textbox', { name: 'Buscar un alimento' });
  await tocar('Abrir Alimentación');
  await mirar('Diario');
  await p.locator('#t-desayuno').locator('xpath=ancestor::section').locator('.registros button').last().tap();
  await mirar('Cambiar lo anotado');
  await cerrar();
  await boton(/^Meta: /).tap();
  await escoger('Calcularla');
  await mirar('Meta calculada');
  await escoger('Escribirla yo');
  await mirar('Meta a mano');
  await cerrar();
  await tocar('Semana anterior');
  await mirar('Otro día');
  await tocar('Agregar a la cena');
  await mirar('Agregar en otro día');
  await tocar('Volver al diario');
  await ir('Hoy');
  await tocar('Agregar al almuerzo');
  await mirar('Agregar');
  await buscador.fill('arepa');
  await mirar('Buscar');
  await p.locator('.fila-alimento .fila').first().tap();
  await mirar('Alimento');
  await cerrar();
  await buscador.fill('algo que no está en ninguna parte');
  await mirar('Buscar sin resultados');
  await boton(/^Crear «/).tap();
  await mirar('Crear alimento');
  await tocar('Crear alimento');
  await mirar('Crear alimento, con errores');
  await tocar('Escoger una');
  await mirar('Categorías');
  await cerrarUna();
  await cerrar();
  await tocar('Listo');
  await ir('Progreso');
  await p.locator('.tramo').first().tap();
  await p.getByText('Ver los siete días en una tabla').tap();
  await mirar('Progreso');
  await tocar('Ver mi peso');
  await boton(/^Ver los \d+$/).tap();
  await mirar('Peso');
  await p.evaluate(() => document.querySelector('.contenido').scrollTo(0, 0));
  await tocar('Anotar mi peso');
  await mirar('Anotar el peso');
  await cerrar();
  await ir('Ajustes');
  await tocar('Ver la lista de alimentos');
  await p.getByText(/^De dónde salen los /).tap();
  await mirar('Alimentos');
  await p.locator('.filtros').getByRole('button', { name: 'Creados por ti' }).tap();
  await mirar('Alimentos propios');
  await p.evaluate(() => document.querySelector('.contenido').scrollTo(0, 0));
  await p.locator('.fila-alimento .fila').first().tap();
  await p.getByText('De dónde salen estos datos').tap();
  await mirar('Alimento propio');
  await tocar('Cambiar sus datos');
  await mirar('Cambiar alimento');
  await cerrarUna();
  await cerrar();
  await ir('Ajustes');
  await mirar('Ajustes de Alimentación');
  await boton(/^Tu nombre/).tap();
  await mirar('Tu nombre');
  await cerrar();
  await boton(/^Agua /).tap();
  await escoger(/^Poner la mía/);
  await mirar('Meta de agua');
  await cerrar();
  await boton('Agregar un suplemento').tap();
  await mirar('Agregar suplemento');
  await cerrar();
  await boton(/^(Vitamina D|Multivitamínicoconminerales)/).last().tap();
  await mirar('Cambiar suplemento');
  await cerrar();
  await tocar('Borrar mi peso');
  await mirar('Borrar el peso');
  await cerrar();
  await tocar('Borrar los datos de Alimentación');
  await mirar('Borrar');
  terminar();
}

/** Lo que se ve la primera vez: el permiso, todo vacío, y traer los datos de Avocado. */
async function alimentacionNueva(t, letra, suyo) {
  const { p, tocar } = t;
  const { mirar, ir, cerrar, terminar } = await recorrer(t, letra);
  await mirar('Inicio sin nada');
  await tocar('Abrir Alimentación');
  await mirar('Permiso');
  await tocar('Acepto y soy mayor de 18');
  await p.getByText('Anota lo primero que comiste hoy').waitFor();
  await mirar('Diario vacío');
  await tocar('Poner una meta de calorías');
  await mirar('Primera meta');
  await tocar('Guardar meta');
  await mirar('Primera meta, con errores');
  await cerrar();
  await ir('Progreso');
  await mirar('Progreso vacío');
  await tocar('Llevar mi peso');
  await mirar('Peso vacío');
  await tocar('Anotar mi peso');
  await tocar('Guardar peso');
  await mirar('Primer peso, con errores');
  await cerrar();
  await ir('Ajustes');
  await mirar('Ajustes vacíos');
  await tocar('Traer datos de Avocado');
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
