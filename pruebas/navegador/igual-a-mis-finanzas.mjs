/*
 * Los mismos datos en Mis Finanzas y en esta app tienen que dar los mismos números, en
 * todas las pantallas y en los seis meses. Necesita una copia de app-financiera al lado:
 *   node pruebas/navegador/igual-a-mis-finanzas.mjs
 * (o MIS_FINANZAS=/ruta/a/app-financiera). A esa carpeta no le cambia nada.
 */
import { existsSync } from 'node:fs';
import { ejemplo } from '../ejemplo.mjs';
import { servir } from '../servidor.mjs';
import { cierto, correr, igual, prueba, texto } from './ayuda.mjs';

const carpeta = process.env.MIS_FINANZAS ?? '../somoselcosmo/app-financiera';
if (!existsSync(carpeta)) {
  console.log(`No está ${carpeta}: esta prueba se salta.`);
  process.exit(0);
}
const vieja = await servir(carpeta);
const plata = (t) => (/[−-]/.test(t) ? -1 : 1) * Number(t.replace(/\D/g, ''));
const numeros = (t) => [...t.matchAll(/([−-]?)\$\s?([\d.]+)/g)].map((m) => (m[1] ? -1 : 1) * Number(m[2].replace(/\./g, '')));

/** Datos con de todo: centavos, notas largas, categorías quitadas, metas y deudas en cada estado. */
function datosDificiles(hoy) {
  const d = ejemplo(hoy);
  d.movimientos.push(
    { id: 'c-1', tipo: 'gasto', monto: 1234.56, categoria: 'Mercado', fecha: hoy, nota: 'Con centavos' },
    { id: 'c-2', tipo: 'ingreso', monto: 999.99, categoria: 'Ventas', fecha: hoy, nota: 'Más centavos' },
    { id: 'c-3', tipo: 'gasto', monto: 77000, categoria: 'Categoría que ya no está', fecha: hoy, nota: '<b>Letras raras</b> & "comillas"' },
    { id: 'c-4', tipo: 'gasto', monto: 5000000, categoria: 'Otros', fecha: `${Number(hoy.slice(0, 4)) - 1}-01-15`, nota: 'Del año pasado' },
  );
  d.presupuestos.Entretenimiento = 20000;
  d.metas.push(
    { id: 'm-3', nombre: 'Se pasó la fecha', objetivo: 800000, fechaLimite: '2026-01-31', aportes: [{ fecha: hoy, monto: 100000 }, { fecha: hoy, monto: -40000 }] },
  );
  d.deudas.push({ id: 'd-3', nombre: 'Ya pagada', tipo: 'debo', monto: 90000, nota: '', abonos: [{ fecha: hoy, monto: 90000 }] });
  return d;
}

async function numerosDeLaVieja(p, hoy) {
  await p.goto(vieja.url);
  await p.evaluate((d) => localStorage.setItem('mis-finanzas-v1', JSON.stringify(d)), datosDificiles(hoy));
  await p.reload();
  const ir = (v) => p.locator(`.tabs [data-vista="${v}"]`).tap();
  const salida = { meses: [] };
  for (let i = 0; i < 6; i++) {
    await ir('inicio');
    const [saldo, ingresos, gastos, balance] = numeros(await texto(p.locator('.tarjeta.saldo')));
    const barras = p.locator('.fila-barra');
    const categorias = [];
    for (let k = 0; k < (await barras.count()); k++) categorias.push([await texto(barras.nth(k).locator('.nombre')), plata(await texto(barras.nth(k).locator('.valor')))]);
    await ir('movimientos');
    const resumen = await texto(p.locator('.resumen-filtro'));
    const montos = (await p.locator('.lista-movs li').allInnerTexts()).map((t) => numeros(t.replace(/\s+/g, ' ')).at(-1));
    await ir('presupuestos');
    const limites = [];
    const items = p.locator('.item-progreso');
    for (let k = 0; k < (await items.count()); k++) {
      const [gastado, limite] = numeros(await texto(items.nth(k).locator('.cifras')));
      limites.push([await texto(items.nth(k).locator('strong')), gastado, limite, (await texto(items.nth(k).locator('.estado'))).replace(/^\S+\s?/, '')]);
    }
    salida.meses.push({ mes: await texto(p.locator('#mes-label')), saldo, ingresos, gastos, balance, categorias, cuantos: parseInt(resumen), montos, limites });
    await p.locator('#selector-mes button').first().tap();
  }
  await ir('metas');
  const metas = p.locator('.item-progreso');
  salida.metas = [];
  for (let k = 0; k < (await metas.count()); k++) {
    const t = await texto(metas.nth(k));
    salida.metas.push([await texto(metas.nth(k).locator('strong')), ...numeros(await texto(metas.nth(k).locator('.cifras'))), /ahorra \$ /.test(t) ? 1 : 0]);
  }
  salida.pendientes = numeros((await p.locator('h3').allInnerTexts()).join(' '));
  await ir('ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), p.locator('[data-accion="exportar-json"]').tap()]);
  const [tabla] = await Promise.all([p.waitForEvent('download'), p.locator('[data-accion="exportar-csv"]').tap()]);
  return { salida, archivo: await bajada.path(), nombre: bajada.suggestedFilename(), tabla: await tabla.path() };
}

async function numerosDeLaNueva(p, { boton, tocar, sinHoja }) {
  const ir = (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
  const main = p.locator('main');
  const salida = { meses: [] };
  // El balance del mes sale aparte cuando hay un tope.
  await ir('Presupuesto');
  await tocar('Poner un tope');
  for (const c of '9000000') await tocar(c);
  await tocar('Guardar tope');
  await sinHoja();
  for (let i = 0; i < 6; i++) {
    await ir('Resumen');
    const saldo = plata(await texto(p.locator('.franja .cifra')));
    const [ingresos, gastos, balance] = numeros(await texto(p.locator('.cuentas-mes')));
    if (await boton(/^Ver las \d+ categorías$/).count()) await tocar(/^Ver las \d+ categorías$/);
    const filas = p.locator('.de-gasto li');
    const categorias = [];
    for (let k = 0; k < (await filas.count()); k++) categorias.push([(await texto(filas.nth(k).locator('.pc-nombre'))).replace(/ \d+ %$/, ''), plata(await texto(filas.nth(k).locator('.pc-monto')))]);
    await ir('Movimientos');
    const cuantos = parseInt(await texto(p.locator('.resumen-lista')));
    // Los primeros se dibujan de una vez y los demás, un instante después.
    await p.waitForFunction((n) => document.querySelectorAll('.dia .fila-monto').length === n, cuantos);
    const montos = (await p.locator('.dia .fila-monto').allInnerTexts()).map(plata);
    await ir('Presupuesto');
    const limites = [];
    const items = p.locator('.limites li');
    for (let k = 0; k < (await items.count()); k++) {
      const gastado = plata(await texto(items.nth(k).locator('.fila-monto')));
      const limite = plata(await texto(items.nth(k).locator('.limite-pie .suave')));
      const clase = await items.nth(k).locator('.estado').getAttribute('class');
      limites.push([await texto(items.nth(k).locator('.limite-nombre')), gastado, limite, { 'estado-bien': 'Vas bien', 'estado-cerca': 'Cerca del límite', 'estado-pasado': 'Excedido' }[clase.split(' ')[1]]]);
    }
    salida.meses.push({ mes: await texto(p.locator('.mes-nombre strong')), saldo, ingresos, gastos, balance, categorias, cuantos, montos, limites });
    await boton('Mes anterior').tap();
  }
  await ir('Metas');
  const metas = main.locator('.avances li');
  salida.metas = [];
  for (let k = 0; k < (await metas.count()); k++) {
    const detalles = await metas.nth(k).locator('.avance-detalle').allInnerTexts();
    const [ahorrado, objetivo] = numeros(detalles[0].replace(/\s+/g, ' '));
    // La nueva cuenta lo que ya se apartó este mes, y Mis Finanzas no: aquí solo se ve que las dos digan cuánto apartar.
    const porMes = /[Aa]parta(ste)? /.test(detalles.join(' ')) ? 1 : 0;
    salida.metas.push([await texto(metas.nth(k).locator('.fila-titulo')), ahorrado, objetivo, porMes]);
  }
  // Lo que falta de cada lado sale en el título si hay varias deudas; si hay una sola, en ella.
  salida.pendientes = [];
  for (const lado of await main.locator('.lado').all()) {
    const enTitulo = numeros(await texto(lado));
    salida.pendientes.push(...(enTitulo.length ? enTitulo : numeros(await texto(lado.locator('xpath=..').locator('.avance-falta')))));
  }
  await tocar('Opciones de Finanzas');
  const [tabla] = await Promise.all([p.waitForEvent('download'), tocar('Descargar tabla')]);
  return { salida, tabla: await tabla.path() };
}

prueba('los mismos datos dan los mismos números que en Mis Finanzas', { ancho: 390, alto: 844 }, async ({ p, contexto, boton, tocar, sinHoja }) => {
  const { readFile } = await import('node:fs/promises');
  const hoy = await p.evaluate(() => new Intl.DateTimeFormat('en-CA').format(new Date()));
  const q = await contexto.newPage();
  q.setDefaultTimeout(5000);
  const antes = await numerosDeLaVieja(q, hoy);
  await q.close();

  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), tocar('Escoger el archivo')]);
  await selector.setFiles({ name: antes.nombre, mimeType: 'application/json', buffer: await readFile(antes.archivo) });
  await tocar('Traer estos datos');
  await tocar('Ver mis finanzas');
  const ahora = await numerosDeLaNueva(p, { boton, tocar, sinHoja });

  antes.salida.meses.forEach((m, i) => {
    // En un mismo día, la nueva pone primero lo último anotado: aquí se comparan sin importar el orden.
    for (const x of [m, ahora.salida.meses[i]]) x.montos.sort((a, b) => a - b);
    for (const clave of Object.keys(m)) igual(ahora.salida.meses[i][clave], m[clave], `${m.mes}, ${clave}`);
  });
  igual(ahora.salida.metas, antes.salida.metas, 'metas y deudas');
  igual(ahora.salida.pendientes, antes.salida.pendientes, 'pendientes de las deudas');
  // La tabla de Excel: mismas filas. La nueva escribe los centavos con coma y, en un mismo día, pone primero lo último anotado.
  const filas = async (ruta) => (await readFile(ruta, 'utf8')).split('\r\n').map((f) => f.replace(/;(\d+)\.(\d+);/, ';$1,$2;')).sort();
  igual(await filas(ahora.tabla), await filas(antes.tabla), 'tabla para Excel');
  const cuantos = antes.salida.meses.reduce((t, m) => t + m.cuantos, 0);
  cierto(cuantos > 150, 'la prueba tiene que comparar muchos movimientos');
  console.log(`        comparados: 6 meses, ${cuantos} movimientos, ${antes.salida.meses.reduce((t, m) => t + m.categorias.length, 0)} totales por categoría, ${antes.salida.metas.length} metas y deudas`);
});

await correr();
await vieja.cerrar();
