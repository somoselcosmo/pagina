/* Mercado en un celular simulado: armar la lista, comprar, terminar, y lo que hace con Finanzas y Alimentación. */
import { ejemploComida, ejemploCompleto, ejemploMercado } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, dice, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const mercado = (lista) => ejemploMercado(HOY, { lista });
const finanzas = ejemploCompleto(HOY);
// Que hoy mismo no se le acabe lo del mes: la prueba da igual en cualquier fecha.
finanzas.presupuestos = { ...finanzas.presupuestos, Mercado: 2_000_000 };
const comida = ejemploComida(HOY, ALIMENTOS);

const enLista = async (p) => (await guardado(p, 'mercado')).cosas.filter((c) => c.lista);
const suya = async (p, nombre) => (await guardado(p, 'mercado')).cosas.find((c) => c.nombre === nombre);
const campo = (p) => p.getByRole('textbox', { name: 'Qué falta' });
const renglon = (p, nombre) => p.locator('.renglon').filter({ has: p.getByRole('checkbox', { name: nombre }) });
const marcar = (p, nombre) => renglon(p, nombre).getByRole('checkbox').tap();
/** Una de las que se ponen con un toque: en la hoja abierta, o en la lista. */
const pastilla = async (p, nombre) => p.locator((await p.locator('.hoja').count()) ? '.hoja .opcion' : '.propone .opcion').filter({ hasText: nombre }).first();
const pasillos = async (p) => (await p.locator('.pasillo h2').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
const enBolsa = (p) => p.locator('.en-bolsa-texto');

/** Escribe y agrega, como con el teclado del celular. */
async function escribir(p, t) {
  await campo(p).fill(t);
  await campo(p).press('Enter');
  await p.waitForFunction(() => document.querySelector('.redactar textarea').value === '');
}

prueba('la primera vez: se agrega en la Tienda, y la lista se arma tocando lo de todas las casas', {}, async ({ p, tocar, aviso, boton }) => {
  await tocar('Abrir la Tienda');
  await tocar('Agregar Mercado');
  await aviso('Mercado ya está en Inicio');
  await tocar('Abrir Mercado');
  await p.getByRole('heading', { name: 'La lista está vacía' }).waitFor();
  igual(await p.locator('.propone .opcion').count(), 12);
  await (await pastilla(p, 'Arroz')).tap();
  await (await pastilla(p, 'Leche')).tap();
  await dice(enBolsa(p), /^En la lista 2 cosas/);
  // Lo que se toca se queda en su sitio, marcado: otro toque lo quita.
  igual(await (await pastilla(p, 'Arroz')).getAttribute('aria-pressed'), 'true');
  await (await pastilla(p, 'Arroz')).tap();
  await dice(enBolsa(p), /^En la lista 1 cosa/);
  igual((await enLista(p)).map((c) => [c.nombre, c.pasillo, c.lista]), [['Leche', 'lacteos', 'falta']]);
  cierto(await p.getByText('Toca cada cosa cuando la eches a la bolsa.').isVisible(), 'no explica cómo se usa');
  await boton('Volver a Inicio').tap();
  await dice(p.locator('.tarjeta-modulo.modulo-mercado'), /Falta 1 cosa Leche\./);
});

prueba('se escribe como se habla: se ve cómo va a quedar, y cada cosa va a su pasillo', { mercado: mercado('nada') }, async ({ p, tocar, boton, sinHoja }) => {
  await tocar('Abrir Mercado');
  await tocar('Agregar');
  igual(await boton('Agregar a la lista').isDisabled(), true);
  await campo(p).fill('2 libras de arroz, leche x4 y media docena de huevos');
  await p.getByText('Así van a quedar las 3:').waitFor();
  igual((await p.locator('.entendidas li').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()), ['Arroz Granos y despensa 2 libras', 'Leche Lácteos y huevos 4 bolsas', 'Huevos Lácteos y huevos ½ docena']);
  await tocar('Agregar a la lista');
  // La hoja sigue abierta para lo que falte, y lo que se puso se puede quitar ahí mismo.
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  igual(await campo(p).inputValue(), '');
  await escribir(p, 'pan a 3.500');
  await (await pastilla(p, 'Huevos')).tap();
  await p.locator('.hoja .opcion[aria-pressed=true]', { hasText: 'Huevos' }).first().waitFor({ state: 'detached' });
  await tocar('Cerrar');
  await sinHoja();
  igual(await pasillos(p), ['Lácteos y huevos 1', 'Granos y despensa 1', 'Panadería 1']);
  igual((await enLista(p)).map((c) => [c.nombre, c.cantidad, c.unidad, c.precio]), [['Arroz', 2, 'lb', 0], ['Leche', 4, 'bolsa', 0], ['Pan', 0, '', 3500]]);
  await dice(enBolsa(p), /^Más o menos \$ 3\.500 sin contar 2 cosas sin precio$/);
});

prueba('una lista pegada de un mensaje queda completa, y Enter con mayúscula baja de renglón', { mercado: mercado('nada') }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  await tocar('Agregar');
  await campo(p).tap();
  // Pegado de verdad, con sus renglones.
  await p.evaluate(() => {
    const pega = new DataTransfer();
    pega.setData('text/plain', 'Lista de mercado\n\nFrutas y verduras:\n- 3 libras de banano (que no estén maduros)\n- Tomate\n\nAseo y hogar:\n- Papel higiénico x2');
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: pega, bubbles: true, cancelable: true }));
    document.execCommand('insertText', false, pega.getData('text/plain'));
  });
  await p.getByText('Así van a quedar las 3:').waitFor();
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  igual((await enLista(p)).map((c) => [c.nombre, c.cantidad, c.nota, c.pasillo]), [['Banano', 3, 'que no estén maduros', 'verduras'], ['Tomate', 0, '', 'verduras'], ['Papel higiénico', 2, '', 'aseo']]);
  await campo(p).pressSequentially('ajo');
  await campo(p).press('Shift+Enter');
  await campo(p).pressSequentially('sal');
  igual(await campo(p).inputValue(), 'ajo\nsal');
  // Hay teclados que no avisan que fue Enter: solo mandan el renglón nuevo.
  await p.evaluate(() => document.execCommand('insertLineBreak'));
  await p.waitForFunction(() => document.querySelector('.redactar textarea').value === '');
  igual((await enLista(p)).length, 5);
});

prueba('mientras se escribe se proponen cosas parecidas, sin perder lo de antes', { mercado: mercado('vacia') }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  await tocar('Agregar');
  await campo(p).pressSequentially('2 panelas, to');
  const parecidas = p.getByRole('group', { name: 'Parecidas' });
  // Primero lo que ya se ha comprado.
  igual((await parecidas.locator('button').allInnerTexts())[0], 'Tomate');
  await parecidas.getByRole('button', { name: 'Tomate', exact: true }).tap();
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  igual((await enLista(p)).map((c) => [c.nombre, c.cantidad, c.precio]), [['Panela', 2, 3600], ['Tomate', 0, 2900]]);
});

prueba('lo que se echa a la bolsa espera un momento, se recoge, y se puede devolver', { mercado: mercado('casa') }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  await dice(enBolsa(p), /^Más o menos \$ 128\.000 sin contar 1 cosa sin precio$/);
  await dice(p.locator('.sitio-bolsa'), '12 faltan');
  await marcar(p, 'Tomate');
  await marcar(p, 'Leche');
  // Todavía en su sitio, por si fue sin querer.
  igual(await renglon(p, 'Tomate').getByRole('checkbox').getAttribute('aria-checked'), 'true');
  await dice(enBolsa(p), /^Llevas \$ 22\.600 de \$ 128\.000 que cuesta todo$/);
  await dice(p.locator('.tira p'), 'Llevas 2 cosas $ 22.600');
  await marcar(p, 'Leche');
  await dice(p.locator('.tira p'), 'Llevas 1 cosa $ 5.800');
  await p.getByText('En la bolsa: 1').waitFor();
  igual(await p.getByRole('checkbox', { name: 'Tomate' }).count(), 0, 'lo que ya se echó sigue estorbando arriba');
  await tocar(/^En la bolsa: 1/);
  await p.locator('.ya-en-bolsa').getByRole('checkbox', { name: 'Tomate' }).tap();
  await p.locator('.tira').waitFor({ state: 'detached' });
  igual((await enLista(p)).filter((c) => c.lista === 'lleva').length, 0);
  igual(await pasillos(p), ['Frutas y verduras 5', 'Carnes 1', 'Lácteos y huevos 2', 'Granos y despensa 2', 'Panadería 1', 'Aseo y hogar 1']);
});

prueba('cuánto, a cómo, la nota, el pasillo y el nombre de cada cosa se cambian, y la suma cambia', { mercado: mercado('casa') }, async ({ p, tocar, boton, sinHoja, aviso }) => {
  await tocar('Abrir Mercado');
  await tocar('Tomate: 2 libras');
  const hoja = p.locator('.hoja');
  const mide = hoja.getByLabel('En qué se mide');
  await tocar('Más');
  await dice(hoja.locator('.cuantas p'), /^2½ libras/);
  await dice(hoja.locator('.da'), '2½ libras: $ 7.250');
  // De libras a kilos, el precio se sabe.
  await mide.selectOption({ label: 'Kilo' });
  igual(await hoja.getByLabel('Cuánto cuesta cada kilo').inputValue(), '5.800');
  // Por gramos se paga todo junto.
  await mide.selectOption({ label: 'Gramo' });
  igual(await hoja.getByLabel('Cuánto cuestan los 500 gramos').inputValue(), '2.900');
  await mide.selectOption({ label: 'Libra' });
  // De libras a bolsas no se sabe: hay que escribirlo.
  await mide.selectOption({ label: 'Bolsa' });
  igual(await hoja.getByLabel('Cuánto cuesta cada bolsa').inputValue(), '');
  await hoja.getByLabel('Cuánto cuesta cada bolsa').fill('6000');
  await hoja.getByLabel('Nota').fill('Maduros');
  await hoja.getByLabel('Pasillo').selectOption({ label: 'Otras cosas' });
  // Con el nombre de otra que ya está en la lista, no.
  await hoja.getByLabel('Nombre').fill('papas');
  await tocar('Guardar');
  await hoja.getByText('papas ya está en la lista.').waitFor();
  await hoja.getByLabel('Nombre').fill('Tomate chonto');
  await tocar('Guardar');
  await sinHoja();
  const { id: _, ...quedo } = await suya(p, 'Tomate chonto');
  igual(quedo, { nombre: 'Tomate chonto', pasillo: 'otros', cantidad: 1, unidad: 'bolsa', precio: 6000, nota: 'Maduros', lista: 'falta' });
  await dice(enBolsa(p), /^Más o menos \$ 128\.200/);
  // Quitarla de la lista se puede deshacer.
  await boton(/^Tomate chonto: 1/).tap();
  await tocar('Quitar de la lista');
  await sinHoja();
  await aviso('Quitaste Tomate chonto de la lista');
  igual((await enLista(p)).length, 11);
  await tocar('Deshacer');
  await dice(enBolsa(p), /^Más o menos \$ 128\.200/);
  igual(await suya(p, 'Tomate chonto'), { id: 'me-0', ...quedo });
});

prueba('lo que costó las otras veces se ve al lado del precio', { mercado: mercado('casa') }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  await tocar('Leche: 4 bolsas');
  igual(await p.locator('.costaba > span').count(), 3);
  await dice(p.locator('.costaba > span').first(), /Supermercado: \$ 4\.200$/);
});

prueba('terminar guarda la compra y anota el gasto en Finanzas, y se deshace todo junto', { mercado: mercado('tienda'), datos: finanzas }, async ({ p, tocar, aviso, sinHoja }) => {
  const [m, f] = [await guardado(p, 'mercado'), await guardado(p, 'finanzas')];
  await tocar('Abrir Mercado');
  await tocar('Terminar');
  const hoja = p.locator('.hoja');
  // Sale lo que suman los precios, para corregirlo si costó otra cosa.
  igual(await hoja.getByLabel('Lo que pagaste').inputValue(), '37.400');
  await hoja.getByLabel('Lo que pagaste').fill('');
  await tocar('Guardar y anotar el gasto');
  await hoja.getByText('Escribe cuánto pagaste.').waitFor();
  await hoja.getByLabel('Lo que pagaste').fill('38200');
  await hoja.getByRole('group', { name: 'Con qué pagaste' }).getByRole('button', { name: 'Nequi' }).tap();
  await hoja.getByRole('button', { name: 'Plaza', exact: true }).tap();
  await hoja.getByText('Las 8 cosas que faltan se quedan en la lista.').waitFor();
  await tocar('Guardar y anotar el gasto');
  await aviso('Compra guardada. El gasto quedó en Finanzas');
  await sinHoja();
  const quedo = await guardado(p, 'mercado');
  const compra = quedo.compras.at(-1);
  igual([compra.fecha, compra.lugar, compra.total, compra.cosas.map((c) => c.nombre)], [HOY, 'Plaza', 38200, ['Tomate', 'Cebolla larga', 'Papa', 'Pechuga de pollo']]);
  igual((await enLista(p)).map((c) => c.lista), Array(8).fill('falta'));
  const gastos = (await guardado(p, 'finanzas')).movimientos.filter((x) => x.id === compra.gasto);
  igual(gastos, [{ id: compra.gasto, tipo: 'gasto', monto: 38200, categoria: 'Mercado', fecha: HOY, nota: 'Plaza', cuenta: 'cu-1' }]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual([await guardado(p, 'mercado'), await guardado(p, 'finanzas')], [m, f]);
});

prueba('sin anotarlo en Finanzas, la compra queda solo en Mercado', { mercado: mercado('todo'), datos: finanzas }, async ({ p, tocar, aviso }) => {
  const f = await guardado(p, 'finanzas');
  await tocar('Abrir Mercado');
  await p.getByRole('heading', { name: '¡Ya está todo!' }).waitFor();
  await tocar('Terminar');
  await p.getByRole('switch', { name: /Anotarlo en Finanzas/ }).locator('xpath=..').tap();
  await p.getByText('La compra queda solo aquí.').waitFor();
  await tocar('Otro');
  await p.getByLabel('Nombre del lugar').fill('  La esquina ');
  await tocar('Guardar la compra');
  await aviso('Compra guardada');
  igual((await guardado(p, 'mercado')).compras.at(-1).lugar, 'La esquina');
  igual(await guardado(p, 'finanzas'), f);
  // La bolsa llena se fue: queda una vacía, y arriba lo que se debe estar acabando.
  await p.getByRole('heading', { name: 'La lista está vacía' }).waitFor();
});

prueba('sin Finanzas no se habla de ella', { mercado: mercado('tienda') }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  igual(await p.locator('.presupuesto').count(), 0);
  await tocar('Terminar');
  await p.getByRole('button', { name: 'Guardar la compra' }).waitFor();
  igual(await p.locator('.en-finanzas').count(), 0);
});

prueba('dice cuánto queda para mercado y si se va a pasar, y lo tapa si en Finanzas las cifras están tapadas', { mercado: mercado('casa'), datos: { ...finanzas, movimientos: [], presupuestos: { Mercado: 200_000 } } }, async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  const queda = p.locator('.presupuesto');
  await dice(queda, 'Para mercado quedan $ 200.000 este mes. Después de esto, $ 72.000');
  await tocar('Café: 1');
  await p.locator('.hoja').getByLabel(/^Cuánto cuesta/).fill('100000');
  await tocar('Guardar');
  await dice(queda, 'Te pasarías por $ 10.100 de lo que hay para mercado este mes');
  await p.evaluate(() => localStorage.setItem('finanzas.oculta', 'si'));
  await p.reload();
  await tocar('Abrir Mercado');
  const tapado = await texto(queda);
  cierto(/^Te pasarías por/.test(tapado) && !/\d/.test(tapado), `se ve la plata: ${tapado}`);
});

prueba('las compras se ven por meses, y una se puede repetir, borrar y recuperar', { mercado: mercado('vacia'), datos: finanzas }, async ({ p, tocar, aviso, sinHoja }) => {
  const eran = await guardado(p, 'mercado');
  await tocar('Abrir Mercado');
  await tocar('Compras');
  igual(await p.locator('.dia .fila').count(), 9);
  await p.locator('.dia .fila').nth(2).tap();
  await dice(p.locator('.hoja .total-compra'), /^\$ [\d.]+$/);
  await tocar('Eliminar esta compra');
  await aviso('Compra eliminada');
  await sinHoja();
  igual((await guardado(p, 'mercado')).compras.length, 8);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'mercado'), eran);
  await p.locator('.dia .fila').first().tap();
  await tocar('Poner todo en la lista');
  await aviso('Quedó todo en la lista');
  await p.getByRole('heading', { name: 'Mercado' }).waitFor();
  const ultima = eran.compras.at(-1);
  igual((await enLista(p)).map((c) => c.nombre).toSorted(), ultima.cosas.map((c) => c.nombre).toSorted());
});

prueba('si se borra una compra que anotó el gasto, dice que en Finanzas sigue', { mercado: mercado('tienda'), datos: finanzas }, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Mercado');
  await tocar('Terminar');
  await tocar('Guardar y anotar el gasto');
  await sinHoja();
  await tocar('Compras');
  await p.locator('.dia .fila').first().tap();
  await p.locator('.hoja').getByText('Anotado en Finanzas').waitFor();
  await tocar('Eliminar esta compra');
  await aviso('El gasto sigue en Finanzas');
  igual((await guardado(p, 'finanzas')).movimientos.length, finanzas.movimientos.length + 1);
});

prueba('la lista se comparte por pasillos, y si el celular no sabe compartir, se copia', {
  mercado: mercado('casa'),
  antesDeAbrir: (_, contexto) =>
    contexto.addInitScript(() => {
      navigator.share = async ({ text }) => {
        if (window.falla) throw new DOMException('', window.falla);
        window.mandado = text;
      };
      navigator.clipboard.writeText = async (t) => { window.copiado = t; };
    }),
}, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Mercado');
  // Cerrar el menú sin mandarla no es una falla.
  await p.evaluate(() => { window.falla = 'AbortError'; });
  await tocar('Compartir la lista');
  await p.waitForTimeout(200);
  igual(await p.locator('.aviso').count(), 0);
  await p.evaluate(() => { window.falla = 'NotAllowedError'; });
  await tocar('Compartir la lista');
  await aviso('No se pudo compartir la lista');
  await p.evaluate(() => { window.falla = ''; });
  await tocar('Compartir la lista');
  const mandado = await p.evaluate(() => window.mandado);
  igual(mandado.split('\n').slice(0, 9), ['Lista de mercado', '', 'Frutas y verduras:', '- Tomate, 2 libras', '- Cebolla larga, 1 atado', '- Papa, 5 libras', '- Banano, 3 libras (Que no estén maduros)', '- Cilantro', '']);
  await p.evaluate(() => { navigator.share = undefined; });
  await tocar('Compartir la lista');
  await aviso('Lista copiada');
  igual(await p.evaluate(() => window.copiado), mandado);
});

prueba('propone lo que se debe estar acabando, y lo que más se come según Alimentación', { mercado: mercado('vacia'), comida }, async ({ p, tocar, boton }) => {
  await dice(p.locator('.tarjeta-modulo.modulo-mercado'), /La lista está vacía\. Se debe estar acabando: \S.*, \S.* y \S.*\./);
  await tocar('Abrir Mercado');
  await p.getByRole('heading', { name: 'Se debe estar acabando' }).waitFor();
  await dice(p.locator('.propone .opcion').first(), /hace \d+ días/);
  await tocar('Agregar');
  const come = p.locator('.hoja h3', { hasText: 'Lo que más comes' }).locator('xpath=..').locator('.opcion');
  cierto((await come.count()) >= 3, 'no propone nada de lo que se come');
  const cual = await texto(come.first());
  await come.first().tap();
  cierto((await enLista(p)).some((c) => c.nombre === cual), `«${cual}» no quedó en la lista`);
  // Por pasillo está todo lo demás.
  await p.getByRole('group', { name: 'Pasillos' }).getByRole('button', { name: 'Aseo' }).tap();
  await (await pastilla(p, 'Suavizante')).tap();
  await boton('Cerrar').tap();
  cierto(await renglon(p, 'Suavizante').isVisible(), 'el suavizante no quedó en la lista');
});

prueba('desde Inicio, «Agregar» y el atajo del ícono abren la hoja, y «atrás» sale de a una pantalla', { mercado: mercado('casa'), datos: finanzas }, async ({ p, tocar, atras, sinHoja }) => {
  await dice(p.locator('.tarjeta-modulo.modulo-mercado'), /Faltan 12 cosas/);
  await p.locator('.tarjeta-modulo.modulo-mercado').getByRole('button', { name: 'Agregar', exact: true }).tap();
  await campo(p).waitFor();
  await atras();
  await sinHoja();
  await tocar('Compras');
  await p.locator('.dia .fila').first().tap();
  await atras();
  await sinHoja();
  igual(await texto(p.locator('.cabeza h1')), 'Compras');
  await atras();
  igual(await texto(p.locator('.cabeza h1')), 'Mercado');
  await atras();
  await p.locator('#t-mercado').waitFor();
});

prueba('el atajo «Agregar al mercado» abre la hoja', { mercado: mercado('casa'), ruta: '/?abrir=mercado' }, async ({ p }) => {
  await campo(p).waitFor();
  igual(new URL(p.url()).search, '');
});

prueba('la lista y la compra se ven igual en Inicio, sin volver a entrar', { mercado: mercado('tienda'), datos: finanzas }, async ({ p, tocar }) => {
  const tarjeta = p.locator('.tarjeta-modulo.modulo-mercado');
  await dice(tarjeta, /Faltan 8 cosas Banano, Cilantro, Leche y 5 más\. Más o menos \$ 128\.000\./);
  await tocar('Abrir Mercado');
  for (const n of ['Banano', 'Cilantro', 'Leche', 'Huevos', 'Arroz', 'Café', 'Arepas', 'Papel higiénico']) await marcar(p, n);
  await p.getByRole('heading', { name: '¡Ya está todo!' }).waitFor();
  await tocar('Volver a Inicio');
  await dice(tarjeta, /Ya está todo en la bolsa: 12 cosas\./);
});

prueba('borrar los datos de Mercado dice qué se borra, y se puede deshacer', { mercado: mercado('casa'), datos: finanzas }, async ({ p, tocar, aviso }) => {
  const [m, f] = [await guardado(p, 'mercado'), await guardado(p, 'finanzas')];
  await tocar('Tienda');
  await tocar('Ver qué trae Mercado');
  await tocar('Borrar sus datos');
  await p.getByText('Se borra de este celular: 12 cosas en la lista, 9 compras y 22 precios.').waitFor();
  await p.locator('.hoja').last().getByRole('button', { name: 'Borrar los datos' }).tap();
  await aviso('Datos de Mercado borrados');
  igual([await guardado(p, 'mercado'), await guardado(p, 'finanzas')], [undefined, f]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'mercado'), m);
});

await correr();
