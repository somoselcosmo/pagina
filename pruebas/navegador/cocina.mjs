/* La Cocina, dentro de Alimentación: el menú de la semana, las recetas, lo que falta comprar y cocinar paso a paso. */
import { ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, celda, cierto, correr, dice, enFecha, guardado, igual, paraHoy, prueba, sembrar, texto } from './ayuda.mjs';

const HOY = '2026-12-26';
const [DOM, LUN, MAR] = ['2026-12-27', '2026-12-28', '2026-12-29'];
const plato = (receta, x = {}) => ({ receta, personas: 2, hecho: '', pedido: {}, ...x });
const base = ejemploComida(HOY, ALIMENTOS);
const con = (cocina = {}, x = {}) => ({ comida: { ...base, version: 2, cocina: { menu: {}, recetas: [], casa: {}, personas: 2, ...cocina } }, ...enFecha(HOY, '12:20'), ...x });
const GARBANZOS = {
  id: 'm1', nombre: 'Garbanzos de la abuela', personas: 2, sarten: false, kcal: null, lleva: [{ id: 'a', texto: '1 chorizo' }, { id: 'b', texto: '2 tazas de garbanzos' }],
  pasos: [{ texto: 'Echa todo.', minutos: 1, echa: ['a', 'b'] }],
};

const comida = (p) => guardado(p, 'alimentacion');
const cocina = async (p) => (await comida(p)).cocina;
const menu = async (p) => Object.fromEntries(Object.entries((await cocina(p)).menu).map(([d, l]) => [d, l.map((x) => x.receta).join('+')]));
const coca = (p, dia) => p.locator(`.co-coca[data-dia="${dia}"]`);
const hoja = (p) => p.locator('#root .hoja').last();
const parte = async (p, n) => p.locator('.co-arriba').getByRole('button', { name: n }).tap();
const barra = (p, n) => p.locator('#root nav').getByRole('button', { name: n, exact: true });
const abrir = async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await barra(p, 'Cocina').tap();
  await p.locator('.co-cocina').waitFor();
};
const esperar = async (p, que, cumple) => {
  for (const limite = Date.now() + 3000; !(await cumple()); await p.waitForTimeout(40)) if (Date.now() > limite) throw new Error(`no pasó: ${que}`);
};
/** Echa todo lo que hay en la tabla, de a un toque. */
const echarTodo = async (p) => {
  const faltan = p.locator('.co-tabla button:enabled');
  for (let n = await faltan.count(); n; n = await faltan.count()) {
    await faltan.first().tap();
    await esperar(p, 'cayó en la olla', async () => (await faltan.count()) < n);
  }
  await p.waitForFunction(() => !document.querySelector('.co-volando'));
};

prueba('la semana se llena de un toque, y se deshace', con(), async (t) => {
  const { p, tocar, aviso, boton } = t;
  await abrir(t);
  igual(await p.locator('.co-vacia').count(), 7);
  await tocar('Lléname la semana');
  await aviso('Listo. Cambia lo que no te suene');
  const l = Object.values(await menu(p));
  igual([l.length, new Set(l).size], [7, 7]);
  igual([await p.locator('.co-vacia').count(), await boton('Llenar lo que falta').count()], [0, 0]);
  await tocar('Deshacer');
  await esperar(p, 'quedó vacío', async () => !Object.keys(await menu(p)).length);
});

prueba('escoger un plato para un día, otro más, y quitarlo', con(), async (t) => {
  const { p, tocar, aviso, sinHoja, atras } = t;
  await abrir(t);
  await coca(p, DOM).getByRole('button').tap();
  await dice(p.locator('.co-para'), 'Escoge para mañana');
  // «Atrás» deja de escoger, sin salirse de la Cocina.
  await atras();
  igual(await p.locator('.co-para').count(), 0);
  await parte(p, 'Menú');
  await coca(p, DOM).getByRole('button').tap();
  await p.getByLabel('Buscar recetas').fill('guascas');
  igual(await p.locator('.co-platos li').count(), 1);
  await p.getByRole('button', { name: /^Ajiaco con pollo/ }).tap();
  await aviso('Ajiaco con pollo: mañana');
  await dice(coca(p, DOM), /Ajiaco con pollo 1 h, para 2/);

  await coca(p, DOM).locator('.co-abre').tap();
  await dice(hoja(p).locator('h2').first(), 'Mañana, domingo 27');
  await tocar('Otro plato');
  await p.getByRole('button', { name: /^Mojarra frita/ }).tap();
  await dice(coca(p, DOM), /Ajiaco con pollo con mojarra frita, 1 h 25 min, para 2/);
  igual(await menu(p), { [DOM]: 'ajiaco+mojarra' });
  await coca(p, DOM).locator('.co-abre').tap();
  await tocar('Quitar Ajiaco con pollo');
  await aviso('Quitaste el ajiaco');
  igual(await menu(p), { [DOM]: 'mojarra' });
  await tocar('Deshacer');
  await esperar(p, 'volvió', async () => (await menu(p))[DOM] === 'ajiaco+mojarra');
  await atras();
  await sinHoja();
});

prueba('un plato se pasa de día arrastrándolo, o con las flechas', con({ menu: { [HOY]: [plato('ajiaco')], [LUN]: [plato('mojarra')] } }), async (t) => {
  const { p, aviso } = t;
  await abrir(t);
  const medio = async (l) => {
    const c = await l.boundingBox();
    return [c.x + c.width / 2, c.y + c.height / 2];
  };
  await arrastrar(p, await medio(coca(p, HOY).locator('.co-agarre')), await medio(coca(p, LUN).locator('.co-agarre')), { ms: 400, alFinal: async () => igual(await p.locator('.co-coca[data-encima]').getAttribute('data-dia'), LUN) });
  await aviso('Ajiaco con pollo: el lunes');
  igual(await menu(p), { [HOY]: 'mojarra', [LUN]: 'ajiaco' });
  igual(await p.locator('.co-coca[data-agarrada], .co-coca[data-encima]').count(), 0);
  await coca(p, LUN).locator('.co-agarre').focus();
  await p.keyboard.press('ArrowDown');
  await esperar(p, 'bajó un día', async () => (await menu(p))[MAR] === 'ajiaco');
  await esperar(p, 'el foco va con él', () => p.evaluate((d) => document.activeElement.closest('.co-coca')?.dataset.dia === d, MAR));
});

prueba('la receta cambia sus cantidades con la gente, y se pone en un día', con({ casa: { papa: HOY } }), async (t) => {
  const { p, tocar, aviso, atras } = t;
  await abrir(t);
  await parte(p, 'Recetas');
  await p.getByRole('button', { name: /^Ajiaco con pollo/ }).tap();
  const lleva = p.locator('.co-llena .co-lista');
  const para2 = await texto(lleva);
  cierto(/papas? Hay en casa/.test(para2), `no dice que hay papa: ${para2}`);
  await tocar('Uno más');
  await tocar('Uno más');
  await dice(p.locator('.co-llena .co-cuantos'), 'Para 4');
  cierto((await texto(lleva)) !== para2, 'las cantidades no cambiaron');
  await tocar('Al menú');
  await hoja(p).getByRole('button', { name: /^Lunes 28/ }).tap();
  await aviso('Ajiaco con pollo: el lunes');
  igual((await cocina(p)).menu, { [LUN]: [plato('ajiaco', { personas: 4 })] });
  igual((await cocina(p)).personas, 4);
  await atras();
  igual(await p.locator('.co-llena').count(), 0);
  // Abierta desde su día, cambiar la gente cambia ese día.
  await parte(p, 'Menú');
  await coca(p, LUN).locator('.co-abre').tap();
  await hoja(p).getByRole('button', { name: /Ver la receta/ }).tap();
  await tocar('Uno menos');
  await esperar(p, 'quedó para 3', async () => (await cocina(p)).menu[LUN][0].personas === 3);
});

const MERCADO = { version: 1, compras: [], cosas: [{ id: 'p', nombre: 'Papa', pasillo: 'verduras', cantidad: 2, unidad: 'lb', precio: 2000, nota: '', lista: 'falta' }] };
prueba('lo que falta pasa a Mercado, sumado a lo que ya estaba, y se deshace', con({ menu: { [HOY]: [plato('ajiaco', { personas: 4 })] } }, { mercado: MERCADO }), async (t) => {
  const { p, tocar, aviso, boton } = t;
  await abrir(t);
  await parte(p, /^Comprar/);
  const sal = p.locator('.co-lista button', { hasText: 'Sal' });
  await sal.tap();
  await dice(sal, 'Sal Ya hay en casa');
  const faltan = Number(await p.locator('.co-arriba em').innerText());
  await tocar(`Pasar ${faltan} cosas a Mercado`);
  await aviso(`${faltan} cosas pasaron a Mercado`);
  igual(await boton('Todo está listo').isDisabled(), true);
  const enLista = async () => (await guardado(p, 'mercado')).cosas.filter((c) => c.lista);
  let l = await enLista();
  igual(l.length, faltan, 'la papa es la misma');
  const papa = l.find((c) => c.id === 'p');
  cierto(papa.cantidad > 2 && papa.unidad === 'lb' && papa.precio === 2000, JSON.stringify(papa));
  cierto(!l.some((c) => c.nombre === 'Sal'), 'pidió la sal');
  await tocar('Deshacer');
  await esperar(p, 'Mercado quedó como estaba', async () => JSON.stringify((l = await enLista())) === JSON.stringify(MERCADO.cosas));
  await boton(`Pasar ${faltan} cosas a Mercado`).waitFor();
});

prueba('el menú lleva a lo que falta comprar', con({}, { mercado: MERCADO }), async (t) => {
  const { p, tocar } = t;
  await abrir(t);
  igual(await p.locator('.co-faltan').count(), 0, 'sin platos no falta nada');
  await tocar('Lléname la semana');
  await dice(p.locator('.co-faltan'), /^Te faltan \d+ cosas Ver y pasar a Mercado$/);
  await p.locator('.co-faltan').tap();
  await dice(p.locator('.co-arriba h1'), 'Lo que falta');
  await p.locator('.co-pie').getByRole('button', { name: /^Pasar \d+ cosas a Mercado$/ }).waitFor();
});

prueba('desde una receta se pasa a Mercado solo lo suyo, sin repetirlo, y se deshace', con({}, { mercado: MERCADO }), async (t) => {
  const { p, tocar, aviso, atras } = t;
  await abrir(t);
  await parte(p, 'Recetas');
  await p.getByRole('button', { name: /^Mojarra frita/ }).tap();
  const lleva = p.locator('.co-llena .co-lista');
  const pasar = p.locator('.co-pasar');
  const antes = await texto(pasar);
  await lleva.getByRole('button').first().tap();
  await dice(lleva.getByRole('button').first(), /Hay en casa$/);
  cierto((await texto(pasar)) !== antes, 'lo marcado sigue faltando');
  const enLista = async () => (await guardado(p, 'mercado')).cosas.filter((c) => c.lista);
  await pasar.tap();
  await aviso(/pas(ó|aron) a Mercado/);
  await p.getByText('Lo que falta ya está en Mercado.').waitFor();
  const pasaron = (await enLista()).length;
  cierto(pasaron > 1, 'no llegó nada a Mercado');
  igual(await pasar.count(), 0);
  await tocar('Deshacer');
  await pasar.waitFor();
  await esperar(p, 'Mercado quedó como estaba', async () => (await enLista()).length === 1);
  // Se pasa otra vez, y al ponerla en el menú no se vuelve a pedir.
  await pasar.tap();
  await p.getByText('Lo que falta ya está en Mercado.').waitFor();
  await tocar('Al menú');
  await hoja(p).getByRole('button', { name: /^Lunes 28/ }).tap();
  await aviso('Mojarra frita: el lunes');
  await p.getByText('Lo que falta ya está en Mercado.').waitFor();
  await atras();
  await parte(p, 'Menú');
  await coca(p, LUN).waitFor();
  igual(await p.locator('.co-faltan').count(), 0, 'lo volvió a pedir');
});

const LLEVA = { ...MERCADO, cosas: [{ ...MERCADO.cosas[0], lista: 'lleva' }] };
prueba('lo que se compra en Mercado queda como que hay en casa; si se acabó, se vuelve a pedir', con({ basico: true, menu: { [HOY]: [plato('ajiaco')] } }, { mercado: LLEVA }), async (t) => {
  const { p, tocar, aviso, sinHoja, atras } = t;
  await tocar('Abrir Mercado');
  await tocar('Terminar');
  await tocar('Guardar la compra');
  await aviso('Compra guardada');
  await sinHoja();
  await atras();
  await abrir(t);
  await parte(p, /^Comprar/);
  const papa = p.locator('.co-lista').getByRole('button', { name: /^Papa (?!criolla)/ });
  await dice(papa, 'Papa Ya hay en casa');
  igual((await cocina(p)).casa, {}, 'no se copia');
  await papa.tap();
  await dice(papa, /^Papa .*para el ajiaco$/);
  await papa.tap();
  await dice(papa, 'Papa Ya hay en casa');
});

prueba('lo que siempre hay se marca una sola vez, todo junto, y se deshace', con({ menu: { [HOY]: [plato('mojarra')] } }), async (t) => {
  const { p, tocar, aviso } = t;
  await abrir(t);
  await parte(p, /^Comprar/);
  const pregunta = p.locator('.co-basico');
  await pregunta.getByRole('button', { name: 'Harina de trigo' }).tap();
  await pregunta.getByRole('button', { name: 'Arroz' }).tap();
  await tocar('Esto siempre hay');
  await aviso('Listo: 3 cosas que siempre hay');
  await pregunta.waitFor({ state: 'detached' });
  igual((await cocina(p)).casa, { aceite: HOY, sal: HOY, harina: HOY });
  igual(await p.locator('.co-arriba em').innerText(), '1', 'solo falta la mojarra');
  await tocar('Deshacer');
  await pregunta.waitFor();
  igual((await cocina(p)).casa, {});
});

prueba('sin Mercado, la lista se ve igual pero no ofrece pasarla', con({ menu: { [HOY]: [plato('ajiaco')] } }), async (t) => {
  const { p, boton } = t;
  await abrir(t);
  await parte(p, /^Comprar/);
  await p.getByText('Con el módulo Mercado, esta lista pasa allá de un solo toque.').waitFor();
  igual(await boton(/a Mercado$/).count(), 0);
});

prueba('cocinar: echar a la olla, el reloj, y lo servido queda en el diario', con({ menu: { [HOY]: [plato('ajiaco')] } }), async (t) => {
  const { p, tocar, aviso, boton, sinHoja } = t;
  await abrir(t);
  await coca(p, HOY).locator('.co-abre').tap();
  await tocar('Cocinar el ajiaco');
  await dice(p.locator('.co-paso'), 'Pon a cocinar el pollo con la cebolla larga y la sal.');
  // Arrastrada hasta la olla, cae; soltada antes, vuelve a la tabla.
  const agua = p.getByRole('button', { name: /^Echar .* de agua$/ });
  const [a, olla] = [await agua.boundingBox(), await p.locator('.co-fogon').boundingBox()];
  const dedo = [a.x + a.width / 2, a.y + 30];
  await arrastrar(p, dedo, [dedo[0] + 30, dedo[1] + 20]);
  await p.waitForTimeout(80);
  igual(await agua.isEnabled(), true, 'se echó sin llegar a la olla');
  await arrastrar(p, dedo, [olla.x + olla.width / 2, olla.y + olla.height / 2], { ms: 300 });
  await p.waitForFunction(() => !document.querySelector('.co-volando') && document.querySelectorAll('.co-tabla button:disabled').length === 1);
  await echarTodo(p);

  await dice(p.locator('.co-reloj'), '25 min Toca el reloj cuando empiece a hervir.');
  await tocar('Empezar a contar');
  await dice(p.locator('.co-perilla'), /^2[45]:\d\d parar$/);
  await p.locator('.co-perilla').tap();
  await dice(p.locator('.co-perilla'), /seguir$/);

  while (await boton('Siguiente paso').count()) await boton('Siguiente paso').tap();
  await tocar('Servir');
  await dice(hoja(p).locator('h2').first(), '¡A comer!');
  await tocar('Plato y medio');
  await tocar('Anotarlo en mi diario');
  await aviso('Anotado en el almuerzo');
  await sinHoja();
  igual(await p.locator('.co-cocina, .co-cocinar').count(), 0);
  const suyo = p.locator('.registros li').filter({ hasText: 'Ajiaco con pollo' });
  await dice(suyo, /Ajiaco con pollo plato × 1½ \(750 g\) 503 kcal/);
  let d = await comida(p);
  igual([d.registros.length, d.cocina.menu[HOY][0].hecho], [base.registros.length + 1, 'anotado']);
  await tocar('Deshacer');
  await suyo.waitFor({ state: 'detached' });
  d = await comida(p);
  igual([d.registros.length, d.propios.length, d.cocina.menu[HOY][0].hecho], [base.registros.length, base.propios.length, '']);
});

prueba('si se sale o se cierra la app, se sigue en el mismo paso; y el reloj avisa desde cualquier parte', con({ recetas: [GARBANZOS] }), async (t) => {
  const { p, tocar, aviso, atras } = t;
  await abrir(t);
  await parte(p, 'Recetas');
  await p.getByRole('button', { name: /^Garbanzos de la abuela/ }).tap();
  await tocar('Cocinar');
  await p.getByRole('button', { name: 'Echar 1 chorizo' }).tap();
  await p.waitForFunction(() => !document.querySelector('.co-volando'));
  await p.reload();
  await abrir(t);
  await dice(p.locator('.co-sigue-ahi'), 'Seguir con «Garbanzos de la abuela» Vas en el paso 1 de 1');
  await p.locator('.co-sigue-ahi button').first().tap();
  igual(await p.locator('.co-tabla button:enabled').count(), 1, 'se le olvidó lo que ya había echado');
  await echarTodo(p);
  // Se cumple dos segundos y medio después de volver a abrir: al recargar, el reloj simulado empieza otra vez en las 12:20.
  await tocar('Empezar a contar');
  await tocar(/^Parar el reloj/);
  await p.evaluate((termina) => {
    const c = JSON.parse(localStorage.getItem('alimentacion.cocinando'));
    localStorage.setItem('alimentacion.cocinando', JSON.stringify({ ...c, quedan: null, termina }));
  }, Date.parse(`${HOY}T12:20:00-05:00`) + 2500);
  await p.reload();
  await tocar('Abrir Alimentación');
  await aviso('Se cumplió el tiempo de la cocina');
  await barra(p, 'Cocina').tap();
  await p.locator('.co-sigue-ahi button').first().tap();
  await dice(p.locator('.co-reloj'), /Ya está\. Mira cómo quedó y sigue\./);
  // Se cumple con la app cerrada: se dice al volver, y una sola vez.
  await p.evaluate(() => {
    const c = JSON.parse(localStorage.getItem('alimentacion.cocinando'));
    localStorage.setItem('alimentacion.cocinando', JSON.stringify({ ...c, termina: Date.now() - 60_000 }));
  });
  await p.reload();
  await tocar('Abrir Alimentación');
  await aviso('Se cumplió el tiempo de la cocina');
  await p.reload();
  await abrir(t);
  await p.waitForTimeout(500);
  igual(await p.locator('.aviso').count(), 0, 'lo dijo dos veces');
  // Al ponerse a cocinar otra cosa, se puede volver a la de antes.
  await parte(p, 'Recetas');
  await p.getByRole('button', { name: /^Lentejas guisadas/ }).tap();
  await tocar('Cocinar');
  await aviso('Dejaste de cocinar «Garbanzos de la abuela»');
  await tocar('Deshacer');
  await dice(p.locator('.co-reloj'), /Ya está\. Mira cómo quedó y sigue\./);
  await atras();
  await atras();
  await tocar('Dejar de cocinar «Garbanzos de la abuela»');
  igual(await p.locator('.co-sigue-ahi').count(), 0);
});

prueba('escribir una receta mía: adelanta lo que se echa, y no se pierde sin preguntar', con(), async (t) => {
  const { p, tocar, aviso, atras, boton } = t;
  await abrir(t);
  await parte(p, 'Recetas');
  await tocar('Escribir una receta mía');
  await tocar('Guardar la receta');
  await p.getByText('Ponle un nombre a la receta.').waitFor();
  await p.getByLabel('¿Cómo se llama?').fill('lentejas de mi mamá');
  await atras();
  await tocar('Salir sin guardar');
  igual(await p.locator('.co-escribir').count(), 0);

  await tocar('Escribir una receta mía');
  await p.getByLabel('¿Cómo se llama?').fill('lentejas de mi mamá');
  await p.getByLabel(/¿Qué lleva\?/).fill('1 libra de lentejas\n1 chorizo\nsal al gusto');
  await p.getByLabel('Paso 1', { exact: true }).fill('Sofríe el chorizo 5 minutos.');
  await tocar('Otro paso');
  await p.getByLabel('Paso 2', { exact: true }).fill('Echa las lentejas, media hora.');
  igual([await p.getByLabel('Minutos del paso 1').inputValue(), await p.getByLabel('Minutos del paso 2').inputValue()], ['5', '30']);
  const paso2 = p.getByRole('group', { name: 'Lo que se echa en el paso 2' });
  igual(await paso2.locator('[aria-pressed=true]').allInnerTexts(), ['Lentejas']);
  await paso2.getByRole('button', { name: 'Sal' }).tap();
  await tocar('Guardar la receta');
  await aviso('Quedó guardada en tus recetas');
  await dice(p.locator('.co-llena h1'), 'Lentejas de mi mamá');
  const [suya] = (await cocina(p)).recetas;
  const nombres = suya.pasos.map((x) => x.echa.map((id) => suya.lleva.find((y) => y.id === id).texto));
  igual([nombres, suya.pasos.map((x) => x.minutos), suya.kcal], [[['1 chorizo'], ['1 libra de lentejas', 'sal al gusto']], [5, 30], null]);

  await tocar('Cambiarla');
  await tocar('Borrar esta receta');
  await aviso('Se borró «Lentejas de mi mamá»');
  igual((await cocina(p)).recetas, []);
  await tocar('Deshacer');
  await boton(/^Lentejas de mi mamá/).waitFor();
});

prueba('una de la app «a mi manera» queda aparte, con todo lo que lleva', con(), async (t) => {
  const { p, tocar, aviso } = t;
  await abrir(t);
  await parte(p, 'Recetas');
  await p.getByRole('button', { name: /^Ajiaco con pollo/ }).tap();
  await tocar('Hacerla a mi manera');
  await tocar('Guardar la receta');
  await aviso('Quedó guardada');
  const [suya] = (await cocina(p)).recetas;
  igual([suya.nombre, suya.lleva.length, suya.pasos.length, suya.kcal], ['Ajiaco con pollo a mi manera', 10, 5, 335]);
});

prueba('«atrás» y la barra: de la Cocina se vuelve a Hoy, y lo de Avocado sigue igual', con(), async (t) => {
  const { p, atras } = t;
  await abrir(t);
  igual(await barra(p, 'Cocina').getAttribute('aria-current'), 'page');
  igual(await p.locator('#root main').isVisible(), false);
  await atras();
  igual([await p.locator('.co-cocina').count(), await barra(p, 'Hoy').getAttribute('aria-current')], [0, 'page']);
  await barra(p, 'Progreso').tap();
  await barra(p, 'Cocina').tap();
  await p.locator('.co-cocina').waitFor();
  await barra(p, 'Ajustes').tap();
  igual([await p.locator('.co-cocina').count(), await texto(p.locator('#root main h1'))], [0, 'Ajustes']);
  await barra(p, 'Cocina').tap();
  await atras();
  await p.locator('.resumen-valor').first().waitFor();
  await atras();
  await celda(p, 'alimentacion').waitFor();
});

prueba('si los datos se borran en otra pestaña, la Cocina se cierra', con({ menu: { [HOY]: [plato('ajiaco')] } }), async (t) => {
  const { p } = t;
  await abrir(t);
  await sembrar(p, { alimentacion: { version: 2 } });
  await p.locator('#root .bienvenida').waitFor();
  igual(await p.locator('.co-cocina').count(), 0);
});

/** Alimentación recién agregada: sin perfil y sin nada del diario. */
const sinPerfil = (cocina = {}, x = {}) => ({ comida: { version: 2, cocina: { menu: {}, recetas: [], casa: {}, personas: 2, ...cocina } }, ajustes: { version: 1, nombre: '', modulos: ['alimentacion'], desde: `${HOY}T12:00:00.000Z`, ultimaCopia: `${HOY}T12:00:00.000Z` }, ...enFecha(HOY, '12:20'), ...x });

prueba('desde Inicio se entra derecho a la Cocina, sin crear el perfil, y se vuelve a Inicio', sinPerfil(), async (t) => {
  const { p, tocar, atras, boton, sinHoja } = t;
  // Avocado empieza pidiendo los datos del cuerpo, y la Cocina no los necesita: se pregunta por dónde.
  await tocar('Abrir Alimentación');
  await tocar(/^Recetas y el menú de la semana/);
  await p.locator('.co-cocina').waitFor();
  // Lo de Avocado no está: ni su bienvenida, ni su barra.
  igual([await p.locator('#root nav').count(), await p.locator('#root .bienvenida').count()], [0, 0]);
  const [alto, ventana] = await p.locator('.co-cocina').evaluate((e) => [Math.round(e.getBoundingClientRect().bottom), innerHeight]);
  igual(alto, ventana, 'no llega hasta abajo');
  await tocar('Lléname la semana');
  await esperar(p, 'se llenó', async () => Object.keys(await menu(p)).length === 7);
  // «Atrás» sale de una vez, y con la flecha es igual.
  await atras();
  await celda(p, 'alimentacion').waitFor();
  await sinHoja();
  await dice(paraHoy(p, 'Cocinar'), /^Cocinar .+ para 2 Cocinar$/);
  await tocar('Abrir Alimentación');
  await tocar(/^Recetas y el menú de la semana/);
  await p.locator('.co-cocina').waitFor();
  await tocar('Volver');
  await celda(p, 'alimentacion').waitFor();
  // Por la otra puerta se llega a la bienvenida de Avocado.
  await tocar('Abrir Alimentación');
  await tocar(/^Lo que como cada día/);
  await boton('Crear mi perfil').waitFor();
  igual(await p.locator('.co-cocina').count(), 0);
});

prueba('el plato de hoy se cocina desde Inicio; sin perfil no ofrece anotarlo, y queda cocinado', sinPerfil({ menu: { [HOY]: [plato('mojarra'), plato('changua')] } }), async (t) => {
  const { p, tocar, atras, boton } = t;
  await dice(paraHoy(p), 'Cocinar mojarra frita y changua Para 2 Cocinar');
  await tocar('Cocinar mojarra frita y changua');
  await p.locator('.co-cocinar').waitFor();
  await tocar('Siguiente paso');
  // «Atrás» pasa por la Cocina, y después a Inicio, que sabe en qué iba.
  await atras();
  await p.locator('.co-sigue-ahi').waitFor();
  await atras();
  await dice(paraHoy(p), 'Estás cocinando la mojarra Vas en el paso 2 de 4 Seguir');
  await tocar('Seguir: Estás cocinando la mojarra');
  await dice(p.locator('.co-cocinar'), /2 de 4/);
  await tocar('Siguiente paso');
  await tocar('Siguiente paso');
  await tocar('Servir');
  await dice(hoja(p).locator('strong'), 'Mojarra frita');
  igual(await boton('Anotarlo en mi diario').count(), 0);
  await tocar('Listo');
  await esperar(p, 'quedó cocinado', async () => (await cocina(p)).menu[HOY][0].hecho === 'cocinado');
  igual((await comida(p)).registros ?? [], []);
  await atras();
  await dice(paraHoy(p), 'Cocinar changua 12 min, para 2 Cocinar');
});

prueba('con perfil, lo cocinado desde Inicio se anota en el diario; y si hoy no toca nada, no sale', con({ menu: { [HOY]: [plato('pericos')] } }), async (t) => {
  const { p, tocar, aviso, atras } = t;
  await tocar(/^Cocinar /);
  await p.locator('.co-cocinar').waitFor();
  igual(await barra(p, 'Hoy').count(), 1);
  await tocar('Siguiente paso');
  await tocar('Servir');
  await tocar('Anotarlo en mi diario');
  await aviso('Anotado en el almuerzo');
  await p.locator('.co-recien').waitFor();
  await atras();
  await celda(p, 'alimentacion').waitFor();
  await dice(p.locator('.nada-hoy'), 'No falta nada por hoy.');
});

prueba('entrando a cocinar, se sale a la Cocina; la barra lleva a lo de Avocado, y desde ahí la Cocina queda encima de Hoy', con({ menu: { [HOY]: [plato('ajiaco')] } }), async (t) => {
  const { p, atras } = t;
  await t.tocar(/^Cocinar ajiaco/);
  await t.tocar('Salir de cocinar');
  await p.locator('.co-cocina').waitFor();
  igual([await barra(p, 'Cocina').getAttribute('aria-current'), await p.locator('.co-nueva').count()], ['page', 0]);
  await barra(p, 'Hoy').tap();
  igual([await p.locator('.co-cocina').count(), await p.locator('.co-nueva').count()], [0, 0]);
  await barra(p, 'Cocina').tap();
  igual(await p.locator('.co-titulo').getByRole('button').count(), 0);
  await atras();
  await p.locator('.resumen-valor').first().waitFor();
  await atras();
  await celda(p, 'alimentacion').waitFor();
});

prueba('los fríjoles de mañana se dejan en agua hoy, y se marca', con({ menu: { [DOM]: [plato('frijoles')] } }), async (t) => {
  const { p, tocar, aviso } = t;
  await abrir(t);
  await dice(p.locator('.co-nota p'), 'Esta noche deja los fríjoles en agua: mañana los cocinas.');
  await tocar('Listo, ya dejé los fríjoles en agua');
  await aviso('Dejaste los fríjoles en agua');
  igual([await p.locator('.co-nota').count(), (await cocina(p)).menu[DOM][0].listo], [0, true]);
  await tocar('Deshacer');
  await p.locator('.co-nota').waitFor();
  // En Inicio también, sin entrar.
  await t.atras();
  await t.atras();
  await dice(paraHoy(p, 'fríjoles'), 'Dejar los fríjoles en agua Esta noche, para mañana Listo');
  await tocar('Listo: Dejar los fríjoles en agua');
  await aviso('Dejaste los fríjoles en agua');
  igual((await cocina(p)).menu[DOM][0].listo, true);
  await tocar('Deshacer');
  await paraHoy(p, 'fríjoles').waitFor();
  igual((await cocina(p)).menu[DOM][0].listo ?? false, false);
});

prueba('con menos movimiento, lo que se toca queda adentro de una vez', con({ menu: { [HOY]: [plato('mojarra')] } }, { quieto: true }), async (t) => {
  const { p, tocar } = t;
  await abrir(t);
  await coca(p, HOY).locator('.co-abre').tap();
  await tocar('Cocinar la mojarra');
  await tocar('Siguiente paso');
  await echarTodo(p);
  await p.locator('.co-reloj').waitFor();
  igual(await p.evaluate(() => document.getAnimations().filter((a) => a.effect.getTiming().iterations === Infinity && a.playState === 'running').length), 0);
});

await correr();
