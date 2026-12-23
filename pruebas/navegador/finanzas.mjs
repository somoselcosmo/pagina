/* Usar Finanzas como lo haría una persona: anotar, corregir, deshacer, límites, metas y deudas. */
import { ejemplo } from '../ejemplo.mjs';
import { cierto, correr, guardado, igual, prueba, texto } from './ayuda.mjs';

const hoyAqui = (p) => p.evaluate(() => new Intl.DateTimeFormat('en-CA').format(new Date()));
const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());
const lleno = { datos: ejemplo(HOY) };
const recien = { ajustes: { version: 1, modulos: ['finanzas'], desde: '', ultimaCopia: '' } };
const seccion = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();

prueba('anotar un gasto con las teclas y deshacerlo', recien, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Anotar');
  await teclear('45000');
  igual(await p.getByLabel('Monto en pesos').inputValue(), '45.000');
  await tocar('Borrar la última cifra');
  await teclear('0');
  await tocar('Restaurantes');
  await p.getByPlaceholder('Nota (opcional)').fill('  Almuerzo   con Ana ');
  await tocar('Anotar gasto');
  await aviso('Gasto anotado');
  await sinHoja();
  const [m] = (await guardado(p, 'finanzas')).movimientos;
  igual([m.tipo, m.monto, m.categoria, m.fecha, m.nota], ['gasto', 45000, 'Restaurantes', await hoyAqui(p), 'Almuerzo con Ana']);
  igual(await texto(p.locator('.franja .cifra')), '−$ 45.000');
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await guardado(p, 'finanzas')).movimientos, []);
  // Y sigue así al volver a abrir la app.
  await p.reload();
  await tocar('Abrir Finanzas');
  igual(await texto(p.locator('.franja .cifra')), '$ 0');
});

prueba('dos toques seguidos en «Anotar» guardan una sola vez', recien, async ({ p, tocar, teclear, sinHoja }) => {
  await tocar('Anotar');
  await teclear('5000');
  await tocar('Transporte');
  await p.getByRole('button', { name: 'Anotar gasto' }).evaluate((b) => {
    b.click();
    b.click();
    b.click();
  });
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos.length, 1);
});

prueba('si falta el monto o la categoría, lo dice y no guarda', recien, async ({ p, tocar, teclear, escoger, sinHoja }) => {
  await tocar('Anotar');
  await tocar('Anotar gasto');
  await p.getByText('Escribe cuánto fue.').waitFor();
  await teclear('8000');
  await tocar('Anotar gasto');
  await p.getByText('Escoge una categoría.').waitFor();
  await escoger('Ingreso');
  await tocar('Ventas');
  await tocar('Anotar ingreso');
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos.map((m) => [m.tipo, m.categoria]), [['ingreso', 'Ventas']]);
});

prueba('la primera categoría propia se crea sin perder lo que se estaba anotando', recien, async ({ p, tocar, boton, teclear, sinHoja }) => {
  await tocar('Anotar');
  await teclear('60000');
  await tocar('Otra categoría');
  await p.getByLabel('Nombre').fill('mercado');
  await tocar('Crear categoría');
  await p.getByText('Esa categoría ya existe.').waitFor();
  await p.getByLabel('Nombre').fill('Mascotas');
  await tocar('Crear categoría');
  await p.locator('.opcion[aria-pressed="true"]', { hasText: 'Mascotas' }).waitFor();
  igual(await p.getByLabel('Monto en pesos').inputValue(), '60.000');
  await boton('Anotar gasto').tap();
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos[0].categoria, 'Mascotas');
});

prueba('cambiar y eliminar un movimiento, y deshacerlo', lleno, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  const eran = await guardado(p, 'finanzas');
  await tocar('Abrir Finanzas');
  await seccion(p, 'Movimientos');
  await p.locator('.fila').first().tap();
  await tocar('Borrar la última cifra');
  await teclear('5');
  await tocar('Guardar cambios');
  await aviso('Cambios guardados');
  await sinHoja();
  igual((await guardado(p, 'finanzas')).movimientos.length, eran.movimientos.length);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'finanzas'), eran);
  await p.locator('.fila').nth(2).tap();
  await tocar('Eliminar este movimiento');
  await aviso('Movimiento eliminado');
  igual((await guardado(p, 'finanzas')).movimientos.length, eran.movimientos.length - 1);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'finanzas'), eran);
});

prueba('al anotar en otro mes, la pantalla se va a ese mes', recien, async ({ p, tocar, teclear, sinHoja }) => {
  await tocar('Anotar');
  await teclear('9000');
  await tocar('Mercado');
  await p.locator('.opcion-fecha input').fill('2026-03-15');
  await tocar('Anotar gasto');
  await sinHoja();
  igual(await texto(p.locator('.mes-nombre strong')), 'Marzo de 2026');
  await p.getByRole('button', { name: 'Volver a este mes' }).tap();
  cierto((await texto(p.locator('.mes-nombre strong'))) !== 'Marzo de 2026', 'no volvió a este mes');
  await p.locator('nav').getByRole('button', { name: 'Anotar' }).tap();
  igual(await p.locator('.opcion[aria-pressed="true"]').allInnerTexts(), ['Hoy']);
});

prueba('buscar, filtrar y entrar desde una categoría', lleno, async ({ p, tocar, boton, escoger }) => {
  await tocar('Abrir Finanzas');
  await boton(/^Mercado \d+ %/).tap(); // la categoría, y no un movimiento de mercado de hoy
  igual(await p.getByLabel('Buscar en este mes').inputValue(), 'Mercado');
  cierto((await p.locator('.fila-titulo').allInnerTexts()).every((t) => t === 'Mercado'), 'salieron otras categorías');
  await tocar('Borrar la búsqueda');
  await escoger('Ingresos');
  cierto((await p.locator('.fila-monto').allInnerTexts()).every((t) => t.startsWith('+')), 'salieron gastos');
  await p.getByLabel('Buscar en este mes').fill('nada que ver');
  await p.getByText('Ningún movimiento de este mes coincide').waitFor();
  await tocar('Ver todos');
  cierto((await p.locator('.fila').count()) > 10, 'no volvieron todos');
});

prueba('poner, cambiar y quitar un límite', recien, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await seccion(p, 'Presupuestos');
  await tocar('Poner límite a Mercado');
  await teclear('300000');
  await tocar('Guardar límite');
  await aviso('Límite guardado');
  await sinHoja();
  igual((await guardado(p, 'finanzas')).presupuestos, { Mercado: 300000 });
  await p.getByRole('button', { name: /^Mercado / }).tap();
  await tocar('Quitar límite');
  await aviso('Límite quitado');
  igual((await guardado(p, 'finanzas')).presupuestos, {});
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await guardado(p, 'finanzas')).presupuestos, { Mercado: 300000 });
});

prueba('una meta: crearla, aportar, retirar y no dejar sacar de más', recien, async ({ p, tocar, teclear, escoger, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await seccion(p, 'Metas');
  await tocar('Nueva meta');
  await tocar('Crear meta');
  await p.getByText('Ponle un nombre.').waitFor();
  await p.getByLabel('Nombre').fill('Viaje a San Andrés');
  await p.getByLabel('Quiero llegar a').fill('1000000');
  igual(await p.getByLabel('Quiero llegar a').inputValue(), '1.000.000');
  await p.getByLabel('Ya tengo ahorrado (opcional)').fill('100000');
  await tocar('Crear meta');
  await aviso('Meta creada');
  await sinHoja();
  await tocar('Aportar a Viaje a San Andrés');
  await teclear('50000');
  await tocar('Anotar aporte');
  await aviso('Aporte anotado');
  await sinHoja();
  await tocar('Aportar a Viaje a San Andrés');
  await escoger('Retirar');
  await teclear('150001');
  await tocar('Anotar retiro');
  await p.getByText(/Solo hay \$\s150\.000 en esta meta/).waitFor();
  await tocar('Borrar la última cifra');
  await tocar('Anotar retiro');
  await aviso('Retiro anotado');
  igual((await guardado(p, 'finanzas')).metas[0].aportes.map((a) => a.monto), [100000, 50000, -15000]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await guardado(p, 'finanzas')).metas[0].aportes.length, 2);
});

prueba('una deuda: crearla, pagarla toda y eliminarla', recien, async ({ p, tocar, teclear, boton, aviso, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await seccion(p, 'Metas');
  await tocar('Nueva deuda');
  await p.getByLabel('¿A quién le debes?').fill('Banco');
  await p.getByLabel('Monto total').fill('200000');
  await tocar('Crear deuda');
  await sinHoja();
  await tocar('Anotar un pago de Banco');
  await teclear('200001');
  await tocar('Anotar pago');
  await p.getByText(/Solo faltan \$\s200\.000/).waitFor();
  await p.getByRole('button', { name: /^Todo: / }).tap();
  await tocar('Anotar pago');
  await aviso('Pago anotado');
  await sinHoja();
  await p.getByText('Pagada', { exact: true }).waitFor();
  igual(await boton('Anotar un pago de Banco').count(), 0);
  await p.getByRole('button', { name: /^Banco / }).tap();
  await tocar('Eliminar esta deuda');
  await aviso('Deuda eliminada');
  igual((await guardado(p, 'finanzas')).deudas, []);
});

prueba('«atrás» cierra la hoja, después la sección, después el módulo', lleno, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await seccion(p, 'Presupuestos');
  await p.locator('nav').getByRole('button', { name: 'Anotar' }).tap();
  await p.locator('.hoja').waitFor();
  await tocar('Otra categoría');
  igual(await p.locator('.hoja').count(), 2);
  await p.goBack();
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  await p.goBack();
  await sinHoja();
  igual(await texto(p.locator('h1')), 'Presupuestos');
  await p.goBack();
  await p.locator('h1', { hasText: 'Finanzas' }).waitFor();
  await p.goBack();
  await p.locator('h1', { hasText: ' de ' }).waitFor();
  // Entrar y salir con los botones de la app tampoco enreda el historial.
  await tocar('Abrir Finanzas');
  await tocar('Volver a Inicio');
  await tocar('Tienda');
  await p.goBack();
  await p.locator('.tarjeta-modulo').waitFor();
});

prueba('la gráfica dice las cifras del mes que se toca', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  const barra = p.locator('.tramo').nth(2);
  await barra.scrollIntoViewIfNeeded();
  const dice = await barra.getAttribute('aria-label');
  await barra.tap();
  const lectura = await texto(p.locator('.lectura'));
  cierto(lectura.startsWith(dice.split(':')[0]), `la lectura dice «${lectura}» y la barra «${dice}»`);
  await p.getByText('Ver los seis meses en una tabla').tap();
  igual(await p.locator('.tabla tbody tr').count(), 6);
});

prueba('quitar una categoría deja sus movimientos, y se puede deshacer', lleno, async ({ p, tocar, aviso }) => {
  const eran = await guardado(p, 'finanzas');
  await tocar('Abrir Finanzas');
  await tocar('Opciones de Finanzas');
  await tocar('Quitar Mercado');
  await aviso('Quitaste Mercado');
  const sin = await guardado(p, 'finanzas');
  cierto(!sin.categorias.gasto.includes('Mercado') && !('Mercado' in sin.presupuestos), 'no se quitó');
  igual(sin.movimientos.length, eran.movimientos.length);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  const otra = await guardado(p, 'finanzas');
  igual(otra.categorias, eran.categorias);
  igual(Object.entries(otra.presupuestos).sort(), Object.entries(eran.presupuestos).sort());
});

await correr();
