/* La estantería en un celular simulado: poner, mover la cinta, terminar, prestar, dejar, escoger de la pila y buscar. */
import { ejemploAlmanaque, ejemploEstanteria } from '../ejemplo.mjs';
import { arrastrar, cierto, correr, dice, enFecha, guardado, igual, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const estanteria = ejemploEstanteria(SABADO);
const llena = { ...enFecha(SABADO), estanteria };
const cosas = async (p) => (await guardado(p, 'estanteria'))?.cosas ?? [];
const una = async (p, titulo) => (await cosas(p)).find((x) => x.titulo === titulo);

const hoja = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();
const tarjeta = (p) => p.locator('.tarjeta-modulo.modulo-estanteria');
/** Una cosa, por cómo empieza lo que se lee de ella. */
const cosa = (p, nombre) => p.getByRole('button', { name: new RegExp(`^${nombre}`) }).first();
const agarre = (p) => p.getByRole('slider');
const pagina = async (p) => Number(await agarre(p).getAttribute('aria-valuenow'));
const placas = (p) => p.locator('.e-placa').allInnerTexts();

prueba('la primera vez: está vacía, y lo primero que se pone cae en su sitio', enFecha(SABADO), async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir la Tienda');
  await tocar('Agregar La estantería');
  await aviso('La estantería ya está en Inicio');
  await tocar('Inicio');
  await dice(tarjeta(p), /Lo que lees, ves y oyes, en su repisa\. Y una pila con lo que sigue\. Agregar Abrir$/);
  await tocar('Abrir La estantería');
  await p.getByText('Todavía no hay nada').waitFor();
  igual(await p.locator('.e-lomo, .e-tapa').count(), 0);
  await tocar('Poner lo primero');
  // Sin nombre no se guarda, y dice por qué.
  await tocar('Ponerlo');
  await p.getByText('Escribe cómo se llama.').waitFor();
  cierto(await p.getByLabel('¿Cómo se llama?').evaluate((e) => e === document.activeElement), 'el campo no quedó listo para escribir');
  igual(await guardado(p, 'estanteria'), undefined, 'se guardó sin nombre');
  await p.getByLabel('¿Cómo se llama?').fill('  Cien   años de soledad ');
  await p.getByLabel('¿Cuántas páginas tiene?').fill('471');
  await p.getByLabel('¿En qué página vas?').fill('30');
  // Tres toques seguidos la ponen una sola vez.
  await hoja(p).getByRole('button', { name: 'Ponerlo' }).evaluate((b) => (b.click(), b.click(), b.click()));
  await aviso('Quedó en la repisa de arriba');
  await sinHoja();
  igual((await cosas(p)).map((x) => [x.clase, x.titulo, x.largo, x.va, x.en, x.desde]), [['libro', 'Cien años de soledad', 471, 30, 'voy', SABADO]]);
  igual(await placas(p), ['pág. 30']);
});

prueba('el lomo engorda con las páginas, y «Otra tapa» la cambia', llena, async ({ p, tocar, escoger }) => {
  await tocar('Abrir La estantería');
  await tocar('Agregar');
  const lomo = p.locator('.e-muestra .e-lomo');
  const ancho = () => lomo.evaluate((e) => parseFloat(e.style.getPropertyValue('--ancho')));
  const paginas = p.getByLabel('¿Cuántas páginas tiene?');
  await paginas.fill('120');
  const delgado = await ancho();
  await paginas.fill('640');
  cierto((await ancho()) > delgado, 'no engordó');
  const antes = await lomo.getAttribute('data-tela');
  await tocar('Otra tapa');
  cierto((await lomo.getAttribute('data-tela')) !== antes, 'salió la misma tela');
  // Una serie son varias cajas: una por temporada.
  await tocar('Serie');
  await escoger('Ya acabé');
  for (const [i, n] of ['10', '8'].entries()) {
    if (i) await tocar('Agregar la temporada 2');
    await p.getByLabel(`Temporada T${i + 1}`).fill(n);
  }
  igual(await lomo.locator('.e-cajas i').allInnerTexts(), ['1', '2']);
  await p.getByLabel('¿Cómo se llama?').fill('Merlí');
  await p.getByLabel('¿Cuándo la acabaste?').selectOption('2020');
  await tocar('Ponerla');
  await p.locator('.hoja').waitFor({ state: 'detached' });
  const x = await una(p, 'Merlí');
  igual([x.largo, x.temporadas, x.en, x.finales[0].fecha], [18, [10, 8], 'repisa', '2020']);
  cierto((await placas(p)).includes('2020'), 'no quedó en su año');
});

prueba('la cinta se baja con el dedo, dice cuándo se acaba, y se puede deshacer', llena, async ({ p, tocar, aviso, sinHoja }) => {
  const era = await una(p, 'Cien años de soledad');
  await tarjeta(p).getByRole('button', { name: 'Mover la cinta' }).tap();
  await hoja(p).getByRole('heading', { name: 'Cien años de soledad' }).waitFor();
  await p.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running'));
  igual(await pagina(p), era.va);
  await dice(p.locator('.e-dato').first(), /^Te faltan 259 páginas\. A tu paso, lo acabas /);
  const [c, tapa] = [await agarre(p).boundingBox(), await p.locator('.hoja .e-con-cinta').boundingBox()];
  const [x, y] = [c.x + c.width / 2, c.y + c.height / 2];
  await arrastrar(p, [x, y], [x, y + tapa.height / 4], { alFinal: async () => cierto(await p.evaluate(() => document.querySelector('.hoja-cuerpo').scrollTop === 0), 'la hoja rodó con la cinta') });
  const va = await pagina(p);
  cierto(Math.abs(va - (era.va + era.largo / 4)) < 12, `quedó en ${va}`);
  await tocar('Guardar');
  await aviso(`La cinta quedó en: página ${va}`);
  await sinHoja();
  igual([(await una(p, era.titulo)).va, (await una(p, era.titulo)).movida], [va, SABADO]);
  await tocar('Deshacer');
  await p.waitForFunction(() => !document.querySelector('.aviso'));
  igual(await una(p, era.titulo), era);
});

prueba('la cinta también se mueve con el teclado, con los botones y escribiendo la página; y si se cierra, no se pierde', llena, async ({ p, tocar, aviso }) => {
  await tocar('Abrir La estantería');
  await cosa(p, 'Libro: Cien años').tap();
  await agarre(p).focus();
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('ArrowDown');
  await p.keyboard.press('ArrowUp');
  igual(await pagina(p), 213);
  await tocar('10 páginas más');
  igual(await pagina(p), 223);
  const campo = p.getByLabel('Página en la que vas');
  await campo.fill('300');
  igual(await pagina(p), 300);
  // No se pasa del final, y al llegar ya no hay que guardar sino terminar.
  await campo.fill('9999');
  igual([await pagina(p), await p.locator('.hoja-pie button').allInnerTexts()], [471, ['Lo terminé', 'Lo dejo por ahora']]);
  await p.keyboard.press('Escape');
  await aviso('Quedó sin guardar');
  await tocar('Deshacer');
  await agarre(p).waitFor();
  igual([await pagina(p), (await una(p, 'Cien años de soledad')).va], [471, 212]);
});

prueba('al terminar algo queda en su repisa con lo que dejó, y lo que más gustó se ve de frente', llena, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir La estantería');
  await cosa(p, 'Libro: Cien años').tap();
  await tocar('Lo terminé');
  await tocar(/^Me encantó/);
  await p.getByLabel(/^¿Qué te dejó\?/).fill('Volver a Macondo');
  await tocar('Ponerlo en su repisa');
  await aviso('Ya está en su repisa');
  await sinHoja();
  const x = await una(p, 'Cien años de soledad');
  igual([x.en, x.va, x.finales.map(({ fecha, parecio, dejo }) => [fecha, parecio, dejo])], ['repisa', 471, [[SABADO, 'encanto', 'Volver a Macondo']]]);
  const primera = p.locator('.e-fila:not([data-voy]) .e-cosa').first();
  igual(await primera.getByRole('button').getAttribute('aria-label'), 'Libro: Cien años de soledad');
  igual([await primera.locator('.e-tapa').count(), await primera.locator('.e-lomo').count()], [1, 0]);
  await primera.getByRole('button').tap();
  await dice(p.locator('.e-dejo'), 'Volver a Macondo');
  await dice(p.locator('.e-dato').first(), 'Lo terminaste hoy. Te encantó.');
  // Y se puede empezar otra vez: la cinta vuelve al comienzo y lo de antes no se borra.
  await tocar('Empezar otra vez');
  await sinHoja();
  const otra = await una(p, 'Cien años de soledad');
  igual([otra.en, otra.va, otra.finales.length], ['voy', 0, 1]);
});

prueba('lo que se presta deja un hueco con el nombre, y al volver ocupa su sitio', llena, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir La estantería');
  await cosa(p, 'Libro: Satanás').tap();
  await tocar('Prestarlo');
  await hoja(p).getByRole('button', { name: 'Prestarlo' }).tap();
  await p.getByText('Escribe un nombre.').waitFor();
  await p.getByLabel('O escribe el nombre').fill(' Laura ');
  await hoja(p).getByRole('button', { name: 'Prestarlo' }).tap();
  await aviso('Queda el hueco: lo tiene Laura');
  await sinHoja();
  igual((await una(p, 'Satanás')).prestado, { a: 'Laura', desde: SABADO });
  await cosa(p, 'El hueco de Satanás: lo tiene Laura').tap();
  // El mensaje va escrito, sin número: a quién se manda se escoge en WhatsApp.
  const enlace = await p.getByRole('link', { name: 'Recordárselo' }).getAttribute('href');
  cierto(enlace.startsWith('https://wa.me/?text=') && decodeURIComponent(enlace).includes('Satanás'), enlace);
  await tocar('Ya me lo devolvió');
  await aviso('Volvió a su sitio');
  await sinHoja();
  igual((await una(p, 'Satanás')).prestado, undefined);
});

prueba('lo que se deja va a la caja con su cinta, y se retoma donde iba', llena, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir La estantería');
  await cosa(p, 'Libro: La vorágine').tap();
  await tocar('Lo dejo por ahora');
  await aviso('Queda en la caja, con su cinta');
  await sinHoja();
  await tocar('La caja de lo que dejaste');
  await hoja(p).getByRole('button', { name: /^La vorágine/ }).tap();
  await dice(p.locator('.e-dato').first(), /^Ibas en la página 40, de \d+\. La cinta sigue ahí\.$/);
  await tocar('Retomarlo');
  await sinHoja();
  igual([(await una(p, 'La vorágine')).en, (await una(p, 'La vorágine')).va], ['voy', 40]);
});

prueba('la pila escoge sin repetir, y solo de lo que cabe en el rato que hay', llena, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir La estantería');
  await tocar('La pila');
  const enPila = estanteria.cosas.filter((x) => x.en === 'pila').length;
  igual(await p.locator('.e-pila > li').count(), enPila);
  await tocar('Escoge por mí');
  const titulo = p.locator('.e-salio h3');
  const salio = [];
  for (let i = 0; i < enPila; i++) {
    salio.push(await texto(titulo));
    if (i < enPila - 1) await tocar(/^Otr[oa]$/);
  }
  igual(new Set(salio).size, enPila, salio.join(', '));
  await p.keyboard.press('Escape');
  await sinHoja();
  await tocar('Un rato');
  const caben = await p.locator('.e-pila > li:not([data-fuera]) b').allInnerTexts();
  cierto(caben.length > 0 && caben.length < enPila, `caben ${caben}`);
  await tocar('Escoge por mí');
  const este = await texto(titulo);
  cierto(caben.includes(este), `«${este}» no cabe en un rato`);
  await tocar(/^Dale, est[ea]$/);
  await sinHoja();
  igual((await una(p, este)).en, 'voy');
  cierto((await placas(p)).some((t) => /^sin /i.test(t)), 'no llegó a la repisa de arriba');
});

prueba('buscar apaga lo demás, y encuentra también lo de la pila y a quien lo tiene', llena, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir La estantería');
  await tocar('Buscar');
  const campo = p.getByRole('textbox', { name: 'Buscar en la estantería' });
  const prendidas = () => p.locator('.e-cosa:not([data-fuera])[data-cosa]').count();
  await campo.fill('voragine'); // sin tilde
  igual(await prendidas(), 1);
  await campo.fill('fuentes'); // quien escribió Aura, que está en la pila
  igual(await prendidas(), 0);
  await p.locator('.e-buscar').getByRole('button', { name: 'Aura' }).tap();
  await hoja(p).getByRole('heading', { name: 'Aura' }).waitFor();
  await p.keyboard.press('Escape');
  await sinHoja();
  await campo.fill('zzz');
  await p.getByText('No hay nada con ese nombre.').waitFor();
  await tocar('Dejar de buscar');
  igual(await p.locator('.e-cosa[data-fuera]').count(), 0);
  await tocar('Series');
  igual(await prendidas(), estanteria.cosas.filter((x) => x.clase === 'serie' && ['voy', 'repisa'].includes(x.en)).length);
});

prueba('corregir no mueve nada de su sitio; quitar pregunta poco y se deshace', llena, async ({ p, tocar, aviso, sinHoja }) => {
  const era = await una(p, 'Rayuela');
  await tocar('Abrir La estantería');
  await cosa(p, 'Libro: Rayuela').tap();
  await tocar('Corregir');
  await p.getByLabel('¿Cómo se llama?').fill('Rayuela, de Cortázar');
  await tocar('Guardar');
  await aviso('Quedó corregido');
  igual(await una(p, 'Rayuela, de Cortázar'), { ...era, titulo: 'Rayuela, de Cortázar' });
  await tocar('Corregir');
  await tocar('Quitar de la estantería');
  await aviso('Quitaste «Rayuela, de Cortázar»');
  await sinHoja();
  igual(await una(p, 'Rayuela, de Cortázar'), undefined);
  await tocar('Deshacer');
  await cosa(p, 'Libro: Rayuela, de Cortázar').waitFor();
});

prueba('lo ajeno: se dice cuándo se devuelve, sale en El almanaque ese día, y al devolverlo ya no', {
  ...enFecha(SABADO), almanaque: ejemploAlmanaque(SABADO),
  estanteria: { ...estanteria, cosas: estanteria.cosas.map((x) => (x.ajeno ? { ...x, ajeno: { ...x.ajeno, para: SABADO } } : x)) },
}, async ({ p, tocar, aviso }) => {
  const [ajena] = estanteria.cosas.filter((x) => x.ajeno);
  const enLaHoja = p.locator('.al-taco > [data-cual=esta]').getByText(`Devolver «${ajena.titulo}»`);
  await tocar('Abrir El almanaque');
  await enLaHoja.waitFor();
  await tocar('Volver');
  await tocar('Abrir La estantería');
  await dice(p.locator('.e-dice'), new RegExp(ajena.titulo));
  await cosa(p, `Libro: ${ajena.titulo}`).tap();
  await tocar('Ya lo devolví');
  await aviso('Quedó como devuelto');
  igual([(await una(p, ajena.titulo)).ajeno, (await una(p, ajena.titulo)).devuelto.fecha], [undefined, SABADO]);
});

prueba('«atrás» cierra la hoja, después la pila y después el módulo', llena, async ({ p, tocar, atras, sinHoja }) => {
  await tocar('Abrir La estantería');
  await tocar('La pila');
  await p.locator('.e-pila button').first().tap();
  await hoja(p).waitFor();
  await atras();
  await sinHoja();
  await p.locator('.e-pila').waitFor();
  await atras();
  await p.locator('.e-mueble').waitFor();
  await atras();
  await p.locator('#t-estanteria').waitFor();
});

await correr();
