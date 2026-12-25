/* La casa en un celular simulado: dibujar lo que hay, pasarle el trapo, quién lo hizo, cuánto costó y la nevera. */
import { readFile } from 'node:fs/promises';
import { ejemplo, ejemploCasa } from '../ejemplo.mjs';
import { arrastrar, cierto, correr, dice, enFecha, guardado, igual, prueba, texto } from './ayuda.mjs';

const VIERNES = '2026-12-25';
const VACIA = { version: 1, tareas: [], contactos: [], garantias: [] };
const vez = (id, fecha, x = {}) => ({ id, fecha, quien: '', costo: 0, ...x });
const tanque = (x = {}) => ({ id: 'ta-tanque', cosa: 'tanque', nombre: 'Lavar el tanque', cada: 6, desde: '2026-06-17', veces: [vez('ve-1', '2026-06-17')], ...x });
const casa = async (p) => (await guardado(p, 'casa')) ?? VACIA;
const veces = async (p, id = 'ta-tanque') => (await casa(p)).tareas.find((t) => t.id === id).veces;
const movimientos = async (p) => (await guardado(p, 'finanzas')).movimientos;

const tarjeta = (p) => p.locator('.tarjeta-modulo.modulo-casa');
const panel = (p) => p.locator('.v-panel');
const hoja = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();
const enHoja = (p, nombre) => hoja(p).getByRole('button', { name: nombre, exact: typeof nombre === 'string' });
/** Una cosa de la casa, y cómo se lee en voz alta. */
const cosa = (p, nombre) => p.getByRole('button', { name: new RegExp(`^${nombre}\\. `) });
const seLee = (p, nombre) => cosa(p, nombre).getAttribute('aria-label');
const limpia = (p) => p.locator('.t-cuadro[data-limpia]');

/** Le pasa el trapo con el dedo, de lado a lado, hasta que queda limpia. */
async function fregar(p) {
  await p.waitForFunction(() => [...document.querySelectorAll('.hoja')].every((h) => h.getAnimations().every((a) => a.playState !== 'running')));
  const c = await p.locator('.t-cuadro').boundingBox();
  for (let i = 0; i < 6 && !(await limpia(p).count()); i++) {
    const y = c.y + c.height * (0.1 + 0.16 * i);
    const [de, a] = [c.x + 20, c.x + c.width - 20];
    await arrastrar(p, [i % 2 ? a : de, y], [i % 2 ? de : a, y + 6], { ms: 120 });
  }
  await limpia(p).waitFor();
}

prueba('la primera vez: se agrega, se toca lo que hay y queda pintado', enFecha(VIERNES), async ({ p, tocar, aviso, boton }) => {
  await tocar('Abrir la Tienda');
  await tocar('Agregar La casa');
  await aviso('La casa ya está en Inicio');
  await tocar('Inicio');
  await dice(tarjeta(p), 'La casa Dibuja lo que hay en ella, y aquí sale cuándo le toca a cada cosa. Agregar Abrir');
  // «Agregar» llega de una vez a donde se escoge lo que hay.
  await tocar('Agregar');
  await dice(panel(p), '¿Qué hay en tu casa? Toca lo que tengas y se pinta. Lo demás se queda a lápiz.');
  igual([await p.locator('.o-toque').count(), await p.locator('.o-toque[aria-label*="No está en tu casa"]').count()], [14, 14]);

  // Se pinta de una vez, y solo se guarda al tocar «Agregar». Lo que no se sabe no se inventa.
  await cosa(p, 'Tanque').tap();
  await dice(panel(p), /^Tanque Lavar el tanque Cada 6 meses\. Lo puedes cambiar ¿Cuándo fue la última vez\?/);
  igual(await panel(p).locator('[aria-pressed=true]').allInnerTexts(), ['No me acuerdo']);
  igual(await p.locator('.o-plano .o-lapiz').count(), 13);
  igual(await guardado(p, 'casa'), undefined, 'se guardó sin tocar «Agregar»');
  await tocar('Hace más');
  const campo = p.getByLabel('Más o menos, ¿qué día?');
  igual([await campo.inputValue(), await campo.getAttribute('max')], ['2026-06-25', VIERNES]);
  await campo.fill('2026-08-31');
  // Tres toques seguidos la agregan una sola vez.
  await boton('Agregar').evaluate((b) => (b.click(), b.click(), b.click()));
  await aviso('Agregado: lavar el tanque');
  await dice(panel(p), /^¿Qué hay en tu casa\?/);
  let { tareas } = await casa(p);
  igual(tareas.map((t) => [t.cosa, t.nombre, t.cada, t.desde, t.veces.map((v) => [v.fecha, v.quien, v.costo, v.aprox])]), [['tanque', 'Lavar el tanque', 6, VIERNES, [['2026-08-31', '', 0, null]]]]);
  igual(await seLee(p, 'Tanque'), 'Tanque. Lavar el tanque: en febrero');

  // Lo que se le hace y cada cuánto se pueden cambiar antes de agregarla.
  await cosa(p, 'Mascota').tap();
  await tocar(/^Vacunas de la mascota/);
  await p.getByLabel('Qué hay que hacer').fill('  ');
  await tocar('Agregar');
  await p.getByText('Escribe qué hay que hacer.').waitFor();
  cierto(await p.getByLabel('Qué hay que hacer').evaluate((e) => e === document.activeElement), 'el campo no quedó listo para escribir');
  await p.getByLabel('Qué hay que hacer').fill('Vacunas de Mota');
  await p.getByLabel('Cada cuánto', { exact: true }).selectOption({ label: 'Cada año y medio' });
  await tocar('Este mes');
  await tocar('Agregar');
  await aviso('Agregado: vacunas de Mota');
  // Si se escoge otra cosa sin haber agregado la primera, la primera vuelve a quedar a lápiz.
  await cosa(p, 'Sofá').tap();
  await dice(panel(p), /^Sofá/);
  await cosa(p, 'Nevera').tap();
  await dice(panel(p), /^Nevera/);
  igual(await p.locator('.o-plano .o-lapiz').count(), 11);
  await tocar('Volver');
  await dice(panel(p), /^¿Qué hay en tu casa\?/);
  igual(await p.locator('.o-plano .o-lapiz').count(), 12);
  ({ tareas } = await casa(p));
  igual(tareas.map((t) => [t.nombre, t.cada, t.veces[0].fecha]), [['Lavar el tanque', 6, '2026-08-31'], ['Vacunas de Mota', 18, VIERNES]]);
  await tocar('Listo');
  await dice(panel(p), /^La casa está al día\. Nada por hacer hoy\. Lo que sigue Lavar el tanque En febrero, cada 6 meses Vacunas de Mota En junio de 2028, cada año y medio$/);
  await tocar('Volver');
  await dice(tarjeta(p), 'La casa Está al día. En febrero toca lavar el tanque Agregar Abrir');
});

prueba('lo que ya toca: se le pasa el trapo con el dedo y la fecha que sigue se pone sola', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar, aviso, sinHoja }) => {
  await dice(tarjeta(p), 'La casa Ya es hora de lavar el tanque Ya lo hice Abrir');
  await tocar('Abrir La casa');
  await dice(panel(p), /^Lavar el tanque Tocaba hace 8 días Ya lo hice Lo que sigue Limpiar la nevera Mañana, cada 3 meses/);
  igual(await seLee(p, 'Tanque'), 'Tanque. Lavar el tanque: tocaba hace 8 días');
  await cosa(p, 'Tanque').tap();
  await dice(hoja(p).locator('.hoja-cabeza'), 'Lavar el tanque Tocaba hace 8 días. Le toca cada 6 meses.');
  await dice(hoja(p).locator('.v-antes'), 'La última vez fue el 17 de junio. Vino Don Álvaro y cobró $ 80.000. Cuando lo hagas, pásale el trapo con el dedo.');
  // Bajar el dedo por el cuadro limpia: no cierra la hoja.
  const c = await p.locator('.t-cuadro').boundingBox();
  await arrastrar(p, [c.x + 60, c.y + 20], [c.x + 60, c.y + c.height + 160]);
  await p.waitForTimeout(350);
  igual([await hoja(p).count(), await limpia(p).count()], [1, 0], 'la hoja, y si ya quedó limpia');
  await fregar(p);
  await dice(hoja(p).locator('.hoja-cabeza'), 'Lavar el tanque Te vuelve a tocar el 25 de junio de 2027.');
  // Sale escogido quien vino la última vez. Sin Finanzas, no se habla de ella.
  igual(await hoja(p).locator('.v-pastillas [aria-pressed=true]').allInnerTexts(), ['Don Álvaro']);
  await dice(hoja(p).locator('.v-costo'), '¿Costó algo? Queda anotado para la próxima vez');
  igual(await veces(p).then((v) => v.length), 2, 'se guardó sin tocar «Guardar»');
  await enHoja(p, 'Guardar').evaluate((b) => (b.click(), b.click(), b.click()));
  await aviso('Guardado');
  await sinHoja();
  await dice(panel(p), /^La casa está al día\. Nada por hacer hoy\./);
  igual((await veces(p)).map((v) => [v.fecha, v.quien, v.costo]).slice(1), [['2026-06-17', 'co-alvaro', 80000], [VIERNES, 'co-alvaro', 0]]);
  igual(await seLee(p, 'Tanque'), 'Tanque. Lavar el tanque: en junio');
  await tocar('Deshacer');
  await dice(panel(p), /^Lavar el tanque Tocaba hace 8 días/);
  igual((await veces(p)).length, 2);
});

prueba('lo que costó queda también en Finanzas, y se deshace en las dos', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES), datos: ejemplo(VIERNES) }, async ({ p, tocar, teclear, aviso, sinHoja }) => {
  const eran = (await movimientos(p)).length;
  // Desde Inicio llega de una vez a lo que toca.
  await tarjeta(p).getByRole('button', { name: 'Ya lo hice' }).tap();
  await tocar('Ya lo hice');
  await limpia(p).waitFor();
  await tocar(/^¿Costó algo\?/);
  await dice(hoja(p).locator('.hoja-cabeza'), '¿Cuánto costó? La vez pasada, $ 80.000.');
  await dice(hoja(p).locator('.en-finanzas'), /^Anotarlo en Finanzas Como un gasto de Vivienda\./);
  // Sale lo de la vez pasada, y al teclear se reemplaza.
  await teclear('95000');
  await enHoja(p, 'Listo').tap();
  await dice(hoja(p).locator('.v-costo'), '$ 95.000 También queda en Finanzas');
  await enHoja(p, 'Guardar').tap();
  await aviso('Guardado. El gasto quedó en Finanzas');
  await sinHoja();
  const [v] = (await veces(p)).slice(-1);
  const m = (await movimientos(p)).at(-1);
  igual([m.id, m.tipo, m.monto, m.categoria, m.fecha, m.nota], [v.gasto, 'gasto', 95000, 'Vivienda', VIERNES, 'Lavar el tanque']);
  igual([v.costo, (await movimientos(p)).length], [95000, eran + 1]);
  await tocar('Deshacer');
  await aviso('Listo, quedó como estaba');
  igual([(await veces(p)).length, (await movimientos(p)).length], [2, eran]);

  // Lo de la mascota va con lo de ella, si ya se anota aparte. Y se puede decir que no.
  await cosa(p, 'Mascota').tap();
  await tocar('Ya lo hice');
  await limpia(p).waitFor();
  await tocar(/^¿Costó algo\?/);
  await dice(hoja(p).locator('.en-finanzas'), /^Anotarlo en Finanzas Como un gasto de Mascotas\./);
  await hoja(p).locator('.interruptor').tap();
  await dice(hoja(p).locator('.en-finanzas'), 'Anotarlo en Finanzas Queda anotado solo aquí.');
  await enHoja(p, 'Listo').tap();
  await dice(hoja(p).locator('.v-costo'), '$ 95.000 Queda anotado aquí');
  await enHoja(p, 'Guardar').tap();
  await aviso('Guardado');
  await sinHoja();
  igual([(await veces(p, 'ta-gato')).at(-1).costo, (await movimientos(p)).length], [95000, eran]);
});

prueba('lo que no se guardó se puede devolver, también desde Inicio', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar, atras, aviso, sinHoja }) => {
  await tocar('Abrir La casa');
  await cosa(p, 'Tanque').tap();
  // Sin haberle pasado el trapo no hay nada que perder.
  await atras();
  await sinHoja();
  igual(await p.locator('.aviso').count(), 0);
  await cosa(p, 'Tanque').tap();
  await tocar('Fue otro día');
  igual(await p.getByLabel('¿Qué día fue?').inputValue(), '2026-12-24');
  await p.getByLabel('¿Qué día fue?').fill('2026-12-20');
  await tocar('Ya lo hice');
  await limpia(p).waitFor();
  await dice(hoja(p).locator('.hoja-cabeza p'), 'Te vuelve a tocar el 20 de junio de 2027.');
  await enHoja(p, 'Yo').tap();
  await atras();
  await aviso('Quedó sin guardar');
  await sinHoja();
  await tocar('Volver');
  await tarjeta(p).waitFor();
  await tocar('Deshacer');
  await tocar('Abrir La casa');
  // Vuelve ya limpia, con lo que se había dicho.
  await dice(hoja(p).locator('.hoja-cabeza p'), 'Te vuelve a tocar el 20 de junio de 2027.');
  igual(await hoja(p).locator('.v-pastillas [aria-pressed=true]').allInnerTexts(), ['Yo']);
  await enHoja(p, 'Guardar').tap();
  await aviso('Guardado');
  igual((await veces(p)).at(-1).fecha, '2026-12-20');
  igual((await veces(p)).at(-1).quien, 'yo');
});

prueba('quién lo hizo: los de la nevera, o alguien nuevo', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir La casa');
  await cosa(p, 'Tanque').tap();
  await tocar('Ya lo hice');
  await limpia(p).waitFor();
  const opciones = () => hoja(p).locator('.v-pastillas button').allInnerTexts();
  igual(await opciones(), ['Yo', 'Don Álvaro', '']);
  await tocar('Otra persona');
  igual(await hoja(p).locator('.fila-titulo').allInnerTexts(), ['Wilson', 'Ramiro', 'Yamile', 'La esquina', 'Dra. Paula']);
  await tocar(/^Ramiro/);
  igual([await opciones(), await hoja(p).locator('.v-pastillas [aria-pressed=true]').innerText()], [['Yo', 'Don Álvaro', 'Ramiro', ''], 'Ramiro']);
  await tocar('Otra persona');
  await tocar('Alguien nuevo');
  await dice(hoja(p).locator('.hoja-cabeza'), 'Un teléfono');
  await enHoja(p, 'Guardar').tap();
  await p.getByText('Escribe cómo se llama.').waitFor();
  await p.getByLabel('Nombre').fill('Doña Rosa');
  await p.getByRole('textbox', { name: 'Teléfono' }).fill('30');
  await enHoja(p, 'Guardar').tap();
  await p.getByText('A ese teléfono le faltan números.').waitFor();
  await p.getByRole('textbox', { name: 'Teléfono' }).fill('');
  await enHoja(p, 'Maestro de obra').tap();
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó en la nevera');
  // Queda escogida, sin perder lo que ya se había hecho.
  await dice(hoja(p).locator('.hoja-cabeza'), /^Lavar el tanque Te vuelve a tocar/);
  igual(await hoja(p).locator('.v-pastillas [aria-pressed=true]').innerText(), 'Doña Rosa');
  await enHoja(p, 'Guardar').tap();
  await sinHoja();
  const rosa = (await casa(p)).contactos.at(-1);
  igual([rosa.nombre, rosa.oficio, rosa.telefono, (await veces(p)).at(-1).quien], ['Doña Rosa', 'maestro', '', rosa.id]);
});

prueba('a una misma cosa le pueden tocar varias', { ...enFecha(VIERNES), casa: { ...VACIA, tareas: [tanque()] } }, async ({ p, tocar, aviso, atras }) => {
  await tocar('Abrir La casa');
  await tocar('Agregar');
  await cosa(p, 'Tanque').tap();
  await dice(panel(p), /^Tanque Ya tienes lavar el tanque\. ¿Qué más le toca\?/);
  await p.getByLabel('Qué hay que hacer').fill('Cambiar la tapa');
  await tocar('Agregar');
  await aviso('Agregado: cambiar la tapa');
  // Lo que se escribe uno mismo va en la caja de herramientas.
  await cosa(p, 'Otras cosas').tap();
  await tocar('Agregar');
  await p.getByText('Escribe qué hay que hacer.').waitFor();
  await atras();
  await tocar('Listo');
  await cosa(p, 'Tanque').tap();
  await dice(hoja(p), /^Tanque Lavar el tanque Tocaba hace 8 días, cada 6 meses Cambiar la tapa Cuando puedas, cada 6 meses Agregar otra$/);
  await enHoja(p, 'Agregar otra').tap();
  await dice(panel(p), /^Tanque Ya tienes lavar el tanque y cambiar la tapa\./);
  await tocar('Volver');
  await tocar('Listo');
  // Mientras una esté por hacer, el tanque se ve sucio.
  await cosa(p, 'Tanque').tap();
  await enHoja(p, /^Cambiar la tapa/).tap();
  await dice(hoja(p).locator('.v-antes'), /^No se sabe cuándo fue la última vez: se cuenta desde que lo hagas\./);
  await fregar(p);
  await enHoja(p, 'Guardar').tap();
  await dice(panel(p), /^Lavar el tanque Tocaba hace 8 días/);
  igual(await seLee(p, 'Tanque'), 'Tanque. Lavar el tanque: tocaba hace 8 días');
  igual(await p.locator('.o-plano .o-telarana').count(), 1);
});

prueba('se corrige qué se hace, cada cuánto y una vez que ya pasó; y quitarla se puede deshacer', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES), datos: ejemplo(VIERNES) }, async ({ p, tocar, aviso, sinHoja, atras }) => {
  await tocar('Abrir La casa');
  await cosa(p, 'Canales').tap();
  await tocar('Cambiar qué se hace y cada cuánto');
  await dice(hoja(p).locator('.filas'), '10 de julio Don Álvaro $ 60.000 10 de enero Don Álvaro $ 54.000');
  await p.getByLabel('Qué hay que hacer').fill('Limpiar las canales y las bajantes');
  await p.getByLabel('Cada cuánto', { exact: true }).selectOption({ label: 'Cada 4 meses' });
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó corregido');
  await dice(hoja(p).locator('.hoja-cabeza'), 'Limpiar las canales y las bajantes Tocaba hace 45 días. Le toca cada 4 meses.');
  await tocar('Cambiar qué se hace y cada cuánto');
  await enHoja(p, /^10 de julio/).tap();
  await dice(hoja(p).locator('.hoja-cabeza'), 'Corregir esta vez Limpiar las canales y las bajantes');
  await p.getByLabel('¿Qué día fue?').fill('2026-12-01');
  await enHoja(p, 'Yo').tap();
  await enHoja(p, 'Guardar').tap();
  await dice(hoja(p).locator('.filas'), '1 de diciembre Yo $ 60.000 10 de enero Don Álvaro $ 54.000');
  await enHoja(p, /^10 de enero/).tap();
  await tocar('Borrar esta vez');
  await aviso('Se borró esa vez');
  await dice(hoja(p).locator('.filas'), '1 de diciembre Yo $ 60.000');
  await atras();
  await dice(hoja(p).locator('.hoja-cabeza p'), 'En abril. Le toca cada 4 meses.');
  await dice(hoja(p).locator('.v-antes'), 'La última vez fue el 1 de diciembre. Lo hiciste tú y costó $ 60.000.');
  await tocar('Cambiar qué se hace y cada cuánto');
  await tocar('Quitar de la casa');
  await aviso('Se quitó: limpiar las canales y las bajantes');
  await sinHoja();
  igual(await seLee(p, 'Canales'), 'Canales. No está en tu casa');
  await tocar('Deshacer');
  await p.waitForFunction(() => !!document.querySelector('.o-toque[aria-label^="Canales. Limpiar"]'));
  igual((await veces(p, 'ta-canales')).map((v) => [v.fecha, v.quien]), [['2026-12-01', 'yo']]);
  // Tocar algo que no está lleva de una vez a agregarlo.
  await cosa(p, 'Sofá').tap();
  await dice(panel(p), /^Sofá Lavar el sofá/);
});

prueba('la nevera: los teléfonos se llaman y se corrigen, y quien se quita se sigue sabiendo que vino', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar, aviso, sinHoja, atras }) => {
  await tocar('Abrir La casa');
  await tocar('Nevera');
  igual(await p.locator('.n-imanes button').evaluateAll((l) => l.map((e) => e.innerText.replace(/\s+/g, ' ').trim())), ['Don Álvaro Plomero', 'Wilson Electricista', 'Ramiro Cerrajero', 'Yamile Aseo', 'La esquina Droguería', 'Dra. Paula Veterinaria']);
  await tocar(/^Don Álvaro/);
  await dice(hoja(p).locator('.hoja-cuerpo'), /^300 000 0001 Trabajos en tu casa Limpiar las canales 10 de julio \$ 60\.000 Lavar el tanque 17 de junio \$ 80\.000/);
  igual(await hoja(p).locator('a').evaluateAll((l) => l.map((a) => a.href)), ['https://wa.me/573000000001', 'tel:3000000001']);
  await atras();
  // A un fijo no se le puede escribir por WhatsApp.
  await tocar(/^La esquina/);
  igual(await hoja(p).locator('a').evaluateAll((l) => l.map((a) => a.href)), ['tel:6010000005']);
  await atras();
  await tocar(/^Dra\. Paula/);
  igual(await hoja(p).locator('a').count(), 0);
  await tocar('Escribir el teléfono');
  igual(await p.getByRole('textbox', { name: 'Teléfono' }).getAttribute('type'), 'tel');
  await p.getByRole('textbox', { name: 'Teléfono' }).fill('+57 300 000 0009');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó corregido');
  await dice(hoja(p).locator('.v-numero'), '+57 300 000 0009');
  igual(await hoja(p).locator('a').evaluateAll((l) => l.map((a) => a.href)), ['https://wa.me/573000000009', 'tel:+573000000009']);
  await atras();
  await sinHoja();

  await tocar(/^Don Álvaro/);
  await tocar('Cambiar el nombre o el teléfono');
  await tocar('Quitar de la nevera');
  await aviso('Don Álvaro ya no está en la nevera');
  await sinHoja();
  igual(await p.locator('.n-imanes button').count(), 5);
  await tocar('Casa');
  await cosa(p, 'Tanque').tap();
  await dice(hoja(p).locator('.v-antes p').first(), 'La última vez fue el 17 de junio. Vino Don Álvaro y cobró $ 80.000.');
  await atras();
  await tocar('Deshacer');
  await aviso('Listo, quedó como estaba');
  igual((await casa(p)).contactos.map((c) => c.nombre)[0], 'Don Álvaro');
  igual((await veces(p)).map((v) => [v.quien, v.era]), [['co-alvaro', undefined], ['co-alvaro', undefined]]);
});

prueba('la nevera: las garantías, y cuánto les queda', { ...enFecha(VIERNES), casa: VACIA }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  await tocar('Abrir La casa');
  // Vacía, la casa pregunta qué hay.
  await dice(panel(p), /^¿Qué hay en tu casa\?/);
  await tocar('Nevera');
  await tocar('Lo que compraste y todavía responde');
  await enHoja(p, 'Guardar').tap();
  await p.getByText('Escribe qué compraste.').waitFor();
  await p.getByLabel('Qué compraste').fill('Licuadora');
  await dice(hoja(p).locator('.ayuda'), 'Va hasta el 25 de diciembre de 2027.');
  await enHoja(p, '2 años').tap();
  await p.getByLabel('Cuándo').fill('2026-10-02');
  await dice(hoja(p).locator('.ayuda'), 'Va hasta el 2 de octubre de 2028.');
  await p.getByLabel('Dónde está la factura (opcional)').fill('En el cajón');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó en la nevera');
  await sinHoja();
  const papeles = () => p.locator('.n-papel').evaluateAll((l) => l.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
  igual(await papeles(), ['Licuadora Hasta el 2 de octubre de 2028 Queda 1 año y medio']);

  // Con el + de abajo también. La que se vence primero queda de primera, y la vencida, al final y amarilla.
  const otra = async (nombre, hasta) => {
    await tocar('Agregar');
    await tocar('Una garantía');
    await p.getByLabel('Qué compraste').fill(nombre);
    await enHoja(p, 'Otra fecha').tap();
    await enHoja(p, 'Guardar').tap();
    await p.getByText('Escoge hasta qué día va.').waitFor();
    await p.getByLabel('Hasta qué día va').fill(hasta);
    await enHoja(p, 'Guardar').tap();
    await aviso('Quedó en la nevera');
    await sinHoja();
  };
  await otra('Plancha', '2026-12-01');
  await otra('Ventilador', '2027-01-03');
  igual(await papeles(), ['Ventilador Hasta el 3 de enero de 2027 Quedan 9 días', 'Licuadora Hasta el 2 de octubre de 2028 Queda 1 año y medio', 'Plancha Hasta el 1 de diciembre Ya se venció']);
  igual(await p.locator('.n-papel[data-vencida]').innerText().then((t) => t.split('\n')[0]), 'Plancha');
  await tocar(/^Plancha/);
  igual(await hoja(p).locator('.v-pastillas [aria-pressed=true]').innerText(), 'Otra fecha');
  await tocar('Quitar esta garantía');
  await aviso('Se quitó la garantía de plancha');
  await sinHoja();
  igual((await papeles()).length, 2);
  await tocar('Deshacer');
  await boton(/^Plancha/).waitFor();
  igual((await casa(p)).garantias.map((g) => [g.nombre, g.compra, g.hasta, g.nota]).toSorted(), [
    ['Licuadora', '2026-10-02', '2028-10-02', 'En el cajón'], ['Plancha', VIERNES, '2026-12-01', ''], ['Ventilador', VIERNES, '2027-01-03', ''],
  ]);
});

for (const [ancho, alto] of [[320, 568], [360, 640], [412, 915]]) {
  prueba(`en ${ancho} × ${alto} cada cosa se toca donde se ve, con sitio para el dedo`, { ancho, alto, ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar }) => {
    await tocar('Abrir La casa');
    await p.locator('.o-frente').waitFor({ state: 'hidden' }).catch(() => {});
    const malas = await p.evaluate(() =>
      [...document.querySelectorAll('.o-toque')].flatMap((b) => {
        const r = b.getBoundingClientRect();
        const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
        const encima = document.elementFromPoint(x, y);
        // Una hoja o la barra de abajo la pueden tapar si queda más abajo de lo que se ve: ahí se corre la pantalla.
        const bien = encima === b || y > innerHeight - 90;
        return r.width >= 43.9 && r.height >= 43.9 && r.left >= -0.5 && r.right <= innerWidth + 0.5 && bien ? [] : [`${b.ariaLabel}: ${Math.round(r.width)} × ${Math.round(r.height)}, encima está ${encima?.className}`];
      }),
    );
    igual(malas, []);
    // El título no pisa las tejas.
    const pisa = () =>
      p.evaluate(() => {
        const letras = document.createRange();
        letras.selectNodeContents(document.querySelector('.v-escena h1'));
        const t = letras.getBoundingClientRect();
        // Sin lo que sobra arriba y abajo de las letras.
        const [arriba, abajo] = [t.top + t.height * 0.3, t.top + t.height * 0.76];
        return [...document.querySelectorAll('.o-teja')].map((x) => x.getBoundingClientRect()).filter((r) => r.left < t.right && r.right > t.left && r.top < abajo && r.bottom > arriba).length;
      });
    igual(await pisa(), 0, 'tejas debajo de «La casa»');
    // Al agregar, lo que se pregunta se ve completo sin correr nada.
    await tocar('Agregar');
    igual(await pisa(), 0, 'tejas debajo de «Agregar»');
    await cosa(p, 'Sofá').tap();
    await p.waitForTimeout(700);
    const [pastillas, pie] = await p.evaluate(() => ['.v-pastillas', '.pie-fijo'].map((x) => document.querySelector(x).getBoundingClientRect().toJSON()));
    cierto(pastillas.bottom <= pie.top + 0.5 && pastillas.top > 0, `lo que se escoge queda en ${pastillas.top} a ${pastillas.bottom}, y el pie empieza en ${pie.top}`);
  });
}

prueba('afuera es de día o de noche según la hora, y la barra del celular va del color del cielo', { ...enFecha(VIERNES, '20:10'), casa: ejemploCasa(VIERNES) }, async ({ p, tocar }) => {
  const barra = () => p.evaluate(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase());
  const enInicio = await barra();
  await tocar('Abrir La casa');
  igual([await p.locator('.o-casa[data-noche]').count(), await barra()], [1, '#10173a']);
  await cosa(p, 'Tanque').tap();
  igual(await p.locator('.t-cuadro[data-noche]').count(), 1);
  await p.keyboard.press('Escape');
  await tocar('Nevera');
  await p.waitForFunction(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase() === '#fdf5df');
  await tocar('Volver');
  await tocar('Volver');
  igual(await barra(), enInicio);
});

prueba('con menos movimiento, el frente ya está abierto y el trapo no se pasea', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES), quieto: true }, async ({ p, tocar }) => {
  await tocar('Abrir La casa');
  igual(await p.locator('.p-frente:not([data-abierto])').count(), 0, 'el frente cerrado');
  await cosa(p, 'Tanque').tap();
  await tocar('Ya lo hice');
  igual(await limpia(p).count(), 1);
  await enHoja(p, 'Guardar').tap();
  await dice(panel(p), /^La casa está al día\./);
});

prueba('lo de otro celular se junta sin repetir nada', { ...enFecha(VIERNES), casa: ejemploCasa(VIERNES) }, async ({ p, tocar }) => {
  const eran = await casa(p);
  await tocar('Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  const copia = JSON.parse(await readFile(await bajada.path(), 'utf8'));
  igual(copia.datos.casa, eran);
  const suya = copia.datos.casa;
  suya.tareas.push(tanque({ id: 'otra', nombre: 'Fumigar', cosa: 'otros' }));
  suya.tareas[0].veces.push(vez('nueva', VIERNES, { quien: 'yo' }));
  suya.contactos[0].nombre = 'Esto no reemplaza lo de aquí';
  await tocar('Escoger un archivo');
  await p.locator('input[type=file]').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(copia)) });
  await p.getByText('1 cosa de la casa y 1 vez anotada').waitFor();
  await tocar('Agregar lo que falta');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const quedo = await casa(p);
  igual([quedo.contactos, quedo.garantias, quedo.tareas.length, quedo.tareas[0].veces.length], [eran.contactos, eran.garantias, eran.tareas.length + 1, 3]);
});

await correr();
