/* Agregar y quitar módulos, guardar una copia, traer datos y devolverse. */
import { readFile } from 'node:fs/promises';
import { comoAvocado, ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, dice, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

/** Como lo guarda Mis Finanzas, y como lo guardaba esta app hasta la versión 0.6.0. */
const datos = ejemplo(HOY);
const comida = ejemploComida(HOY, ALIMENTOS);
const mercado = ejemploMercado(HOY);
const habitos = ejemploHabitos(HOY);
const animo = ejemploAnimo(HOY);
const casa = ejemploCasa(HOY);
const almanaque = ejemploAlmanaque(HOY);
const estanteria = ejemploEstanteria(HOY);
const salud = ejemploSalud(HOY);
/** Los mismos movimientos, con todo lo que Finanzas sabe guardar. */
const lleno = { datos: ejemploCompleto(HOY, 2_600_000) };

async function escogerArchivo(p, tocar, nombreBoton, contenido, nombre = `mis-finanzas-${HOY}.json`) {
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), tocar(nombreBoton)]);
  await selector.setFiles({ name: nombre, mimeType: 'application/json', buffer: Buffer.from(contenido) });
}

prueba('la primera vez: Inicio invita a la Tienda, se agrega Finanzas y queda en Inicio', {}, async ({ p, tocar, aviso, boton }) => {
  await p.getByText('Aquí van tus módulos').waitFor();
  await tocar('Abrir la Tienda');
  igual(await p.locator('.personaje.puesto').count(), 0);
  igual(await boton(/^Agregar /).allInnerTexts(), Array(9).fill('Agregar'));
  await tocar('Agregar Finanzas');
  await aviso('Finanzas ya está en Inicio');
  igual(await p.locator('.modulo-finanzas .personaje.puesto').count(), 1);
  await p.reload();
  await p.locator('#t-finanzas').waitFor();
  igual((await guardado(p, 'ajustes')).modulos, ['finanzas']);
  // Lo que falta por agregar se ve, y lleva a la Tienda.
  await tocar('Agregar otro módulo');
  igual(await p.locator('.modulo-alimentacion .personaje.puesto').count(), 0);
  await tocar('Agregar Alimentación');
  await aviso('Alimentación ya está en Inicio');
  await tocar('Inicio');
  await p.locator('#t-alimentacion').waitFor();
  igual((await guardado(p, 'ajustes')).modulos, ['finanzas', 'alimentacion']);
});

prueba('la campana dice qué trajo cada versión: tiene un punto si hay algo sin ver, y se quita al abrirla', lleno, async ({ p, tocar, boton, atras, sinHoja }) => {
  // Quien empieza de cero no tiene nada nuevo que ver.
  await boton('Novedades').waitFor();
  const conPunto = () => p.locator('.campana.con-nuevas').count();
  igual(await conPunto(), 0);
  const vista = await p.evaluate(() => localStorage.getItem('novedades-vistas'));
  cierto(/^\d+\.\d+\.\d+$/.test(vista), `quedó «${vista}»`);

  // Se quedó en una versión vieja, y se actualizó.
  const volverConVista = async (v) => {
    await p.evaluate((v) => (v ? localStorage.setItem('novedades-vistas', v) : localStorage.removeItem('novedades-vistas')), v);
    await p.reload();
    await p.locator('.campana').waitFor();
  };
  await volverConVista('0.15.0');
  igual(await conPunto(), 1);
  await tocar('Novedades: hay algo que no has visto');
  const version = (t) => hoja.locator('details').filter({ has: p.getByText(t, { exact: true }) });
  const hoja = p.getByRole('dialog', { name: 'Novedades' });
  const abiertas = () => hoja.locator('details[open] b').evaluateAll((l) => l.map((b) => b.firstChild.textContent));
  const primeras = await abiertas();
  igual(primeras.slice(-2), ['La Cocina', 'La estantería']);
  igual(await hoja.locator('.nuevo').count(), primeras.length);
  // Una vieja se abre con un toque, y se recoge con otro.
  const deMercado = version('Mercado').getByText('Un módulo nuevo: lo que falta en la casa y cuánto vas a gastar.');
  igual(await deMercado.isVisible(), false);
  await version('Mercado').locator('summary').tap();
  await deMercado.waitFor();
  await version('Mercado').locator('summary').tap();
  await deMercado.waitFor({ state: 'hidden' });
  await atras();
  await sinHoja();
  await p.getByRole('heading', { level: 1 }).waitFor(); // «atrás» cerró la hoja, y sigue en Inicio
  igual([await conPunto(), await p.evaluate(() => localStorage.getItem('novedades-vistas'))], [0, vista]);

  // Ya vistas, no vuelve a decir «Nuevo»: queda abierta solo la última.
  await p.reload();
  await tocar('Novedades');
  igual([await hoja.locator('.nuevo').count(), (await abiertas()).length], [0, 1]);
  await tocar('Cerrar');
  await sinHoja();

  // Ya usaba la app cuando llegó la campana: solo se le cuenta lo último.
  await volverConVista(null);
  await tocar('Novedades: hay algo que no has visto');
  igual(await hoja.locator('.nuevo').count(), 1);
});

prueba('la tarjeta de un módulo se abre tocándola en cualquier parte, y «Anotar» va directo a anotar', { ...lleno, comida, mercado, habitos, animo, casa, almanaque, estanteria, salud }, async ({ p, tocar, sinHoja }) => {
  /** Toca en la mitad de algo de la tarjeta, ya quieta. */
  const tocarEn = async (m, que) => {
    const sitio = p.locator(`.tarjeta-modulo.modulo-${m} ${que}`);
    await sitio.scrollIntoViewIfNeeded();
    // El corazón de Salud y las gotas de la casita se mueven en su puesto, sin correr nada.
    await p.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running' && !['sa-late', 'q-suda'].includes(a.animationName)));
    const c = await sitio.boundingBox();
    await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2);
  };
  for (const que of ['h2', '.cifra', '.tarjeta-dibujo', '> p']) {
    await tocarEn('finanzas', que);
    await p.locator('.franja').waitFor();
    await p.goBack();
    await p.locator('#t-finanzas').waitFor();
    await tocarEn('alimentacion', que);
    await p.locator('#root .resumen').waitFor();
    await p.goBack();
    await p.locator('#t-alimentacion').waitFor();
    await tocarEn('mercado', que);
    await p.locator('.en-bolsa').waitFor();
    await p.goBack();
    await p.locator('#t-mercado').waitFor();
    await tocarEn('habitos', que === '> p' ? '.h-faltan' : que);
    await p.locator('.h-frente').waitFor();
    await p.goBack();
    await p.locator('#t-habitos').waitFor();
    // En la ventana solo el cordón hace otra cosa: el vidrio también abre.
    await tocarEn('animo', que === '.cifra' ? '.a-en-inicio' : que === '> p' ? '.a-vidrio' : que);
    await p.locator('.a-cielo').waitFor();
    await p.goBack();
    await p.locator('#t-animo').waitFor();
    await tocarEn('casa', que === '.cifra' ? '.v-en-inicio' : que === '> p' ? '.suave' : que);
    await p.locator('.v-escena').waitFor();
    await p.goBack();
    await p.locator('#t-casa').waitFor();
    await tocarEn('almanaque', que === '.cifra' ? '.al-en-inicio' : que === '> p' ? '.suave' : que);
    await p.locator('.al-taco').waitFor();
    await p.goBack();
    await p.locator('#t-almanaque').waitFor();
    await tocarEn('estanteria', que === '.cifra' ? '.e-en-inicio' : que === '> p' ? '.suave >> nth=0' : que);
    await p.locator('.e-mueble').waitFor();
    await p.goBack();
    await p.locator('#t-estanteria').waitFor();
    await tocarEn('salud', que === '.cifra' ? '.sa-en-inicio' : que);
    await p.locator('.sa-carrera').waitFor();
    await p.goBack();
    await p.locator('#t-salud').waitFor();
  }
  await p.locator('.modulo-finanzas').getByRole('button', { name: 'Anotar' }).tap();
  await p.locator('.hoja').getByRole('button', { name: 'Anotar gasto' }).waitFor();
  await p.goBack();
  await sinHoja();
  await tocar('Volver a Inicio');
  await p.locator('.modulo-alimentacion').getByRole('button', { name: 'Anotar' }).tap();
  await p.getByRole('searchbox', { name: 'Buscar alimento' }).waitFor();
});

prueba('al salir de un módulo, Inicio sigue donde estaba; y si se pasa por la Tienda, empieza arriba', { ...lleno, comida, mercado, habitos, animo, casa, almanaque, estanteria, salud }, async ({ p, tocar, atras }) => {
  const bajado = () => p.locator('.contenido').evaluate((e) => Math.round(e.scrollTop));
  // El primero es de los que van aparte, en su propia página.
  for (const cual of ['alimentacion', 'casa', 'estanteria', 'salud']) {
    const tarjeta = p.locator(`.tarjeta-modulo.modulo-${cual}`);
    await tarjeta.evaluate((e) => e.scrollIntoView({ block: 'start' }));
    const iba = await bajado();
    cierto(iba > 100, `${cual} estaba muy arriba para probarlo`);
    await tarjeta.getByRole('button', { name: /^Abrir/ }).tap();
    await tarjeta.waitFor({ state: 'detached' });
    await atras();
    await tarjeta.waitFor();
    igual(await bajado(), iba, `al volver de ${cual}`);
  }
  await tocar('Tienda');
  await tocar('Inicio');
  igual(await bajado(), 0);
});

prueba('quitar un módulo no borra sus datos', lleno, async ({ p, tocar, aviso }) => {
  await tocar('Tienda');
  await tocar('Ver qué trae Finanzas');
  await tocar('Quitar de Inicio');
  await aviso('Sus datos siguen guardados');
  igual((await guardado(p, 'ajustes')).modulos, []);
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length);
  await tocar('Agregar Finanzas');
  await tocar('Abrir Finanzas');
  cierto((await texto(p.locator('.franja .cifra'))) !== '$ 0', 'los datos no volvieron');
});

prueba('borrar los datos pregunta, borra de verdad y se puede deshacer en el momento', lleno, async ({ p, tocar, aviso }) => {
  const eran = await guardado(p, 'finanzas');
  await tocar('Abrir Finanzas');
  await tocar('Opciones de Finanzas');
  await tocar('Borrar los datos de Finanzas');
  await p.getByText(`Se borra de este celular: ${datos.movimientos.length} movimientos, 4 límites, 4 pagos fijos, 2 metas, 2 deudas y 3 cuentas.`).waitFor();
  await tocar('Cancelar');
  igual(await guardado(p, 'finanzas'), eran);
  await tocar('Borrar los datos de Finanzas');
  await tocar('Borrar los datos');
  await aviso('Datos de Finanzas borrados');
  igual(await guardado(p, 'finanzas'), undefined);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'finanzas'), eran);
});

prueba('la copia baja al celular y al traerla en uno nuevo queda todo igual', { ...lleno, comida, mercado, habitos, animo, casa, almanaque, estanteria, salud }, async ({ p, contexto, navegador, url, tocar, aviso }) => {
  const todo = async (q) => [await guardado(q, 'finanzas'), await guardado(q, 'alimentacion'), await guardado(q, 'mercado'), await guardado(q, 'habitos'), await guardado(q, 'animo'), await guardado(q, 'casa'), await guardado(q, 'almanaque'), await guardado(q, 'estanteria'), await guardado(q, 'salud')];
  const eran = await todo(p);
  await tocar('Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  igual(bajada.suggestedFilename(), `copia-modulos-${HOY}.json`);
  await aviso('Copia guardada');
  cierto((await texto(p.locator('main'))).includes('Última copia: '), 'no quedó anotada la fecha de la copia');
  const archivo = await readFile(await bajada.path(), 'utf8');
  const otro = await navegador.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: 'America/Bogota', serviceWorkers: 'block' });
  const q = await otro.newPage();
  q.setDefaultTimeout(5000);
  await q.goto(url);
  const tocarQ = (n) => q.getByRole('button', { name: n, exact: true }).tap();
  await tocarQ('Ajustes');
  await tocarQ('Escoger un archivo');
  await escogerArchivo(q, tocarQ, 'Escoger el archivo', archivo, 'copia.json');
  await q.getByText('Esto trae la copia').waitFor();
  await tocarQ('Traer estos datos');
  await q.getByText('Tus datos ya están aquí').waitFor();
  igual(await todo(q), eran);
  igual((await guardado(q, 'ajustes')).modulos, ['finanzas', 'alimentacion', 'mercado', 'habitos', 'animo', 'casa', 'almanaque', 'estanteria', 'salud']);
  // El permiso va en la copia: el diario abre de una vez.
  await tocarQ('Ir a Inicio');
  await tocarQ('Abrir Alimentación');
  await q.locator('.resumen').waitFor();
  await otro.close();
  void contexto;
});

const haceDias = (n) => new Date(new Date(`${HOY}T12:00:00`).getTime() - n * 86400000).toISOString();
prueba('a la semana Inicio recuerda la copia, y se manda fuera del celular con un toque', {
  ...lleno,
  ajustes: { version: 1, nombre: '', modulos: ['finanzas'], desde: haceDias(60), ultimaCopia: haceDias(8) },
  // El navegador de las pruebas no sabe compartir: se le enseña, como lo hace un celular.
  antesDeAbrir: (_, contexto) =>
    contexto.addInitScript(() => {
      navigator.canShare = () => true;
      navigator.share = async ({ files }) => {
        if (window.arrepentirse) throw new DOMException('', 'AbortError');
        window.mandado = { nombre: files[0].name, texto: await files[0].text() };
      };
    }),
}, async ({ p, tocar, aviso }) => {
  const recado = p.getByRole('region', { name: 'Copia de seguridad' });
  await recado.getByText('Hace 8 días que no guardas una copia').waitFor();
  // Si se arrepiente, no queda como hecha.
  await p.evaluate(() => (window.arrepentirse = true));
  await tocar('Mandarla a Drive');
  await p.waitForTimeout(300);
  cierto(await recado.isVisible(), 'se dio por hecha una copia que no salió');
  await tocar('Ahora no');
  await recado.waitFor({ state: 'detached' });
  await p.reload();
  await p.locator('#t-finanzas').waitFor();
  igual(await recado.count(), 0, 'volvió a salir el mismo día');
  await p.evaluate(() => localStorage.removeItem('copia-luego'));
  await p.reload();
  await tocar('Mandarla a Drive');
  await aviso('Copia enviada');
  await recado.waitFor({ state: 'detached' });
  const { nombre, texto: contenido } = await p.evaluate(() => window.mandado);
  igual(nombre, `copia-modulos-${HOY}.txt`);
  igual(JSON.parse(contenido).datos.finanzas.movimientos.length, datos.movimientos.length);
});

prueba('en un celular nuevo, Inicio lleva directo a traer la copia', {}, async ({ p, tocar }) => {
  await tocar('Ya la usaba: traer mi copia');
  await p.getByRole('heading', { name: 'Traer datos' }).waitFor();
  cierto(await p.getByRole('radio', { name: 'Esta app' }).isChecked(), 'no quedó escogida la copia de esta app');
});

prueba('una copia hecha con la versión anterior de la app se trae completa', {}, async ({ p, tocar }) => {
  const archivo = { formato: 'copia-de-modulos', version: 2, creada: `${HOY}T12:00:00.000Z`, nombre: 'Lucía', modulos: ['finanzas'], datos: { finanzas: datos, alimentacion: null } };
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(archivo), 'copia.json');
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  igual(await guardado(p, 'finanzas'), { ...datos, version: 2, cuentas: [], traslados: [], fijos: [], tope: 0, apariencia: { gasto: {}, ingreso: {} } });
});

prueba('traer otra vez el mismo archivo no duplica nada', lleno, async ({ p, tocar }) => {
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(datos));
  await p.getByText('Ya tienes todo lo de este archivo').waitFor();
  igual(await p.getByRole('button', { name: 'Traer estos datos' }).count(), 0);
  await tocar('Ver mis finanzas');
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length);
});

prueba('con datos en los dos lados se escoge, y se puede devolver', lleno, async ({ p, tocar, aviso }) => {
  const eran = await guardado(p, 'finanzas');
  const nuevos = { ...datos, movimientos: [...datos.movimientos.slice(0, 5), { id: 'nuevo', tipo: 'gasto', monto: 1000, categoria: 'Ropa', fecha: HOY, nota: '' }] };
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(nuevos));
  await p.getByText('El archivo agrega 1 movimiento.').waitFor();
  await tocar('Agregar lo que falta');
  await p.getByText('Tus datos ya están aquí').waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length + 1);
  await tocar('Devolver lo que traje');
  await aviso('todo quedó como antes');
  igual(await guardado(p, 'finanzas'), eran);
  // Ahora, dejar solo lo del archivo, y devolverse desde Ajustes.
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(nuevos));
  await p.getByText('Dejar solo lo del archivo').first().tap();
  await p.locator('footer').getByRole('button', { name: 'Dejar solo lo del archivo' }).tap();
  await p.getByText('Tus datos ya están aquí').waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, 6);
  await tocar('Volver');
  await tocar('Volver a como estaba antes');
  await tocar('Volver a como estaba');
  await aviso('todo quedó como antes');
  igual(await guardado(p, 'finanzas'), eran);
});

prueba('un archivo que no sirve se explica y no cambia nada', lleno, async ({ p, tocar }) => {
  const eran = await guardado(p, 'finanzas');
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  for (const [contenido, error] of [['', /vacío/], ['{"movimientos": [', /quedó incompleto/], ['{"app":"avocado","version":1}', /no tiene nada anotado/], ['{"app":"avocado","version":9}', /Actualiza la app/], ['%PDF-1.7', /no es una copia/]]) {
    await escogerArchivo(p, tocar, 'Escoger el archivo', contenido);
    await p.locator('.error', { hasText: error }).waitFor();
  }
  igual(await guardado(p, 'finanzas'), eran);
});

prueba('un archivo con partes dañadas dice cuántas se quedan por fuera', {}, async ({ p, tocar }) => {
  const conDanos = { ...datos, movimientos: [...datos.movimientos, { id: 'x', tipo: 'gasto', monto: 'mil', categoria: 'Mercado', fecha: HOY }, { id: 'y', tipo: 'gasto', monto: 5, categoria: 'Mercado', fecha: 'ayer' }] };
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(conDanos));
  await p.getByText(/no se puede traer: 2 movimientos/).waitFor();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.length, datos.movimientos.length);
});

prueba('traer Avocado: pide permiso, trae todo y lleva al diario, que saluda por el nombre', {}, async ({ p, tocar }) => {
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await p.getByRole('radio', { name: 'Avocado' }).locator('xpath=following-sibling::span').tap();
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(comoAvocado(comida, `${HOY}T12:00:00.000Z`)), 'avocado-copia.json');
  await p.getByText('Esto trae tu copia de Avocado').waitFor();
  const filas = Object.fromEntries((await p.locator('.comparar div').allInnerTexts()).map((t) => t.split('\n')));
  igual(
    [filas.Nombre, filas['Alimentos anotados'], filas.Pesos, filas.Suplementos],
    ['Persona Inventada', String(comida.registros.length), String(Object.keys(comida.pesos).length), '2'],
  );
  // Sin aceptar no se guarda nada, y se dice por qué.
  await tocar('Traer estos datos');
  await p.getByText('Sin marcar esta casilla no se puede guardar.').waitFor();
  igual(await guardado(p, 'alimentacion'), undefined);
  await p.locator('.casilla').first().tap();
  await p.locator('.casilla').last().tap();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const quedo = await guardado(p, 'alimentacion');
  igual(quedo.registros, comida.registros);
  igual([quedo.pesos, quedo.cuerpo, quedo.agua, quedo.tomas], [comida.pesos, comida.cuerpo, comida.agua, comida.tomas]);
  cierto(quedo.permiso && quedo.permisoPeso, 'no quedó anotado el permiso');
  await tocar('Ver mi diario');
  await p.locator('.resumen').waitFor();
  cierto(/^Buen(os días|as tardes|as noches), Persona Inventada$/.test(await texto(p.locator('#root h1'))), 'no saluda por el nombre');
});

prueba('traer Avocado sin dar el permiso del peso deja por fuera el cuerpo y conserva la meta', {}, async ({ p, tocar }) => {
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(comoAvocado(comida, `${HOY}T12:00:00.000Z`)), 'avocado-copia.json');
  const meta = (await texto(p.locator('.comparar div', { hasText: 'Meta de calorías' }))).match(/[\d.]+/)[0];
  await p.locator('.casilla').first().tap();
  await tocar('Traer estos datos');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const quedo = await guardado(p, 'alimentacion');
  igual([quedo.cuerpo, quedo.pesos, quedo.permisoPeso, quedo.metaKcal], [null, {}, '', Number(meta.replace('.', ''))]);
  igual(quedo.registros.length, comida.registros.length);
  // «Atrás» del celular, desde Ajustes, y la foto de antes sigue ahí para devolverse.
  await tocar('Devolver lo que traje');
  igual(await guardado(p, 'alimentacion'), undefined);
});

prueba('dejar solo lo de una copia de Avocado no se lleva la Cocina, y lo dice', { comida }, async ({ p, tocar }) => {
  const antes = await guardado(p, 'alimentacion');
  await tocar('Ajustes');
  await tocar('Escoger un archivo');
  await escogerArchivo(p, tocar, 'Escoger el archivo', JSON.stringify(comoAvocado({ ...comida, registros: comida.registros.slice(0, 2).map((r) => ({ ...r, id: `otro-${r.id}` })) }, `${HOY}T12:00:00.000Z`)), 'avocado-copia.json');
  await p.getByText('Lo de la Cocina se queda: el archivo no la trae.').waitFor();
  await p.getByRole('radio', { name: /^Dejar solo lo del archivo/ }).locator('xpath=following-sibling::span').first().tap();
  for (const c of await p.locator('.casilla').all()) await c.tap();
  await tocar('Dejar solo lo del archivo');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const quedo = await guardado(p, 'alimentacion');
  igual([quedo.registros.length, quedo.cocina], [2, antes.cocina]);
});

prueba('reiniciar pregunta, borra todo lo de esta app y nada de las otras, y queda como la primera vez', { ...lleno, comida, mercado, tema: 'light' }, async ({ p, tocar, escoger }) => {
  await tocar('Ajustes');
  await escoger('Oscuro');
  await p.evaluate(() => {
    for (const k of ['finanzas.oculta', 'alimentacion.cocina', 'avocado.registros', 'mis-finanzas']) localStorage.setItem(k, 'si');
  });
  await tocar('Reiniciar la aplicación');
  await p.getByText('Se borra todo lo que anotaste en Finanzas, Alimentación y Mercado.').waitFor();
  await tocar('Cancelar');
  cierto(await guardado(p, 'finanzas'), 'cancelar no borra');
  await tocar('Reiniciar la aplicación');
  await Promise.all([p.waitForEvent('load'), tocar('Borrar todo y reiniciar')]);
  await p.getByRole('button', { name: 'Abrir la Tienda' }).waitFor();
  for (const c of ['ajustes', 'finanzas', 'alimentacion', 'mercado', 'antes', 'aviso']) igual(await guardado(p, c), undefined, c);
  // La campana, como en una instalación nueva, deja dicho que no hay nada por ver.
  igual(await p.evaluate(() => Object.keys(localStorage).sort()), ['avocado.registros', 'mis-finanzas', 'novedades-vistas']);
  igual(await p.evaluate(() => document.documentElement.dataset.tema), 'claro');
});

prueba('borrar los datos de un módulo no toca los del otro', { datos, comida }, async ({ p, tocar, aviso }) => {
  const [f, a] = [await guardado(p, 'finanzas'), await guardado(p, 'alimentacion')];
  await tocar('Tienda');
  await tocar('Ver qué trae Alimentación');
  await tocar('Borrar sus datos');
  await p.locator('.hoja').last().getByRole('button', { name: 'Borrar los datos' }).tap();
  await aviso('Datos de Alimentación borrados');
  igual([await guardado(p, 'finanzas'), await guardado(p, 'alimentacion')], [f, undefined]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual(await guardado(p, 'alimentacion'), a);
});

prueba('el atajo «Anotar un gasto» del ícono abre la hoja', { ...lleno, ruta: '/?abrir=anotar' }, async ({ p }) => {
  await p.locator('.hoja').waitFor();
  igual(new URL(p.url()).search, '');
});

prueba('el atajo «Anotar una comida» abre el buscador, y «atrás» vuelve al diario y después a Inicio', { comida, ruta: '/?abrir=comida' }, async ({ p }) => {
  await p.getByRole('searchbox', { name: 'Buscar alimento' }).waitFor();
  igual(new URL(p.url()).search, '');
  await p.goBack();
  await p.getByRole('searchbox').waitFor({ state: 'detached' });
  await p.locator('.resumen').waitFor();
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
});

for (const atajo of ['anotar', 'comida']) {
  prueba(`el atajo «${atajo}» no abre nada si el módulo no se ha agregado`, { ruta: `/?abrir=${atajo}` }, async ({ p }) => {
    await p.getByText('Aquí van tus módulos').waitFor();
    igual(await p.locator('.hoja, #root').count(), 0);
  });
}

prueba('la apariencia escogida se queda al volver a abrir', { tema: 'light' }, async ({ p, tocar, escoger }) => {
  await tocar('Ajustes');
  await escoger('Oscuro');
  igual(await p.evaluate(() => document.documentElement.dataset.tema), 'oscuro');
  await p.reload();
  await p.locator('.app').waitFor();
  igual(await p.evaluate(() => [document.documentElement.dataset.tema, document.querySelector('meta[name=theme-color]').content]), ['oscuro', '#0E1424']);
});

prueba('si los datos son de una versión más nueva, no se abren ni se tocan', { permitirErrores: true }, async ({ p }) => {
  await p.evaluate(async () => {
    const base = await new Promise((bien) => { const r = indexedDB.open('modulos', 1); r.onsuccess = () => bien(r.result); });
    const tx = base.transaction('cajones', 'readwrite');
    tx.objectStore('cajones').put({ valor: { version: 7, secreto: 1 }, cambio: '2027-01-01' }, 'finanzas');
    await new Promise((bien) => (tx.oncomplete = bien));
    base.close();
  });
  await p.reload();
  await p.getByText('Falta actualizar la app').waitFor();
  igual(await guardado(p, 'finanzas'), { version: 7, secreto: 1 });
});

prueba('si el celular se demora en entregar los datos, lo dice, y abre sola cuando responde', lleno, async ({ p, tocar }) => {
  await p.clock.install();
  await p.addInitScript(() => {
    // Un celular que no contesta hasta que la prueba llame a responder().
    const abrir = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...a) {
      const pedido = {};
      window.responder = () => {
        const real = abrir.apply(this, a);
        real.onsuccess = () => {
          pedido.result = real.result;
          pedido.onsuccess();
        };
      };
      return pedido;
    };
  });
  const demorado = p.getByText('Tus datos se demoran en abrir');
  await p.reload();
  await p.getByText('Abriendo…').waitFor();
  await p.clock.fastForward(4000);
  igual(await demorado.count(), 0);
  await p.clock.fastForward(1500);
  await demorado.waitFor();
  igual(await p.getByText('Abriendo…').count(), 0);
  await Promise.all([p.waitForEvent('load'), tocar('Intentar otra vez')]);
  await p.clock.fastForward(5500);
  await demorado.waitFor();
  await p.evaluate(() => window.responder());
  await p.locator('#t-finanzas').waitFor();
  igual(await demorado.count(), 0);
  await tocar('Abrir Finanzas');
  await p.locator('.fila').first().waitFor();
});

prueba('si una pantalla falla no queda en blanco, y se puede sacar una copia', { ...lleno, permitirErrores: true }, async ({ p, tocar }) => {
  // Se daña a propósito lo que escribe los números.
  await p.evaluate(() => Object.defineProperty(Intl.NumberFormat.prototype, 'format', { get() { throw new Error('falla de prueba'); } }));
  await tocar('Abrir Finanzas');
  await p.getByText('Algo falló en esta pantalla').waitFor();
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  igual(JSON.parse(await readFile(await bajada.path(), 'utf8')).datos.finanzas.movimientos.length, datos.movimientos.length);
  await p.getByText('Copia guardada en Descargas.').waitFor();
  await Promise.all([p.waitForEvent('load'), tocar('Abrir otra vez')]);
  await p.locator('#t-finanzas').waitFor();
});

prueba('dos pestañas abiertas se ponen de acuerdo', lleno, async ({ p, contexto, url, tocar }) => {
  const q = await contexto.newPage();
  q.setDefaultTimeout(5000);
  await q.goto(url + '/?abrir=anotar');
  for (const t of ['7', 'Tres ceros']) await q.getByRole('button', { name: t, exact: true }).tap();
  await q.getByRole('button', { name: 'Mercado', exact: true }).tap();
  await q.getByRole('button', { name: 'Anotar gasto' }).tap();
  await q.locator('.hoja').waitFor({ state: 'detached' });
  await p.bringToFront();
  await tocar('Abrir Finanzas');
  const saldo = await texto(p.locator('.franja .cifra'));
  await q.bringToFront(); // de fondo, un número a medio contar se queda esperando
  await dice(q.locator('.franja .cifra'), saldo);
});

await correr();
