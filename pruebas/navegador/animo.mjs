/* Ánimo en un celular simulado: mover la cometa, escribir, el paraguas, respirar, la ruana y la cortina. */
import { readFile } from 'node:fs/promises';
import { sumarDias } from '../../src/base/fechas.ts';
import { ejemploAnimo, ejemploDormirYCielo, ejemploSalud, marcaDe } from '../ejemplo.mjs';
import { arrastrar, celda, cierto, correr, dice, enFecha, guardado, HOY, igual, prueba, saltarInstrucciones, sembrar, texto } from './ayuda.mjs';

const VIERNES = '2026-12-25';
/** Las preguntas del diario, tal como están en el código: aquí no se puede importar ese archivo. */
const PREGUNTAS = Object.fromEntries([...(await readFile(new URL('../../src/modulos/animo/delDiario.ts', import.meta.url), 'utf8')).matchAll(/^  (normal|duro): \[\n([\s\S]*?)\n  \],$/gm)].map(([, cual, l]) => [cual, l.split('\n').map((x) => x.trim().slice(1, -2))]));
/** Solo lo de hoy, en ese orden. */
const soloHoy = (...climas) => ejemploAnimo(HOY, { hace: 0, deHoy: climas });
const con = (...marcas) => ({ version: 1, marcas, cosas: [], cortina: false });
const marcas = async (p) => (await guardado(p, 'animo'))?.marcas ?? [];
/** Lo que se dice debajo del cielo. */
const dicho = (p) => p.locator('.a-dice > div').first();
const suCelda = (p) => celda(p, 'animo');
const hoja = (p) => p.locator('.hoja-fondo:not(.saliendo) .hoja').last();
/** Lo de abajo ya acabó de abrirse o de cerrarse. */
const quieto = (p) => p.waitForFunction(() => !document.querySelector('.a-mas').getAnimations().length);
const abierto = async (p) => {
  await p.locator('.a-mas[data-abierto]').waitFor();
  await quieto(p);
};
const cometa = (p) => p.locator('.a-vuela .cometa');

/** Lleva la cometa hasta una esquina, corriendo el dedo de un lado al otro del cielo: no hace falta tocarla. */
async function llevar(p, [derecha, arriba], alFinal) {
  await quieto(p); // mientras tanto el cielo cambia de alto
  const c = await p.locator('.a-cielo').boundingBox();
  const en = (x, y) => [c.x + c.width * x, c.y + Math.max(70, c.height * y)];
  const vio = await arrastrar(p, en(0.5 - derecha * 0.4, 0.5 + arriba * 0.38), en(0.5 + derecha * 0.4, 0.5 - arriba * 0.45), { alFinal });
  await abierto(p);
  return vio;
}
const [A_DESPEJADO, A_SOL, A_LLUVIA, A_TORMENTA] = [[-1, 1], [1, 1], [-1, -1], [1, -1]];

prueba('la primera vez: se descarga, se mueve la cometa con el dedo y queda la primera hilera', {}, async ({ p, descargar, tocar, aviso, boton }) => {
  await descargar('Ánimo');
  await dice(suCelda(p), 'Ánimo ¿Cómo vas?');
  await tocar('Abrir Ánimo');
  await saltarInstrucciones(p);
  await dice(dicho(p), '¿Cómo está tu cielo? Mueve la cometa con el dedo.');
  igual(await cometa(p).getAttribute('data-clima'), 'nublado');
  // Mientras el dedo la lleva dice por dónde va, y nada se corre de sitio: lo demás sale al soltarla.
  const alto = (await p.locator('.a-cielo').boundingBox()).height;
  const vio = await llevar(p, A_DESPEJADO, async () => [await texto(dicho(p)), await p.locator('.a-mas[data-abierto]').count(), (await p.locator('.a-cielo').boundingBox()).height]);
  igual(vio, ['Despejado Con calma', 0, alto]);
  igual(await marcas(p), [], 'se guardó sin tocar «Guardar»');
  await tocar('Familia');
  await tocar('Descanso');
  await tocar('Descanso');
  igual(await p.locator('.a-que [aria-pressed=true]').allInnerTexts(), ['Familia']);
  // Tres toques seguidos la guardan una sola vez.
  await boton('Guardar').evaluate((b) => (b.click(), b.click(), b.click()));
  await aviso('Guardado');
  await dice(dicho(p), /^Despejado Lo marcaste a las? \d+:\d\d [ap]\. m\. Si cambia, mueve la cometa\.$/);
  igual(await p.locator('.a-mas[data-abierto]').count(), 0);
  const [m, ...mas] = await marcas(p);
  igual([mas.length, m.fecha, m.que, m.texto, m.viento, m.altura], [0, HOY, ['familia'], '', 0, 1]);
  cierto(/^\d\d:\d\d$/.test(m.hora), `la hora quedó como «${m.hora}»`);
  await tocar('Volver a Inicio');
  await dice(suCelda(p), 'Ánimo Despejado');
  // «Anotar» abre de una vez lo que se necesita para guardar otra.
  await tocar('Anotar');
  await abierto(p);
  await llevar(p, A_LLUVIA);
  await tocar('Guardar');
  await dice(dicho(p), /^Lluvia .* Si lo necesitas, abre el paraguas\.$/);
  igual((await marcas(p)).length, 2);
});

prueba('lo que se está marcando se deja con la X o con «atrás», y la cometa vuelve a donde estaba', { animo: soloHoy('sol') }, async ({ p, tocar, atras }) => {
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /^Sol con viento Lo marcaste a las 7:40 a\. m\./);
  await llevar(p, A_LLUVIA);
  await dice(dicho(p), 'Lluvia Con tristeza');
  await tocar('Dejarlo sin guardar');
  await dice(dicho(p), /^Sol con viento/);
  await p.locator('.a-vuela .cometa[data-clima=sol]').waitFor();
  await llevar(p, A_TORMENTA);
  await dice(dicho(p), 'Tormenta Con rabia o estrés');
  await atras();
  await dice(dicho(p), /^Sol con viento/);
  igual((await marcas(p)).length, 1);
  await atras();
  await suCelda(p).waitFor();
});

// Por la tarde: lo que se marca en la prueba queda después de lo que ya había.
prueba('lo que se escribió no se pierde al salir sin guardar', { ...enFecha(VIERNES), animo: con(marcaDe('a', VIERNES, 'sol')) }, async ({ p, tocar, atras, aviso, sinHoja }) => {
  await tocar('Abrir Ánimo');
  await llevar(p, A_LLUVIA);
  await tocar('Plata');
  await tocar('Escribir algo');
  await p.locator('.a-papel').fill('Se me dañó la moto');
  await tocar('Listo');
  await sinHoja();
  const escrito = p.locator('.a-mas[data-abierto] .a-escrito');
  await tocar('Volver a Inicio');
  // En Inicio sigue lo que sí se guardó.
  await dice(suCelda(p), /Sol con viento/);
  await tocar('Abrir Ánimo');
  await dice(dicho(p), 'Lluvia Con tristeza');
  await dice(escrito, 'Se me dañó la moto');
  igual(await p.locator('.a-que [aria-pressed=true]').allInnerTexts(), ['Plata']);
  // Si se deja con «atrás» o con la X, se puede devolver.
  await atras();
  await aviso('Quedó sin guardar');
  await dice(dicho(p), /^Sol con viento/);
  await tocar('Deshacer');
  await dice(dicho(p), 'Lluvia Con tristeza');
  await dice(escrito, 'Se me dañó la moto');
  await tocar('Guardar');
  await tocar('Volver a Inicio');
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /^Lluvia Lo marcaste/);
  igual((await marcas(p)).map((m) => m.texto), ['', 'Se me dañó la moto']);
  // Lo que se dejó del todo no vuelve a salir.
  await tocar('Ver los siete climas');
  await tocar(/^Neblina/);
  await tocar('Escribir algo');
  await p.locator('.a-papel').fill('Mucho sueño');
  await tocar('Listo');
  await sinHoja();
  await tocar('Dejarlo sin guardar');
  await aviso('Quedó sin guardar');
  await tocar('Volver a Inicio');
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /^Lluvia Lo marcaste/);
  igual((await marcas(p)).length, 2);
});

prueba('un toque en el cielo la lleva hasta ahí, y en los siete climas se escoge sin arrastrar', { animo: con() }, async ({ p, tocar, atras }) => {
  await tocar('Abrir Ánimo');
  const c = await p.locator('.a-cielo').boundingBox();
  await p.touchscreen.tap(c.x + c.width - 40, c.y + c.height - 60);
  await abierto(p);
  await dice(dicho(p), 'Tormenta Con rabia o estrés');
  await tocar('Trabajo');
  await tocar('Ver los siete climas');
  igual(await p.locator('.a-mapa button strong').allInnerTexts(), ['Despejado', 'Sol con viento', 'Neblina', 'Nublado', 'Ventarrón', 'Lluvia', 'Tormenta']);
  await atras();
  await dice(dicho(p), 'Tormenta Con rabia o estrés');
  await tocar('Ver los siete climas');
  await tocar(/^Neblina/);
  // Lo que ya se había escogido sigue ahí.
  await dice(dicho(p), 'Neblina Con cansancio');
  await tocar('Guardar');
  await dice(dicho(p), /^Neblina Lo marcaste/);
  const [m] = await marcas(p);
  igual([m.viento, m.altura, m.que], [0, 0.5, ['trabajo']]);
});

prueba('lo que se escribe en un buen rato queda en el paraguas; lo de un mal rato, solo en su día', { animo: con() }, async ({ p, tocar, aviso, boton, sinHoja }) => {
  await tocar('Abrir Ánimo');
  await tocar('Paraguas');
  await hoja(p).getByRole('heading', { name: 'Tu paraguas está vacío' }).waitFor();
  igual(await boton('Ver otra').count(), 0);
  await p.keyboard.press('Escape');
  await sinHoja();
  const escribir = async (que) => {
    await tocar('Escribir algo');
    cierto(await p.locator('.a-papel').evaluate((e) => e === document.activeElement), 'el papel no quedó listo para escribir');
    const dice = await texto(hoja(p).locator('.hoja-cabeza p'));
    await p.locator('.a-papel').fill(que);
    await tocar('Listo');
    await sinHoja();
    return dice;
  };
  await llevar(p, A_DESPEJADO);
  igual(await escribir('El tinto en el balcón'), 'Queda en tu paraguas, para cuando llueva.');
  igual(await texto(p.locator('.a-mas .a-escrito')), 'El tinto en el balcón');
  await tocar('Cambiar lo escrito');
  igual(await p.locator('.a-papel').inputValue(), 'El tinto en el balcón');
  await tocar('Listo');
  await sinHoja();
  await tocar('Guardar');
  await aviso('También quedó en tu paraguas');
  await dice(dicho(p), /^Despejado Lo marcaste/);
  await llevar(p, A_LLUVIA);
  igual(await escribir('No dormí nada'), 'Queda en este día, solo para ti.');
  await tocar('Guardar');
  await dice(dicho(p), /^Lluvia Lo marcaste/);

  await tocar('Paraguas');
  await dice(p.locator('.a-hizo-bien'), 'Algo que te hizo bien El tinto en el balcón Hoy, un día despejado');
  igual(await boton('Ver otra').count(), 0);
  await tocar('Guardar algo');
  await p.locator('.a-papel').fill('Llamar a mi mamá');
  await hoja(p).getByRole('button', { name: 'Guardar', exact: true }).tap();
  await aviso('Quedó en tu paraguas');
  const frase = () => texto(p.locator('.a-hizo-bien blockquote'));
  await boton('Ver otra').waitFor();
  // Salen todas antes de repetir.
  const vio = [];
  for (let i = 0; i < 4; i++) {
    vio.push(await frase());
    await tocar('Ver otra');
  }
  igual([vio[0] !== vio[1], vio[0] === vio[2], vio[1] === vio[3]], [true, true, true], `salieron ${vio}`);
  while ((await frase()) !== 'El tinto en el balcón') await tocar('Ver otra');
  await tocar('Sacar esto');
  await aviso('Ya no sale en tu paraguas');
  await dice(p.locator('.a-hizo-bien blockquote'), 'Llamar a mi mamá');
  // Se saca del paraguas, no del día en que se escribió.
  igual((await marcas(p)).map((m) => [m.texto, !!m.fuera]), [['El tinto en el balcón', true], ['No dormí nada', false]]);
  await tocar('Deshacer');
  await boton('Ver otra').waitFor();
  igual((await marcas(p))[0].fuera, undefined);
});

prueba('respirar: seis veces, y la tormenta se va calmando', { animo: soloHoy('tormenta'), antesDeAbrir: (p) => p.clock.install() }, async ({ p, tocar }) => {
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /Si lo necesitas, abre el paraguas\.$/);
  await tocar('Paraguas');
  await tocar('Respirar');
  const letrero = p.locator('.a-respira h2');
  const cuenta = () => p.locator('.a-respira ol').getAttribute('aria-label');
  await dice(letrero, 'Toma aire');
  igual([await cometa(p).getAttribute('data-clima'), await cuenta()], ['tormenta', 'Respiración 1 de 6']);
  await p.clock.runFor(4600);
  await dice(letrero, 'Sopla despacio');
  await p.clock.runFor(6000);
  await dice(letrero, 'Toma aire');
  igual(await cuenta(), 'Respiración 2 de 6');
  await p.clock.runFor(24_000);
  igual(await cometa(p).getAttribute('data-clima'), 'nublado');
  await p.clock.runFor(28_000);
  await dice(letrero, 'Ya escampó');
  igual(await cometa(p).getAttribute('data-clima'), 'despejado');
  await tocar('Otra vez');
  await dice(letrero, 'Toma aire');
  await p.clock.runFor(1500);
  igual(await cometa(p).getAttribute('data-clima'), 'tormenta');
  // Se puede salir en cualquier momento, y respirar no marca nada.
  await tocar('Volver a hoy');
  await dice(dicho(p), /^Tormenta Lo marcaste/);
  igual((await marcas(p)).length, 1);
});

prueba('un día sin marcar se marca de memoria, y lo marcado se corrige o se quita', {
  ...enFecha(VIERNES),
  animo: con(marcaDe('a', '2026-12-22', 'sol'), marcaDe('b', '2026-12-24', 'lluvia', { que: ['descanso'], texto: 'No dormí', viento: 0.13, altura: 0.11 })),
}, async ({ p, tocar, aviso, atras, sinHoja }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  const dias = p.locator('li[data-abierta] .a-dias button');
  await dice(p.locator('.a-semana').first(), 'Esta semana');
  // Hoy no está todavía: su hilera se teje al marcar.
  igual(await Promise.all((await dias.all()).map(texto)), ['Jue 24 Lluvia', 'Mié 23 Sin marcar', 'Mar 22 Sol con viento']);
  await dias.nth(1).tap();
  await dice(hoja(p).locator('.hoja-cabeza'), 'Miércoles, 23 de diciembre');
  await dice(hoja(p).locator('.hoja-cuerpo'), /^Este día no se marcó: quedó en lana sin teñir\./);
  await tocar('Marcar este día');
  await tocar('Guardar');
  await hoja(p).getByText('Escoge cómo estaba tu cielo.').waitFor();
  await tocar('Neblina');
  await hoja(p).getByRole('button', { name: 'Trabajo' }).tap();
  await p.locator('.a-papel').fill('Mucho sueño');
  await tocar('Guardar');
  await aviso('Marcaste el 23 de diciembre');
  await dice(hoja(p).locator('.a-fila'), 'Neblina Trabajo Mucho sueño');
  let m = (await marcas(p))[1];
  igual([m.fecha, m.hora, m.viento, m.altura, m.que, m.texto], ['2026-12-23', '', 0, 0.5, ['trabajo'], 'Mucho sueño']);
  await atras();
  await sinHoja();
  igual(await texto(dias.nth(1)), 'Mié 23 Neblina');

  // Si solo se corrige lo escrito, la cometa queda en el punto exacto donde estaba.
  await dias.nth(0).tap();
  await dice(hoja(p).locator('.a-fila'), /^Lluvia 9:15 a\. m\. Descanso No dormí$/);
  await hoja(p).locator('.a-fila').tap();
  await dice(hoja(p).locator('.hoja-cabeza'), /^Corregir Jueves, 24 de diciembre, 9:15 a\. m\.$/);
  await p.locator('.a-papel').fill('Dormí poquito');
  await tocar('Guardar');
  await aviso('Quedó corregido');
  m = (await marcas(p))[2];
  igual([m.id, m.hora, m.viento, m.altura, m.texto], ['b', '09:15', 0.13, 0.11, 'Dormí poquito']);
  await hoja(p).locator('.a-fila').tap();
  await tocar('Despejado');
  await tocar('Guardar');
  await dice(hoja(p).locator('.a-fila'), /^Despejado/);
  m = (await marcas(p))[2];
  igual([m.viento, m.altura, m.texto], [0, 1, 'Dormí poquito']);
  await hoja(p).locator('.a-fila').tap();
  await tocar('Quitar esta marca');
  await aviso('Se quitó lo que marcaste el 24 de diciembre');
  await dice(hoja(p).locator('.hoja-cuerpo'), /^Este día no se marcó/);
  igual((await marcas(p)).map((x) => x.id === 'b'), [false, false]);
  await tocar('Deshacer');
  await dice(hoja(p).locator('.a-fila'), /^Despejado/);
});

prueba('la ruana del año: lo que va tejido, sus lanas y la imagen para guardar', { ...enFecha(VIERNES), animo: ejemploAnimo(VIERNES) }, async ({ p, tocar, escoger, aviso, atras }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  const dias = new Set((await marcas(p)).map((m) => m.fecha)).size;
  await dice(p.locator('.a-lo-tejido > p').first(), new RegExp(`^Llevas ${dias} días tejidos\\. Lo que más hay son días [a-z ]+\\.$`));
  await dice(p.locator('.a-lo-tejido > p').nth(1), 'Se termina el 19 de febrero de 2027.');
  igual(await p.locator('.a-mes').allTextContents(), ['mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']);
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar como imagen')]);
  igual(bajada.suggestedFilename(), `ruana-${VIERNES}.png`);
  await aviso('Tu ruana quedó en Descargas');
  const imagen = await readFile(await bajada.path());
  igual([imagen.subarray(1, 4).toString(), imagen.readUInt32BE(16), imagen.readUInt32BE(20)], ['PNG', 1080, 1500]);
  // Que la ruana sí haya salido, con sus colores: se mira por la mitad, de abajo hacia arriba.
  const colores = await p.evaluate(async (datos) => {
    const img = new Image();
    img.src = datos;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1500 }).getContext('2d');
    c.drawImage(img, 0, 0);
    return new Set(Array.from({ length: 60 }, (_, i) => c.getImageData(400, 560 + i * 10, 1, 1).data.join())).size;
  }, `data:image/png;base64,${imagen.toString('base64')}`);
  cierto(colores > 25, `la imagen salió con ${colores} colores`);
  await escoger('Semanas');
  igual(await p.locator('.a-semana > span:first-child').evaluateAll((l) => l.slice(0, 4).map((e) => e.textContent)), ['Esta semana', 'La semana pasada', 'Del 7 al 13 de diciembre', 'Del 30 de noviembre al 6 de diciembre']);
  await tocar('La semana pasada');
  igual(await p.locator('li[data-abierta] .a-dias button').count(), 7);
  await atras();
  await dicho(p).waitFor();
});

const horas = (p) => p.getByRole('slider', { name: 'Horas que dormí' });
const enHoras = (p) => horas(p).getAttribute('aria-valuetext');
/** El hilo ya llegó a esa columna y se quedó en la mitad. */
const llego = (p, c) => p.waitForFunction((c) => Math.abs(parseFloat(document.querySelector('.an-horas').style.getPropertyValue('--x')) - ((c + 0.5) * 100) / 6) < 0.6, c);
const enLaRuana = (p) => p.getByRole('heading', { name: 'Ruana', exact: true }).waitFor();

prueba('dormir y mi cielo: se entra por Ruana, el hilo se pasea y el dedo lo lleva por las horas', { ...enFecha(VIERNES), ...ejemploDormirYCielo(VIERNES), ancho: 360, alto: 640 }, async ({ p, tocar, atras }) => {
  const barra = () => p.evaluate(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase());
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  await tocar(/^Dormir y mi cielo/);
  // Abre en la noche más corta y se pasea hasta donde más noches hay de las que llegan a la meta.
  igual((await enHoras(p)).split(':')[0], '4 h o menos');
  await llego(p, 3);
  cierto(/^7 h: (Despejado|Sol con viento)\. \d+ de \d+ días$/.test(await enHoras(p)), await enHoras(p));
  await dice(p.locator('.an-respuesta h2'), 'Con 7 h o más, tu cielo sale más claro');
  const conSieteHoras = await barra();
  const datos = await guardado(p, 'animo');
  igual(await p.locator('.an-mono').count(), datos.marcas.length);
  igual(await p.locator('.an-tira i').count(), datos.marcas.length);

  // El dedo se lleva el hilo; al soltarlo, queda en la mitad de esa hora.
  await horas(p).scrollIntoViewIfNeeded();
  const c = await horas(p).boundingBox();
  const en = (parte) => [c.x + c.width * parte, c.y + 40];
  await arrastrar(p, en(0.6), en(0.27), { ms: 400, pasos: 20 });
  await llego(p, 1);
  cierto((await enHoras(p)).startsWith('5 h: '), await enHoras(p));
  cierto((await barra()) !== conSieteHoras, 'la barra del celular no siguió el cielo');
  // Un toque lo manda a esa hora.
  await p.touchscreen.tap(...en(0.75));
  await llego(p, 4);
  // De arriba hacia abajo rueda la pantalla, y el hilo no se mueve.
  await arrastrar(p, en(0.2), [c.x + c.width * 0.2, c.y - 160], { ms: 250, pasos: 12 });
  cierto((await p.locator('.an').evaluate((e) => e.scrollTop)) > 40, 'la pantalla no rodó');
  await llego(p, 4);
  await horas(p).focus();
  await p.keyboard.press('ArrowLeft');
  await llego(p, 3);

  // Se vuelve a la Ruana, con la flecha y con el «atrás» del celular.
  await tocar('Volver');
  await enLaRuana(p);
  await tocar(/^Dormir y mi cielo/);
  await horas(p).waitFor();
  await atras();
  await enLaRuana(p);
});

prueba('dormir y mi cielo: si no se nota, o si faltan días, lo dice', { ...enFecha(VIERNES), ...ejemploDormirYCielo(VIERNES, { seNota: false }), quieto: true }, async ({ p, tocar }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  await tocar(/^Dormir y mi cielo/);
  await dice(p.locator('.an-respuesta h2'), 'Por ahora no se nota diferencia');
  await sembrar(p, ejemploDormirYCielo(VIERNES, { dias: 9 }));
  await dice(p.locator('.an-respuesta h2'), 'Todavía no se sabe');
  await dice(p.locator('.an-respuesta p').first(), /^Van \d+ días? de 7 h o más y \d+ de menos\. Con 7 de cada uno te digo si se nota\.$/);
});

prueba('dormir y mi cielo: sin Salud no sale, y sin noches lleva a anotarlas y vuelve', { ...enFecha(VIERNES), animo: con(marcaDe('a', VIERNES, 'sol')) }, async ({ p, tocar, boton, atras }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  await enLaRuana(p);
  igual(await boton(/^Dormir y mi cielo/).count(), 0);
  await sembrar(p, { animo: con(marcaDe('a', VIERNES, 'sol')), salud: ejemploSalud(VIERNES, { noches: [] }) });
  await tocar(/^Dormir y mi cielo/);
  await tocar('Anotar cómo dormí');
  await p.getByRole('navigation', { name: 'Secciones de Salud' }).waitFor();
  await atras();
  await dice(p.locator('.an-sin h2'), '¿Se te nota cuando duermes bien?');
  // Con noches y sin un cielo de esos días, lo que falta es marcarlo.
  await sembrar(p, { animo: con(marcaDe('a', '2026-10-01', 'sol')), salud: ejemploSalud(VIERNES) });
  await tocar('Marcar mi cielo');
  await dicho(p).waitFor();
});

prueba('al año la ruana queda lista y empieza otra', { ...enFecha(VIERNES), animo: ejemploAnimo(VIERNES, { hace: 400 }) }, async ({ p, tocar, escoger, boton }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ruana');
  // Va por la segunda, que lleva poco más de un mes.
  await dice(p.locator('.a-cual p'), '20 de noviembre a 25 de diciembre');
  igual([await boton('La ruana siguiente').isDisabled(), await boton('La ruana anterior').isDisabled()], [true, false]);
  await tocar('La ruana anterior');
  await dice(p.locator('.a-cual p'), '20 de noviembre de 2025 a 19 de noviembre');
  await escoger('Año');
  await dice(p.locator('.a-lo-tejido > p').first(), /^Quedó lista, con 3\d\d días tejidos\./);
  igual(await p.getByText('Se termina el').count(), 0);
  igual(await boton('La ruana anterior').isDisabled(), true);
});

prueba('con la cortina cerrada, en Inicio nadie ve cómo está el cielo', { animo: soloHoy('tormenta') }, async ({ p, tocar }) => {
  const tapar = p.getByRole('switch', { name: 'Tapar mi cielo en Inicio' });
  await dice(suCelda(p), 'Ánimo Tormenta');
  await tocar('Abrir Ánimo');
  await tapar.tap();
  await tocar('Volver a Inicio');
  await dice(suCelda(p), 'Ánimo Con cortina');
  igual((await guardado(p, 'animo')).cortina, true);
  await p.reload();
  await dice(suCelda(p), 'Ánimo Con cortina');
  // Las dos telas tapan toda la ventanita, del palo hacia abajo.
  const [vidrio, izquierda, derecha] = await p.evaluate(() => ['.a-ventanita', '.a-cortina', '.a-cortina + .a-cortina'].map((x) => { const r = document.querySelector(x).getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }));
  cierto(izquierda[0] <= vidrio[0] && izquierda[1] >= derecha[0] && derecha[1] >= vidrio[1], `queda una rendija: ${izquierda} y ${derecha} en ${vidrio}`);
  cierto(izquierda[2] <= vidrio[2] + 6 && izquierda[3] >= vidrio[3] - 6, 'la cortina no llega hasta abajo');
  // Tampoco lo dice el lector de pantalla.
  cierto(!/tormenta/i.test(await suCelda(p).ariaSnapshot()), 'la cortina no tapa lo que se oye');
  // Adentro sí se ve, y ahí mismo se abre.
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /^Tormenta/);
  igual(await tapar.isChecked(), true);
  await tapar.tap();
  await tocar('Volver a Inicio');
  await dice(suCelda(p), 'Ánimo Tormenta');
});

prueba('si van varios días duros, sugiere contarle a alguien', { ...enFecha(VIERNES), animo: con(...[21, 22, 23, 24, 25].map((n) => marcaDe(`d${n}`, `2026-12-${n}`, n % 2 ? 'lluvia' : 'tormenta'))) }, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Ánimo');
  await dice(dicho(p), 'Lluvia Lo marcaste a las 9:15 a. m. Van varios días duros. Cuéntale a alguien de confianza cómo estás.');
  await llevar(p, A_SOL);
  await tocar('Guardar');
  await aviso('Guardado');
  await dice(dicho(p), /^Sol con viento .* Si cambia, mueve la cometa\.$/);
});

prueba('si la app quedó abierta desde anoche, amanece y hoy está por marcar', {
  animo: ejemploAnimo(VIERNES),
  antesDeAbrir: (p) => p.clock.install({ time: new Date(`${VIERNES}T21:30:00-05:00`) }),
}, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Ánimo');
  await dice(dicho(p), /^Sol con viento/);
  igual(await p.locator('.a-cielo[data-noche]').count(), 1);
  await p.clock.pauseAt(new Date('2026-12-26T07:00:00-05:00'));
  await p.clock.runFor(61_000);
  await p.clock.resume();
  await dice(dicho(p), '¿Cómo está tu cielo? Mueve la cometa con el dedo.');
  igual(await p.locator('.a-cielo[data-noche]').count(), 0);
  await llevar(p, A_DESPEJADO);
  await tocar('Guardar');
  await aviso('Guardado');
  igual((await marcas(p)).at(-1).fecha, '2026-12-26');
});

prueba('la barra de arriba del celular va del color del cielo', { animo: soloHoy('sol') }, async ({ p, tocar }) => {
  const barra = () => p.evaluate(() => document.querySelector('meta[name="theme-color"]').content.toLowerCase());
  const enInicio = await barra();
  await tocar('Abrir Ánimo');
  const conSol = await barra();
  await llevar(p, A_TORMENTA);
  const conTormenta = await barra();
  await tocar('Dejarlo sin guardar');
  await dice(dicho(p), /^Sol con viento/);
  igual(await barra(), conSol);
  await tocar('Ruana');
  const enRuana = await barra();
  igual(new Set([enInicio, conSol, conTormenta, enRuana]).size, 4);
  await tocar('Volver a hoy');
  await tocar('Volver a Inicio');
  igual(await barra(), enInicio);
});

prueba('lo de otro celular se junta sin repetir nada', { ...enFecha(VIERNES), animo: ejemploAnimo(VIERNES) }, async ({ p, tocar }) => {
  const eran = await marcas(p);
  await tocar('Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  const copia = JSON.parse(await readFile(await bajada.path(), 'utf8'));
  const suyo = copia.datos.animo;
  suyo.marcas.push(marcaDe('otra', sumarDias(VIERNES, -3), 'neblina', { hora: '22:10', texto: 'Desde el otro celular' }));
  suyo.marcas[0].texto = 'Esto no reemplaza lo de aquí';
  suyo.cosas.push({ id: 'co-otra', fecha: VIERNES, texto: 'El mar' });
  await tocar('Escoger un archivo');
  await p.locator('input[type=file]').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(copia)) });
  await p.getByText('1 marca de ánimo y 1 cosa para el paraguas').waitFor();
  await tocar('Agregar lo que falta');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const quedo = await guardado(p, 'animo');
  igual(quedo.marcas.filter((m) => m.id !== 'otra'), eran);
  igual(quedo.marcas.filter((m) => m.fecha === sumarDias(VIERNES, -3)).at(-1).id, 'otra');
  igual(quedo.cosas.map((c) => c.texto), ['Llamar a mi mamá a cualquier hora', 'El mar']);
});

const escritos = async (p) => ((await guardado(p, 'animo')).escritos ?? []).map((e) => [e.id, e.texto]);
const papel = (p) => p.getByLabel('Lo que quieras contar');
/** Sigue escribiendo donde iba. */
const seguir = async (p, t) => {
  await papel(p).press('Control+End');
  await p.keyboard.type(t);
};
const quedo = (p) => p.getByText('Guardado', { exact: true }).waitFor();
/** Espera a que en el celular haya quedado eso, sin decir nada en pantalla. */
async function hastaQue(p, esperado) {
  const limite = Date.now() + 3000;
  while (JSON.stringify(await escritos(p)) !== JSON.stringify(esperado)) {
    if (Date.now() > limite) igual(await escritos(p), esperado);
    await p.waitForTimeout(40);
  }
}

prueba('el diario: la hoja de hoy ya trae lo marcado, se escribe y se guarda sola', { ...enFecha(VIERNES), animo: con(marcaDe('a', VIERNES, 'neblina', { hora: '07:40', texto: 'Dormí poco' })) }, async ({ p, tocar, atras }) => {
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  await dice(p.locator('.ad-hoja h2'), 'Viernes, 25 de diciembre');
  await dice(p.locator('.ad-marcas'), 'Neblina 7:40 a. m. Dormí poco');
  await p.getByText('Una hoja por cada día').waitFor();
  await papel(p).tap();
  await seguir(p, 'Hoy subimos ');
  await quedo(p);
  igual(await escritos(p), [[VIERNES, 'Hoy subimos ']]);
  igual((await guardado(p, 'animo')).version, 2);
  // Lo que se estaba escribiendo sigue igual: el cursor no se corre ni se pierde el espacio.
  await seguir(p, 'al cerro');
  igual(await papel(p).inputValue(), 'Hoy subimos al cerro');
  // Si se sale de una vez, sin esperar, también queda.
  await atras();
  await dice(dicho(p), /^Neblina/);
  await hastaQue(p, [[VIERNES, 'Hoy subimos al cerro']]);
  await tocar('Diario');
  igual(await papel(p).inputValue(), 'Hoy subimos al cerro');
  // Y si se pasa a otra app.
  await seguir(p, '!');
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await p.waitForTimeout(150);
  igual(await escritos(p), [[VIERNES, 'Hoy subimos al cerro!']]);
  // Una marca se corrige desde la hoja.
  await tocar(/^Neblina 7:40/);
  await hoja(p).getByRole('heading', { name: 'Corregir' }).waitFor();
});

prueba('el diario: si se borra toda la hoja, se puede deshacer', { ...enFecha(VIERNES), animo: { ...con(), version: 2, escritos: [{ id: VIERNES, texto: 'Algo largo' }] } }, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  await seguir(p, ', y más');
  await quedo(p);
  await papel(p).fill('');
  await aviso('La hoja quedó en blanco');
  igual([await escritos(p), (await guardado(p, 'animo')).version], [[], 1]);
  await tocar('Deshacer');
  await aviso('Listo, quedó como estaba');
  igual(await papel(p).inputValue(), 'Algo largo, y más');
  igual(await escritos(p), [[VIERNES, 'Algo largo, y más']]);
});

prueba('el diario: si no se pudo guardar, lo dice y lo escrito sigue ahí', { ...enFecha(VIERNES), animo: con(marcaDe('a', VIERNES, 'sol')), permitirErrores: true }, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  await p.evaluate(() => {
    window.poner = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('lleno', 'QuotaExceededError');
    };
  });
  await papel(p).fill('No me pierdas');
  await aviso(/no tiene espacio/);
  await tocar('Hoy');
  await tocar('Diario');
  igual(await papel(p).inputValue(), 'No me pierdas');
  await p.evaluate(() => (IDBObjectStore.prototype.put = window.poner));
  await seguir(p, '.');
  await quedo(p);
  igual(await escritos(p), [[VIERNES, 'No me pierdas.']]);
});

prueba('el diario: todas las hojas, buscar, otro mes, y «atrás» un paso a la vez', {
  ...enFecha(VIERNES),
  animo: { ...ejemploAnimo(VIERNES), version: 2, escritos: [{ id: '2026-11-22', texto: 'Almuerzo donde mi mamá' }, { id: '2026-12-24', texto: 'Canté con Andrés' }] },
}, async ({ p, tocar, atras, boton }) => {
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  await tocar('Buscar y ver todas las hojas');
  await dice(p.locator('.ad-mes h2'), 'Diciembre de 2026');
  await dice(p.locator('.ad-lista'), 'Jueves, 24 Canté con Andrés');
  cierto(await boton('El mes siguiente').isDisabled(), 'deja ir al futuro');
  const caja = p.getByLabel('Buscar en el diario');
  await caja.fill('cante');
  await dice(p.locator('.ad-cuantas'), 'Está en 1 día');
  await dice(p.locator('.ad-lista mark'), 'Canté');
  await caja.fill('zzz');
  await dice(p.locator('.ad-cuantas'), 'Ninguna hoja dice «zzz».');
  await caja.fill('');
  await tocar('El mes anterior');
  await dice(p.locator('.ad-lista'), 'Domingo, 22 Almuerzo donde mi mamá');
  await tocar('Lunes, 23 de noviembre');
  await dice(p.locator('.ad-hoja h2'), 'Lunes, 23 de noviembre');
  igual(await p.locator('.ad-semana button').count(), 7);
  await tocar('Domingo, 22 de noviembre, con algo escrito');
  igual(await papel(p).inputValue(), 'Almuerzo donde mi mamá');
  // «Atrás» en todas las hojas vuelve a la hoja; en la hoja, a la cometa; y ahí, a Inicio.
  await tocar('Buscar y ver todas las hojas');
  await dice(p.locator('.ad-mes h2'), 'Noviembre de 2026');
  await atras();
  await dice(p.locator('.ad-hoja h2'), 'Domingo, 22 de noviembre');
  await atras();
  await dicho(p).waitFor();
  await atras();
  await suCelda(p).waitFor();
});

prueba('el diario: una frase pasa al paraguas solo si se escoge', { ...enFecha(VIERNES), animo: { ...con(), version: 2, escritos: [{ id: '2026-12-24', texto: `Subimos despacio. Nos reímos mucho. ${'Una larga '.repeat(30)}.` }] } }, async ({ p, tocar, aviso, boton, sinHoja }) => {
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  igual(await boton('Guardar frase').count(), 0, 'sin nada escrito no hay frases');
  await tocar('Jueves, 24 de diciembre, con algo escrito');
  await tocar('Guardar frase');
  cierto(await boton('Guardar').isDisabled(), 'deja guardar sin escoger');
  await tocar(/^Una larga/);
  await hoja(p).getByRole('alert').waitFor();
  cierto(await boton('Guardar').isDisabled(), 'deja guardar una muy larga');
  await tocar(/^Una larga/);
  await tocar('Nos reímos mucho.');
  await tocar('Guardar');
  await aviso('Quedó en tu paraguas');
  await sinHoja();
  igual((await guardado(p, 'animo')).cosas.map((c) => [c.fecha, c.texto]), [['2026-12-24', 'Nos reímos mucho.']]);
  await tocar('Paraguas');
  await dice(hoja(p).locator('blockquote'), 'Nos reímos mucho.');
  await dice(hoja(p).locator('.a-hizo-bien .suave'), 'Lo guardaste el 24 de diciembre');
});

prueba('el diario: la pregunta se queda con su respuesta, y en un día duro son otras', { ...enFecha(VIERNES), ancho: 320, alto: 568, tema: 'dark', animo: con(marcaDe('a', '2026-12-24', 'tormenta')) }, async ({ p, tocar, atras }) => {
  // Salen al azar: se lee cuál tocó.
  const cual = () => texto(p.locator('.ad-pregunta').last());
  const foto = (n) => process.env.FOTOS && p.waitForTimeout(400).then(() => p.screenshot({ path: `${process.env.FOTOS}/${n}.png` }));
  const activo = () => p.evaluate(() => document.activeElement.getAttribute('aria-label'));
  await tocar('Abrir Ánimo');
  await tocar('Diario');
  await tocar('Dame una pregunta');
  const primera = await cual();
  cierto(PREGUNTAS.normal.includes(primera), `no es de un día normal: ${primera}`);
  igual(await activo(), primera, 'no quedó listo para escribir');
  // Sin contestar, se cambia por otra. Y no se guarda.
  await tocar('Otra pregunta');
  const quien = await cual();
  igual(await p.locator('.ad-pregunta').count(), 1);
  cierto(quien !== primera, 'salió la misma');
  await p.waitForTimeout(700);
  igual(await escritos(p), []);
  await dice(p.locator('.ad-pregunta'), quien);
  await p.keyboard.type('Con mi mamá');
  await quedo(p);
  igual(await escritos(p), [[VIERNES, `${quien}\nCon mi mamá`]]);
  await foto('pregunta');
  // Se sale y se vuelve: siguen las dos.
  await atras();
  await tocar('Diario');
  await dice(p.locator('.ad-pregunta'), quien);
  igual(await p.getByLabel(quien).inputValue(), 'Con mi mamá');
  // Ya contestada, la otra va debajo y no la reemplaza.
  await tocar('Otra pregunta');
  const distinto = await cual();
  cierto(![primera, quien].includes(distinto), 'repitió una que ya había salido');
  igual(await activo(), distinto);
  await p.keyboard.type('La lluvia');
  await quedo(p);
  // Van seguidas, sin un hueco entre las dos.
  const [una, dos] = [await p.getByLabel(quien).boundingBox(), await p.locator('.ad-pregunta').last().boundingBox()];
  cierto(una.height < 40 && dos.y - una.y - una.height < 40, `quedó un hueco: ${una.height} de alto`);
  await foto('dos-preguntas');
  igual(await escritos(p), [[VIERNES, `${quien}\nCon mi mamá\n${distinto}\nLa lluvia`]]);
  // Al borrar una respuesta se va con su pregunta.
  await p.getByLabel(quien).fill('');
  await quedo(p);
  igual(await escritos(p), [[VIERNES, `${distinto}\nLa lluvia`]]);
  await p.getByLabel(quien).fill('Con Andrés');
  await quedo(p);
  await tocar('Guardar frase');
  igual(await p.locator('.ad-frases li').allInnerTexts(), ['Con Andrés', 'La lluvia']);
  await atras();
  await tocar('Buscar y ver todas las hojas');
  await dice(p.locator('.ad-lista'), `Hoy ${quien} Con Andrés ${distinto} La lluvia`);
  await foto('todas');
  await atras();
  await tocar('Jueves, 24 de diciembre');
  igual(await p.locator('.ad-pregunta').count(), 0);
  await tocar('Dame una pregunta');
  cierto(PREGUNTAS.duro.includes(await cual()), `no es de un día duro: ${await cual()}`);
});

prueba('ayer sin marcar: se marca desde Hoy, y cualquier otro día, desde su hoja del diario', { ...enFecha(VIERNES), animo: con(marcaDe('a', '2026-12-21', 'sol'), marcaDe('b', '2026-12-23', 'lluvia')) }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  await tocar('Abrir Ánimo');
  const deAyer = p.getByRole('button', { name: 'Marcar mi cielo de ayer' });
  // Mientras se marca hoy no estorba, y después sigue ahí.
  await deAyer.waitFor();
  await llevar(p, A_SOL);
  await deAyer.waitFor({ state: 'hidden' });
  await tocar('Guardar');
  await aviso('Guardado');
  await deAyer.tap();
  await dice(hoja(p).locator('.hoja-cabeza'), 'Marcar este día Jueves, 24 de diciembre');
  await tocar('Despejado');
  await hoja(p).getByRole('button', { name: 'Guardar', exact: true }).tap();
  await aviso('Marcaste el 24 de diciembre');
  await sinHoja();
  await deAyer.waitFor({ state: 'hidden' });
  igual((await marcas(p)).map((m) => [m.fecha, m.hora === '']), [['2026-12-21', false], ['2026-12-23', false], ['2026-12-24', true], [VIERNES, false]]);
  // Lo de hoy no cambió.
  await dice(dicho(p), /^Sol con viento/);

  await tocar('Diario');
  const deEse = p.getByRole('button', { name: 'Marcar mi cielo de ese día' });
  igual(await deEse.count(), 0, 'hoy se marca con la cometa');
  await tocar('Martes, 22 de diciembre');
  await deEse.tap();
  await tocar('Neblina');
  await tocar('Guardar');
  await aviso('Marcaste el 22 de diciembre');
  await sinHoja();
  await dice(p.locator('.ad-marcas'), 'Neblina');
  igual(await deEse.count(), 0);
  await tocar('Lunes, 21 de diciembre');
  igual(await deEse.count(), 0, 'ya estaba marcado');
});

prueba('a quien apenas empieza no se le dice que le faltó ayer', { ...enFecha(VIERNES), animo: con(marcaDe('a', VIERNES, 'sol')) }, async ({ p, tocar }) => {
  await tocar('Abrir Ánimo');
  await p.getByText('Tapar mi cielo en Inicio').waitFor();
  cierto(!(await p.getByText('Marcar mi cielo de ayer').isVisible()), 'le dice que le faltó ayer');
});

await correr();
