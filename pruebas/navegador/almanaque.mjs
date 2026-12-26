/* El almanaque en un celular simulado: anotar como se habla, tachar, arrancar la hoja, la semana, el mes y los sellos. */
import { ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, nota } from '../ejemplo.mjs';
import { abierta, ALIMENTOS, arrastrar, cierto, correr, dedos, dice, enFecha, guardado, guardarApp, HOY, igual, prueba, sembrar, texto, traerPlaywright } from './ayuda.mjs';

const VIERNES = '2026-12-25'; // y Navidad
const VACIO = { version: 1, notas: [], pegada: '', sellos: {} };
const almanaque = async (p) => (await guardado(p, 'almanaque')) ?? VACIO;
const notas = async (p) => (await almanaque(p)).notas;
const suya = async (p, id) => (await notas(p)).find((n) => n.id === id);

const tarjeta = (p) => p.locator('.tarjeta-modulo.modulo-almanaque');
/** La hoja que se está viendo, por el lado que se ve: ni la de abajo, ni la que va volando, ni lo que trae por detrás. */
const esta = (p) => p.locator('.al-taco > [data-cual=esta] > :is(.al-frente, .al-respaldo)');
const hoja = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();
const enHoja = (p, nombre) => hoja(p).getByRole('button', { name: nombre, exact: typeof nombre === 'string' });
const limpio = (t) => t.replace(/\s+/g, ' ').trim();
/** Lo que tiene una lista: lo tachado, con una x. */
const cosas = (l) => l.evaluateAll((filas) => filas.map((f) => (f.dataset.hecha ? 'x ' : '') + (f.querySelector('.al-que > span:first-child') ?? f.querySelector('.al-que')).innerText.replace(/\s+/g, ' ').trim()));
const enLaHoja = (p) => cosas(esta(p).locator('.al-cosas > li:not(.al-escribe)'));
const dia = (p) => esta(p).locator('.al-numero, .al-transparenta').innerText();
/** Espera a que la hoja que se ve sea la de ese día. */
const seVe = (p, n) => p.waitForFunction((n) => document.querySelector('.al-taco > [data-cual=esta]')?.querySelector('.al-numero, .al-transparenta')?.innerText.trim() === n, String(n));
/** Con el dedo: de un punto de la hoja a otro, en partes de su ancho y en puntos hacia abajo. */
async function jalar(p, [x, y], [x2, y2], x3) {
  const c = await p.locator('.al-taco').boundingBox();
  return arrastrar(p, [c.x + c.width * x, c.y + y], [c.x + c.width * x2, c.y + y2], x3);
}
const arrancarla = (p) => jalar(p, [0.75, 40], [0.6, 260]);
const entrar = async ({ tocar }) => tocar('Abrir El almanaque');

prueba('la primera vez: se agrega, se anota como se habla y queda en su hoja', enFecha(VIERNES), async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir la Tienda');
  await tocar('Agregar El almanaque');
  await aviso('El almanaque ya está en Inicio');
  await tocar('Inicio');
  await dice(tarjeta(p), 'El almanaque Día libre Anota algo como lo dirías, y sale en su hoja. Anotar Abrir');
  // «Anotar» llega de una vez a donde se escribe.
  await tocar('Anotar');
  const campo = p.getByLabel('Qué vas a anotar');
  cierto(await campo.evaluate((e) => e === document.activeElement), 'no quedó listo para escribir');
  await campo.fill('Odontólogo el jueves a las 3 de la tarde');
  await dice(hoja(p).locator('.al-entendi'), /^Queda Odontólogo, el jueves a las 3:00 p\. m\. Dejarlo como lo escribí$/);
  igual([await texto(hoja(p).locator('.al-chiquita')), await hoja(p).locator('.al-pastilla[aria-pressed=true]').allInnerTexts()], ['dic 31 jueves', ['Jueves 31', 'Una vez']]);
  // Tres toques seguidos lo guardan una sola vez.
  await enHoja(p, 'Guardar').evaluate((b) => (b.click(), b.click(), b.click()));
  await aviso('Quedó para el jueves');
  await sinHoja();
  await seVe(p, 31);
  igual([await enLaHoja(p), limpio(await esta(p).locator('.al-lado').innerText())], [['Odontólogo'], '3:00 p. m.']);
  const { id, ...n } = (await notas(p))[0];
  igual([(await notas(p)).length, n, (await almanaque(p)).pegada], [1, { hechas: [], menos: [], hasta: '', que: 'Odontólogo', fecha: '2026-12-31', hora: '15:00', repite: '', dias: [] }, VIERNES]);

  // Una hoja que todavía no es no se puede arrancar. «Hoy» devuelve a la de hoy, y la esquina doblada lleva a lo que sigue.
  await arrancarla(p);
  await p.waitForTimeout(300);
  igual([await dia(p), (await almanaque(p)).pegada], ['31', VIERNES]);
  await tocar('Hoy');
  await seVe(p, 25);
  await dice(esta(p), /^Menguante 25 6 hojas le quedan al año viernes Navidad, con puente hasta el domingo Nada todavía\. Escribe algo/);
  await tocar('Lo que sigue: el jueves');
  await seVe(p, 31);
  // «Atrás» sale a Inicio, y allá ya se sabe qué sigue.
  await tocar('Volver');
  await dice(tarjeta(p), 'El almanaque Día libre Lo que sigue: Odontólogo, el jueves Anotar Abrir');
});

prueba('tachar de un toque, arrancar la hoja con el dedo y deshacer', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES) }, async (x) => {
  const { p, tocar, aviso } = x;
  // A las 3:40 el almuerzo ya pasó: en Inicio no sale, aunque no se haya tachado.
  await dice(tarjeta(p), 'El almanaque Nada más por hoy Lo que sigue: Devolver la escalera, mañana Anotar Abrir');
  await entrar(x);
  igual(await enLaHoja(p), ['Almuerzo con mi mamá', 'x Llamar a la tía Nubia']);
  const caja = (n) => esta(p).getByRole('checkbox', { name: new RegExp(n) });
  // Dos seguidos, sin esperar: quedan los dos.
  await caja('Almuerzo').tap();
  await caja('Llamar').tap();
  await p.waitForFunction(() => document.querySelectorAll('[data-cual=esta] .al-frente [data-hecha]').length === 1);
  igual(await enLaHoja(p), ['x Almuerzo con mi mamá', 'Llamar a la tía Nubia']);
  igual([(await suya(p, 'al-almuerzo')).hechas, (await suya(p, 'al-tia')).hechas], [[VIERNES], []]);

  // Si no se jala lo suficiente, vuelve a su puesto.
  await jalar(p, [0.75, 40], [0.7, 110], { ms: 400 });
  await p.waitForTimeout(500);
  igual([await dia(p), await esta(p).evaluate((e) => e.style.transform), (await almanaque(p)).pegada], ['25', '', VIERNES]);

  await arrancarla(p);
  await aviso('Pasa una cosa al sábado');
  await seVe(p, 26);
  igual([await enLaHoja(p), (await almanaque(p)).pegada], [['Llamar a la tía Nubia', 'Devolver la escalera'], '2026-12-26']);
  await dice(esta(p).locator('li').filter({ hasText: 'tía Nubia' }), 'Llamar a la tía Nubia Viene de hoy');
  // La que se fue no queda por ahí, y la de mañana no se arranca hoy.
  await p.waitForFunction(() => !document.querySelector('.al-aire > *'));
  await arrancarla(p);
  await p.waitForTimeout(300);
  igual([await dia(p), await esta(p).getByRole('button', { name: 'Arrancar la hoja' }).count()], ['26', 0]);

  // Un toque que llega justo después de jalarla no se pierde.
  await arrancarla(p);
  await tocar('Deshacer');
  await seVe(p, 25);
  igual([await enLaHoja(p), (await almanaque(p)).pegada], [['x Almuerzo con mi mamá', 'Llamar a la tía Nubia'], VIERNES]);
  // También con el botón, para quien no quiera jalarla.
  await tocar('Arrancar la hoja');
  await aviso('Pasa una cosa al sábado');
  await seVe(p, 26);
  // En Inicio ya sale la de mañana, y la que no se tachó sigue pendiente.
  await tocar('Volver');
  await dice(tarjeta(p), 'El almanaque Mañana Llamar a la tía Nubia Devolver la escalera Anotar Abrir');
});

prueba('las hojas viejas se van de una sola jalada, y lo que faltó llega a hoy', { ...enFecha(VIERNES), almanaque: { ...VACIO, pegada: '2026-12-22', notas: [nota('a', 'Pagar el parqueadero', '2026-12-22'), nota('b', 'Cita con el dentista', '2026-12-22', { hora: '09:00' }), nota('c', 'Comprar bombillos', '2026-12-24')] } }, async (x) => {
  const { p, tocar, aviso } = x;
  await dice(tarjeta(p), 'El almanaque Hoy Pagar el parqueadero Comprar bombillos Anotar Abrir');
  await entrar(x);
  igual([await dia(p), await enLaHoja(p)], ['22', ['Cita con el dentista', 'Pagar el parqueadero']]);
  await dice(esta(p).locator('.al-pie'), 'Hay 3 hojas viejas. De una jalada se van todas Arrancarlas');
  await arrancarla(p);
  await aviso('Pasan 2 cosas a hoy');
  await seVe(p, 25);
  igual([await enLaHoja(p), (await almanaque(p)).pegada, await esta(p).locator('.al-que small').allInnerTexts()], [['Pagar el parqueadero', 'Comprar bombillos'], VIERNES, ['Viene del martes', 'Viene de ayer']]);
  await tocar('Deshacer');
  await seVe(p, 22);
  igual((await almanaque(p)).pegada, '2026-12-22');
});

prueba('de lado se hojea, y por detrás se ve cómo fue el día', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES), datos: ejemploCompleto(VIERNES), casa: ejemploCasa(VIERNES) }, async (x) => {
  const { p, tocar } = x;
  await entrar(x);
  await jalar(p, [0.8, 120], [0.2, 130]);
  await seVe(p, 26);
  await jalar(p, [0.2, 120], [0.8, 130]);
  await seVe(p, 25);
  // Un empujón corto y rápido también la pasa; uno corto y lento, no.
  await jalar(p, [0.6, 120], [0.45, 122], { ms: 60, aTiempo: true });
  await seVe(p, 26);
  await jalar(p, [0.6, 120], [0.45, 122], { ms: 500 });
  await p.waitForTimeout(400);
  igual(await dia(p), '26');
  await tocar('Hoy');
  // Hacia atrás no hay nada que hacer: se cuenta lo que pasó.
  await jalar(p, [0.2, 120], [0.8, 130]);
  await seVe(p, 24);
  await dice(esta(p), '24 Ayer fue así Envolver los regalos');
  // Para quien no hojea con el dedo hay botones.
  await p.getByRole('button', { name: 'Hoja anterior: miércoles 23' }).focus();
  await p.keyboard.press('Enter');
  await seVe(p, 23);
  await dice(esta(p), '23 El miércoles 23 fue así Gastaste $ 93.500 . Ver en Finanzas');
});

prueba('anotar: lo que se escoge le gana a lo que se entendió, y se puede dejar como se escribió', { ...enFecha(VIERNES), almanaque: { ...VACIO, pegada: VIERNES } }, async (x) => {
  const { p, tocar, aviso, sinHoja } = x;
  await entrar(x);
  await tocar('Anotar');
  const campo = p.getByLabel('Qué vas a anotar');
  const puestas = () => hoja(p).locator('.al-pastilla[aria-pressed=true], .al-pastilla[data-puesta]').allInnerTexts().then((l) => l.map(limpio));
  // Vacío no se guarda.
  await enHoja(p, 'Guardar').tap();
  await p.getByText('Escribe qué hay que hacer.').waitFor();
  await campo.fill('Yoga los martes y jueves a las 6 de la mañana');
  await dice(hoja(p).locator('.al-entendi'), /^Queda Yoga, el martes a las 6:00 a\. m\., cada martes y jueves\. /);
  igual([await puestas(), await hoja(p).locator('.al-siete [aria-pressed=true]').count()], [['Martes 29', '6:00 a. m.', 'Cada semana'], 2]);
  await enHoja(p, 'sábado').tap();
  await hoja(p).getByLabel('Ponerle hora').fill('07:30');
  await enHoja(p, 'Hoy').tap();
  await dice(hoja(p).locator('.al-entendi'), /^Queda Yoga, mañana a las 7:30 a\. m\., cada martes, jueves y sábado\. /);
  await enHoja(p, 'Sin hora').tap();
  await enHoja(p, 'Cada mes').tap();
  igual(await puestas(), ['Hoy', 'Sin hora', 'Cada mes']);
  // Lo escogido se queda mientras lo escrito diga lo mismo de eso: cambió el día y ya no se repite, pero la hora no.
  await campo.fill('Yoga el 30 a las 6 de la mañana');
  igual(await puestas(), ['Miércoles 30', 'Sin hora', 'Una vez']);

  // Al salirse queda la manera de recuperarlo, tal como iba.
  await enHoja(p, 'Cerrar').tap();
  await aviso('Quedó sin guardar');
  await sinHoja();
  await tocar('Deshacer');
  await hoja(p).waitFor();
  igual([await p.getByLabel('Qué vas a anotar').inputValue(), await puestas()], ['Yoga el 30 a las 6 de la mañana', ['Miércoles 30', 'Sin hora', 'Una vez']]);

  // «Los domingos» puede ser parte del nombre.
  await p.getByLabel('Qué vas a anotar').fill('Libro Mañana en la batalla');
  await dice(hoja(p).locator('.al-entendi'), /^Queda Libro en la batalla, mañana/);
  await enHoja(p, 'Dejarlo como lo escribí').tap();
  await dice(hoja(p).locator('.al-entendi'), /^Queda Libro Mañana en la batalla, /);
  await enHoja(p, 'Una vez').tap();
  await enHoja(p, 'Hoy').tap();
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó para hoy');
  await sinHoja();
  igual(await enLaHoja(p), ['Libro Mañana en la batalla']);
  const [n] = await notas(p);
  igual([n.que, n.fecha, n.hora, n.repite], ['Libro Mañana en la batalla', VIERNES, '', '']);
});

prueba('cambiar y borrar: lo que se repite, solo esa vez o de ahí en adelante', { ...enFecha(VIERNES), almanaque: { ...VACIO, pegada: VIERNES, notas: [nota('riego', 'Regar las matas', '2026-12-04', { repite: 'semana', dias: [4], hechas: ['2026-12-18'] }), nota('una', 'Llevar el paraguas', VIERNES)] } }, async (x) => {
  const { p, tocar, aviso, sinHoja } = x;
  await entrar(x);
  igual(await enLaHoja(p), ['Regar las matas', 'Llevar el paraguas']);
  await tocar('Cambiar: Llevar el paraguas');
  igual([await p.getByLabel('Qué vas a anotar').inputValue(), await hoja(p).getByRole('radio').count()], ['Llevar el paraguas', 0]);
  await enHoja(p, 'Mañana').tap();
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó corregido');
  await sinHoja();
  await seVe(p, 26);
  igual([await enLaHoja(p), (await suya(p, 'una')).fecha], [['Llevar el paraguas'], '2026-12-26']);
  await tocar('Hoy');

  // Solo la de hoy pasa al domingo: las demás siguen siendo los viernes.
  await tocar('Cambiar: Regar las matas');
  await x.escoger('Solo la de este día');
  igual(await hoja(p).getByText('¿Se repite?').count(), 0);
  await hoja(p).getByLabel('Otro día').fill('2026-12-27');
  await enHoja(p, 'Guardar').tap();
  await aviso('Quedó corregido');
  await sinHoja();
  await seVe(p, 27);
  igual([await enLaHoja(p), (await suya(p, 'riego')).menos], [['Regar las matas'], [VIERNES]]);
  await tocar('Hoy');
  igual(await enLaHoja(p), []);

  // De la próxima en adelante, ya no.
  await p.locator('.al-mes').tap();
  await tocar(/^viernes 1, Año Nuevo, /);
  await seVe(p, 1);
  igual(await enLaHoja(p), ['Regar las matas']);
  await tocar('Cambiar: Regar las matas');
  await enHoja(p, 'Borrar').tap();
  await aviso('Se borró: Regar las matas');
  await sinHoja();
  const r = await suya(p, 'riego');
  igual([await enLaHoja(p), r.hasta < '2027-01-01' && r.hasta !== '', r.hechas], [[], true, ['2026-12-18']]);
  await tocar('Deshacer');
  await p.waitForFunction(() => document.querySelectorAll('.al-taco > [data-cual=esta] .al-mia:not(.al-escribe)').length === 1);
  igual((await suya(p, 'riego')).hasta, '');
});

prueba('la semana: un día viene pesado, y algo se pasa a otro', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES) }, async (x) => {
  const { p, tocar, aviso, boton } = x;
  await entrar(x);
  await tocar('Semana');
  const colgadas = p.locator('.al-colgada');
  igual([await colgadas.count(), await p.locator('.al-colgada[data-pesada]').count()], [7, 1]);
  await dice(p.locator('.al-pesado'), 'El jueves viene pesado Tiene 4 cosas. Si quieres, pasa alguna a otro día.');
  await dice(p.locator('.al-panel section').first(), /^Jueves Odontólogo 3:00 p\. m\. Pasar/);
  await tocar('Pasar a otro día: Comprar las uvas');
  await dice(p.locator('.al-llevo'), 'Toca la hoja a la que pasa Comprar las uvas Dejarla ahí');
  await p.locator('.contenido').evaluate((e) => (e.scrollTop = 0));
  await p.waitForTimeout(100);
  // Se toca la del miércoles.
  await colgadas.nth(5).tap({ force: true }); // se mecen: nunca están quietas
  await aviso('Pasó al miércoles');
  igual([(await suya(p, 'al-uvas')).fecha, await p.locator('.al-colgada[data-pesada]').count(), await p.locator('.al-pesado').count()], ['2026-12-30', 0, 0]);
  await tocar('Deshacer');
  await p.locator('.al-pesado').waitFor();
  igual((await suya(p, 'al-uvas')).fecha, '2026-12-31');
  // Sin escoger nada, tocar una hoja la abre.
  await colgadas.nth(2).tap({ force: true });
  await seVe(p, 27);
  igual(await enLaHoja(p), ['Ciclovía con Laura']);
  igual(await boton('Hoja').getAttribute('aria-current'), 'page');
});

prueba('el mes: los días arrancados, los puentes y lo que viene', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES) }, async (x) => {
  const { p, tocar, boton, atras } = x;
  await entrar(x);
  await boton('Diciembre 2026').tap();
  igual([await p.locator('.al-dia').count(), await p.locator('.al-dia[data-paso]').count(), await p.locator('.al-circulo').count(), await p.locator('.al-puente').count()], [35, 25, 1, 2]);
  igual(await p.locator('.al-viene li').allInnerTexts().then((l) => l.map(limpio)), [
    '26 dic Devolver la escalera Sábado', '27 dic Ciclovía con Laura Domingo, 8:00 a. m.', '31 dic Odontólogo Jueves, 3:00 p. m.', '31 dic Fin de año donde la tía Jueves, 7:00 p. m.', '31 dic Comprar las uvas Jueves', '31 dic Llevar el recibo de la luz Jueves',
  ]);
  await tocar('Ver las 7');
  await dice(p.locator('.al-viene li').last(), /^16 ene Cumpleaños de Laura Sábado, cada año$/i);
  await tocar('Mes siguiente');
  await boton('Enero 2027').waitFor();
  await tocar('Mes anterior');
  await tocar('Mes anterior');
  await boton('Noviembre 2026').waitFor();
  // «Atrás» vuelve a la hoja, y otra vez, a Inicio.
  await atras();
  await seVe(p, 25);
  await atras();
  await tarjeta(p).waitFor();
});

prueba('los sellos: lo de los otros sale solo, se va a verlo y se vuelve a la misma hoja', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES, { pesado: false }), datos: ejemploCompleto(VIERNES), casa: ejemploCasa(VIERNES) }, async (x) => {
  const { p, tocar, aviso, atras, boton, sinHoja } = x;
  await dice(tarjeta(p), /^El almanaque Hoy a las|^El almanaque Hoy /);
  await entrar(x);
  igual(await enLaHoja(p), ['Almuerzo con mi mamá', 'x Llamar a la tía Nubia', 'Suscripción de cine', 'Lavar el tanque']);
  await jalar(p, [0.8, 60], [0.2, 70]);
  await seVe(p, 26);
  igual(await enLaHoja(p), ['Devolver la escalera', 'Internet', 'Limpiar la nevera']);
  // Lo de Finanzas se ve en Finanzas, y «atrás» devuelve a la misma hoja del almanaque.
  await tocar(/^Internet/);
  await p.locator('.app.modulo-finanzas').waitFor();
  await atras();
  await seVe(p, 26);
  // Desde La casa, con su botón de volver.
  await tocar(/^Limpiar la nevera/);
  await p.locator('.app.modulo-casa').waitFor();
  await tocar('Volver');
  await seVe(p, 26);
  await tocar('Hoy');

  // Si no se quiere ver algo, se le quita el sello.
  await tocar('Quién pone su sello, y el aviso');
  await hoja(p).getByRole('switch', { name: /^Finanzas/ }).tap();
  await aviso('Finanzas ya no pone su sello');
  await enHoja(p, 'Cerrar').tap();
  await sinHoja();
  igual([await enLaHoja(p), (await almanaque(p)).sellos], [['Almuerzo con mi mamá', 'x Llamar a la tía Nubia', 'Lavar el tanque'], { finanzas: false }]);
  await tocar('Deshacer');
  await esta(p).getByText('Suscripción de cine').waitFor();

  // Lo que se paga allá queda tachado aquí ese día.
  await tocar(/^Suscripción de cine/);
  await p.locator('.app.modulo-finanzas').waitFor();
  await p.evaluate(async () => {
    const base = await new Promise((bien) => (indexedDB.open('modulos', 1).onsuccess = (e) => bien(e.target.result)));
    const tx = base.transaction('cajones', 'readwrite');
    const c = tx.objectStore('cajones');
    const g = await new Promise((bien) => (c.get('finanzas').onsuccess = (e) => bien(e.target.result)));
    g.valor.movimientos.push({ id: 'pago-cine', tipo: 'gasto', monto: 44900, categoria: 'Entretenimiento', nota: '', fecha: '2026-12-25', fijo: { id: 'fi-2', fecha: '2026-12-21' } });
    c.put({ ...g, cambio: new Date().toISOString() }, 'finanzas');
    await new Promise((bien) => (tx.oncomplete = bien));
    base.close();
    const canal = new BroadcastChannel('modulos');
    canal.postMessage(['finanzas']);
    canal.close();
  });
  await atras();
  await seVe(p, 25);
  await p.waitForFunction(() => document.querySelector('.al-taco > [data-cual=esta] [data-de=finanzas][data-hecha]'));
  igual(await enLaHoja(p), ['Almuerzo con mi mamá', 'x Llamar a la tía Nubia', 'Lavar el tanque', 'x Suscripción de cine']);
  await boton('Volver').tap();
  await tarjeta(p).waitFor();
});

prueba('de un sello de Alimentación, que va aparte, también se vuelve a la misma hoja', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES), comida: ejemploComida(VIERNES, ALIMENTOS) }, async (x) => {
  const { p, tocar, atras } = x;
  await entrar(x);
  await jalar(p, [0.2, 120], [0.8, 130]);
  await seVe(p, 24);
  await tocar(/^Tomaste 7 vasos de agua/);
  await p.locator('#root .resumen').waitFor();
  await atras();
  await seVe(p, 24);
  await tocar('Volver');
  await tarjeta(p).waitFor();
});

prueba('el menú de la Cocina sale en sus días, y tocarlo lleva derecho a ella', { ...enFecha(VIERNES), almanaque: { ...VACIO, pegada: VIERNES }, comida: { version: 2, cocina: { menu: Object.fromEntries([[VIERNES, 'ajiaco'], ['2026-12-26', 'frijoles']].map(([f, receta]) => [f, [{ receta, personas: 2, hecho: '', pedido: {} }]])), recetas: [], casa: {}, personas: 2 } } }, async (x) => {
  const { p, atras, tocar } = x;
  await dice(tarjeta(p), 'El almanaque Hoy Cocinar ajiaco con pollo Dejar los fríjoles en agua Anotar Abrir');
  await entrar(x);
  igual(await enLaHoja(p), ['Cocinar ajiaco con pollo', 'Dejar los fríjoles en agua']);
  // Sin perfil también: no pasa por la bienvenida de Avocado.
  await esta(p).getByRole('button', { name: /^Cocinar ajiaco/ }).tap();
  await p.locator('.co-cocina').waitFor();
  await tocar('Listo, ya dejé los fríjoles en agua');
  await p.locator('.co-nota').waitFor({ state: 'detached' });
  await atras();
  await seVe(p, 25);
  igual(await enLaHoja(p), ['Cocinar ajiaco con pollo', 'x Dejar los fríjoles en agua']);
  // Lo que no se cocinó no pasa a la hoja de mañana.
  await tocar('Arrancar la hoja');
  await seVe(p, 26);
  igual(await enLaHoja(p), ['Cocinar fríjoles guisados']);
});

prueba('las cifras tapadas en Finanzas también van tapadas aquí', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES), datos: ejemploCompleto(VIERNES), antesDeAbrir: async (p) => (await enFecha(VIERNES).antesDeAbrir(p), p.addInitScript(() => localStorage.setItem('finanzas.oculta', 'si'))) }, async (x) => {
  const { p } = x;
  await entrar(x);
  await dice(esta(p).locator('[data-de=finanzas] .al-lado'), '$ ••••');
  for (const n of [24, 23]) {
    await jalar(p, [0.2, 60], [0.8, 70]);
    await seVe(p, n);
  }
  await dice(esta(p), '23 El miércoles 23 fue así Gastaste $ •••• . Ver en Finanzas');
});

prueba('lo de Ánimo no se ve hasta que se prende, y nunca sale en Inicio', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES), animo: ejemploAnimo(VIERNES) }, async (x) => {
  const { p, tocar, sinHoja, aviso } = x;
  const DE_ANIMO = /despejado|sol con viento|neblina|nubl|ventarr|llov|tormenta|paraguas|hacerte sol/i;
  /** Todas las hojas de dos semanas, y la tarjeta de Inicio. */
  const mirar = async () => {
    const inicio = await texto(tarjeta(p));
    await entrar(x);
    let todo = '';
    for (let i = 0; i < 9; i++) await p.getByRole('button', { name: /^Hoja anterior/ }).evaluate((b) => b.click());
    for (let i = 0; i < 16; i++) {
      todo += ` ${await esta(p).innerText()}`;
      await p.getByRole('button', { name: /^Hoja siguiente/ }).evaluate((b) => b.click());
    }
    await tocar('Hoy');
    return [DE_ANIMO.test(inicio), DE_ANIMO.test(todo), await esta(p).page().locator('[data-de=animo]').count()];
  };
  igual((await mirar()).slice(0, 2), [false, false], 'apagado');
  await tocar('Quién pone su sello, y el aviso');
  const interruptor = hoja(p).getByRole('switch', { name: /^Ánimo/ });
  igual(await interruptor.isChecked(), false);
  await interruptor.tap();
  await aviso('Ánimo pone su sello');
  igual((await almanaque(p)).sellos, { animo: true });
  await enHoja(p, 'Cerrar').tap();
  await sinHoja();
  await tocar('Volver');
  igual((await mirar()).slice(0, 2), [false, true], 'prendido');
});

prueba('sola también sirve: sin otros módulos no los menciona', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES) }, async (x) => {
  const { p, tocar } = x;
  await entrar(x);
  await tocar('Quién pone su sello, y el aviso');
  await dice(hoja(p).locator('.suave').first(), 'Cuando agregues otros módulos, lo que toque en ellos sale en su hoja con un sello.');
  igual(await hoja(p).getByRole('switch').count(), 1);
});

prueba('el aviso de una vez al día: llega con la app cerrada, sin plata y sin nada de Ánimo', {}, async ({ url }) => {
  // El navegador de las otras pruebas no deja mostrar avisos: este sí. Con la app cerrada, la hora es la del equipo.
  const nav = await traerPlaywright().chromium.launch({ channel: 'chromium', env: { ...process.env, TZ: 'America/Bogota' } });
  try {
    const c = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: 'es-CO', timezoneId: 'America/Bogota', isMobile: true, hasTouch: true, permissions: ['notifications'] });
    const p = await c.newPage();
    p.setDefaultTimeout(5000);
    // Sin instalar la app, el navegador no la despierta. Aquí se hace como si ya lo estuviera.
    await p.addInitScript(() => {
      const register = PeriodicSyncManager.prototype.register;
      PeriodicSyncManager.prototype.register = async function (...a) {
        if (!window.instalada) return register.apply(this, a);
        window.pidio = a;
      };
    });
    const abrir = async () => (await p.goto(`${url}/`), await abierta(p));
    await abrir();
    const { tocar, aviso, sinHoja } = dedos(p);
    const notasDeHoy = [nota('a', 'Llamar a la tía Nubia', HOY), nota('b', 'Comprar bombillos', HOY)];
    await sembrar(p, { almanaque: { ...VACIO, pegada: HOY, sellos: { animo: true }, notas: notasDeHoy }, finanzas: ejemploCompleto(HOY), animo: ejemploAnimo(HOY) });
    await abrir();
    await guardarApp(p);
    const escrito = async () => (await guardado(p, 'aviso')) ?? { prendido: false, dias: {} };

    await tocar('Abrir El almanaque');
    await tocar('Quién pone su sello, y el aviso');
    const interruptor = hoja(p).locator('.al-aviso').getByRole('switch');
    igual([await interruptor.isChecked(), await escrito()], [false, { prendido: false, dias: {} }], 'empieza apagado');
    await interruptor.tap();
    await p.getByText('tiene que estar instalada en el celular').waitFor();
    igual([await interruptor.isChecked(), (await escrito()).prendido], [false, false]);
    await p.evaluate(() => (window.instalada = true));
    await interruptor.tap();
    await p.getByText('El celular todavía no ha despertado a').waitFor();
    igual([await interruptor.isChecked(), await p.evaluate(() => window.pidio)], [true, ['aviso-del-dia', { minInterval: 6 * 60 * 60 * 1000 }]]);
    const dias = (await escrito()).dias;
    igual(dias[HOY].map((x) => x.dice), ['Llamar a la tía Nubia', 'Comprar bombillos', 'Suscripción de cine']);
    cierto(!/\$|\d{4}[^-"]|cielo|nubl|paraguas/i.test(JSON.stringify(Object.values(dias))), 'el aviso cuenta de más');

    // Lo que se tacha en la app se quita de ahí de una vez.
    await enHoja(p, 'Cerrar').tap();
    await sinHoja();
    await esta(p).getByRole('checkbox', { name: 'Comprar bombillos' }).tap();
    await p.waitForTimeout(150);
    igual((await escrito()).dias[HOY].map((x) => x.dice), ['Llamar a la tía Nubia', 'Suscripción de cine']);

    // Se despierta a la app, a una hora fija para que la prueba no dependa del reloj.
    const [trabajador] = c.serviceWorkers();
    const aLas = (hora) =>
      trabajador.evaluate((ahora) => {
        const De = (self.DeVerdad ??= Date);
        self.Date = class extends De {
          constructor(...a) {
            super(...(a.length ? a : [De.parse(ahora)]));
          }
        };
      }, `${HOY}T${hora}:00-05:00`);
    const cdp = await c.newCDPSession(p);
    const registro = new Promise((bien) => cdp.on('ServiceWorker.workerRegistrationUpdated', (e) => e.registrations[0] && bien(e.registrations[0].registrationId)));
    await cdp.send('ServiceWorker.enable');
    const registrationId = await registro;
    const hay = () => trabajador.evaluate(async () => (await self.registration.getNotifications()).map((n) => [n.title, n.body]));
    const despertar = async (hora) => {
      await aLas(hora);
      await cdp.send('ServiceWorker.dispatchPeriodicSyncEvent', { origin: url, registrationId, tag: 'aviso-del-dia' });
      await p.waitForTimeout(400);
      return hay();
    };
    igual(await despertar('10:00'), [], 'con la app a la vista no hace falta');
    await p.goto('about:blank');
    igual(await despertar('05:00'), [], 'de madrugada');
    igual(await despertar('10:00'), [['Hoy: Llamar a la tía Nubia', 'También Suscripción de cine']]);
    await trabajador.evaluate(async () => (await self.registration.getNotifications()).forEach((n) => n.close()));
    igual(await despertar('16:00'), [], 'ya salió uno hoy');

    // Al tocarlo abre el almanaque. Un toque de mentira no deja abrir ventanas: se mira a dónde iba.
    const iba = await trabajador.evaluate(async () => {
      let espera;
      ExtendableEvent.prototype.waitUntil = (x) => (espera = x);
      let fue = '';
      Clients.prototype.openWindow = async (a) => void (fue = a);
      await self.registration.showNotification('x', { data: { ver: 'almanaque' } });
      const [notification] = await self.registration.getNotifications();
      self.dispatchEvent(new NotificationEvent('notificationclick', { notification }));
      await espera;
      return [fue, (await self.registration.getNotifications()).length];
    });
    igual(iba, [`${url}/?ver=almanaque`, 0]);

    // De vuelta en la app se ve cuándo despertó, y si el módulo se quita no queda nada escrito.
    await abrir();
    await p.evaluate(() => navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data: { ver: 'almanaque' } })));
    await seVe(p, Number(HOY.slice(8)));
    await tocar('Quién pone su sello, y el aviso');
    await p.getByText(/despertó a \S+ por última vez hoy a las 4:00/).waitFor();
    // Se puede ver uno ya mismo. Si después se quita el permiso en los ajustes del celular, lo dice.
    await tocar('Probar el aviso');
    const seVen = () => p.evaluate(async () => (await (await navigator.serviceWorker.getRegistration()).getNotifications()).map((n) => [n.title, n.body]));
    for (let i = 0; i < 20 && !(await seVen()).length; i++) await p.waitForTimeout(50);
    igual(await seVen(), [['Hoy: Llamar a la tía Nubia', 'También Suscripción de cine']], 'al probarlo');
    igual(await hoja(p).getByRole('alert').count(), 0);
    await c.clearPermissions();
    await tocar('Probar el aviso');
    await p.getByText('tiene bloqueados los avisos').waitFor();
    await enHoja(p, 'Cerrar').tap();
    await sinHoja();
    await tocar('Volver');
    await tocar('Tienda');
    await tocar('Ver qué trae El almanaque');
    await enHoja(p, 'Borrar sus datos').tap();
    await enHoja(p, 'Borrar los datos').tap();
    await aviso('Datos de El almanaque borrados');
    await p.waitForTimeout(150);
    const quedo = JSON.stringify((await escrito()).dias);
    igual([/Nubia|bombillos/.test(quedo), /Internet/.test(quedo)], [false, true], 'después de borrar');
    await enHoja(p, 'Quitar de Inicio').tap();
    await aviso('El almanaque');
    await p.waitForTimeout(150);
    igual((await escrito()).dias, {});
  } finally {
    await nav.close();
  }
});

prueba('el aviso del día abre el almanaque, si está agregado', { ...enFecha(VIERNES), almanaque: ejemploAlmanaque(VIERNES), ruta: '/?ver=almanaque' }, async ({ p, url, atras }) => {
  await seVe(p, 25);
  igual(new URL(p.url()).search, '');
  await atras();
  await tarjeta(p).waitFor();
  await p.goto(`${url}/?ver=finanzas`);
  await tarjeta(p).waitFor();
  igual(new URL(p.url()).search, '');
});

await correr();
