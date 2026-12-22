/*
 * Recorre todas las pantallas en varios tamaños de celular, con letra normal y grande, y
 * con datos exagerados. Busca cosas que se salen, textos cortados, botones muy pequeños
 * para el dedo y botones tapados.
 */
import { ejemplo } from '../ejemplo.mjs';
import { correr, prueba } from './ayuda.mjs';

const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
const normal = ejemplo(HOY);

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
  const toques = capa.querySelectorAll('button, summary, a[href], input:not([type=radio]):not([type=file]), .segmento label, .temas label, .escoger label');
  for (const el of toques) {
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
  ['', normal, 16],
  [', datos exagerados', exagerado(), 16],
  [', letra grande', normal, 22],
];

for (const [tamano, medidas] of TAMANOS) {
  for (const [variante, datos, letra] of VARIANTES) {
    prueba(`${tamano}${variante}`, { ...medidas, datos, tema: letra === 16 ? 'light' : 'dark' }, async ({ p, tocar, boton, sinHoja }) => {
      const problemas = [];
      const agrandar = () => p.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
      await agrandar();
      const mirar = async (donde) => {
        await p.waitForTimeout(260); // que termine de abrir
        for (const m of await p.evaluate(revisar)) problemas.push(`${donde}: ${m}`);
        // También lo que queda más abajo.
        const sigue = await p.evaluate(() => {
          const c = [...document.querySelectorAll('.hoja-cuerpo')].at(-1) ?? document.querySelector('.contenido');
          if (!c || c.scrollHeight <= c.clientHeight + 4) return false;
          c.scrollTo(0, 99999);
          return true;
        });
        if (sigue) for (const m of await p.evaluate(revisar)) problemas.push(`${donde}, abajo: ${m}`);
      };
      const ir = (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
      const cerrar = async () => {
        await p.keyboard.press('Escape');
        await sinHoja();
      };
      await mirar('Inicio');
      await tocar('Tienda');
      await mirar('Tienda');
      await tocar('Ver qué trae Finanzas');
      await mirar('Ficha');
      await cerrar();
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
      await p.locator('.fila-mov').first().tap();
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
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
      await cerrar();
      await tocar('Opciones de Finanzas');
      await mirar('Opciones');
      await tocar('Borrar los datos de Finanzas');
      await mirar('Borrar');
      if (problemas.length) throw new Error([...new Set(problemas)].slice(0, 14).join('\n'));
    });
  }
}

await correr({ aLaVez: 6 });
