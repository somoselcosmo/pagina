/* Hábitos en un celular simulado: sembrar, marcar, las rachas, el jardín, y lo que mira en Alimentación y en Finanzas. */
import { readFile } from 'node:fs/promises';
import { sumarDias } from '../../src/base/fechas.ts';
import { ejemplo, ejemploComida, ejemploHabitos, ejemploHuecos, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, celda, cierto, correr, dice, enFecha, guardado, HOY, igual, paraHoy, prueba, saltarInstrucciones, sembrar, texto } from './ayuda.mjs';

const habitos = (como) => ejemploHabitos(HOY, { como });
const comida = ejemploComida(HOY, ALIMENTOS);
const lista = async (p) => (await guardado(p, 'habitos')).habitos;
const suyo = async (p, nombre) => (await lista(p)).find((h) => h.nombre === nombre);
const campo = (p) => p.getByRole('textbox', { name: 'Qué quieres hacer' });
const renglon = (p, nombre) => p.locator('.h-renglon').filter({ hasText: nombre });
const marca = (p, nombre) => renglon(p, nombre).locator('.h-marca');
const frente = (p) => p.locator('.h-frente-texto');
/** La de hoy. Los primeros días del mes, más abajo está también la matera del mes pasado. */
const flor = (p, id) => p.locator(`.contenido .f-flor[data-flor="${id}"]`).first();
const TODOS = [0, 1, 2, 3, 4, 5, 6];

/** Un día fijo, con sus datos: un viernes, para que en la semana haya días de antes. */
const VIERNES = '2026-12-25';

prueba('la primera vez: se descarga, se siembra uno con un toque y se marca', {}, async ({ p, descargar, tocar, aviso, sinHoja, boton }) => {
  await descargar('Hábitos');
  const suCelda = celda(p, 'habitos');
  await dice(suCelda, 'Hábitos Nada aún');
  await tocar('Abrir Hábitos');
  await saltarInstrucciones(p);
  await p.getByRole('heading', { name: 'Siembra tu primer hábito' }).waitFor();
  // Sin Finanzas agregada, no propone lo de Finanzas.
  igual(await boton('Anotar mis gastos').count(), 0);
  await tocar('Tender la cama');
  // Ya va escrito: no se abre el teclado.
  igual(await campo(p).inputValue(), 'Tender la cama');
  cierto(!(await campo(p).evaluate((e) => e === document.activeElement)), 'abrió el teclado sin que se necesite');
  await dice(p.locator('.h-queda'), 'Tender la cama Todos los días, por la mañana');
  await tocar('Sembrar');
  await sinHoja();
  await dice(frente(p), 'Hoy llevas 0 de 1 Falta Tender la cama.');
  igual(await marca(p, 'Tender la cama').getAttribute('aria-checked'), 'false');
  await marca(p, 'Tender la cama').tap();
  await dice(frente(p), /^¡Todo listo por hoy! Tu matera está florecida y /);
  igual(await marca(p, 'Tender la cama').getAttribute('aria-checked'), 'true');
  await p.locator('.matera[data-cara=feliz] :is(.f-colibri, .f-luz)').first().waitFor();
  const [h] = await lista(p);
  igual([h.nombre, h.rato, h.planes, h.hechos], ['Tender la cama', 'manana', [{ desde: HOY, dias: TODOS, veces: 0, meta: 1 }], { [HOY]: 1 }]);
  await tocar('Volver a Inicio');
  await dice(suCelda, 'Hábitos 1 de 1');
});

prueba('se escribe como se dice, se ve cómo va a quedar, y lo que se toca manda', { habitos: habitos('nada') }, async ({ p, tocar, boton, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  cierto(await campo(p).evaluate((e) => e === document.activeElement), 'el campo no quedó listo para escribir');
  igual(await boton('Sembrar').isDisabled(), true);
  const queda = p.locator('.h-queda');
  for (const [escrito, esperado] of [
    ['leer 20 minutos de noche', 'Leer 20 minutos Todos los días, de noche'],
    ['llamar a mi mamá los domingos', 'Llamar a mi mamá Los domingos'],
    ['ir al gimnasio 3 veces por semana', 'Ir al gimnasio 3 veces por semana'],
    ['tomar 6 vasos de agua', 'Tomar agua Todos los días, 6 vasos'],
    ['trotar de lunes a viernes por la mañana', 'Trotar De lunes a viernes, por la mañana'],
  ]) {
    await campo(p).fill(escrito);
    await dice(queda, esperado);
  }
  igual(await boton('Escoger días').getAttribute('aria-pressed'), 'true');
  igual(await p.getByRole('group', { name: 'Qué días' }).locator('[aria-pressed=true]').count(), 5);
  await tocar('viernes');
  await dice(queda, 'Trotar Lunes, martes, miércoles y jueves, por la mañana');
  await tocar('Noche');
  await dice(queda, 'Trotar Lunes, martes, miércoles y jueves, de noche');
  await tocar('Más veces');
  await dice(queda, 'Trotar Lunes, martes, miércoles y jueves, de noche, 2 veces');
  await tocar('Menos veces');
  igual(await boton('Menos veces').isDisabled(), true);
  // El último día no se deja quitar: sin días no hay hábito.
  for (const d of ['martes', 'miércoles', 'jueves', 'lunes']) await tocar(d);
  await dice(queda, 'Trotar Los lunes, de noche');
  await tocar('Unas veces por semana');
  await dice(queda, 'Trotar 3 veces por semana, de noche');
  await tocar('Más veces por semana');
  await p.getByRole('group', { name: 'Su flor' }).getByRole('button').nth(2).tap();
  // Aunque se siga escribiendo, lo escogido se queda.
  await campo(p).fill('trotar en el parque de lunes a viernes');
  await dice(queda, 'Trotar en el parque 4 veces por semana, de noche');
  await campo(p).press('Enter');
  await sinHoja();
  const [h] = await lista(p);
  igual([h.nombre, h.rato, h.forma, h.color, h.solo, h.planes], ['Trotar en el parque', 'noche', 'sol', 'dorado', 'ejercicio', [{ desde: HOY, dias: [], veces: 4, meta: 1 }]]);
  // El que sigue propone una flor de otro color.
  await tocar('Nuevo');
  await campo(p).fill('meditar');
  igual(await p.locator('.h-queda .h-redondel').getAttribute('data-color'), 'rosado');
});

prueba('dos toques seguidos siembran uno solo, y lo que se quita se puede deshacer', { habitos: habitos('nada') }, async ({ p, tocar, sinHoja, aviso, boton }) => {
  const tresVeces = (n) => boton(n).evaluate((b) => (b.click(), b.click(), b.click()));
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await campo(p).fill('meditar');
  await tresVeces('Sembrar');
  await sinHoja();
  await p.waitForTimeout(150);
  igual((await lista(p)).map((h) => h.nombre), ['Meditar']);
  await tocar('Ver Meditar');
  await tocar('Cambiar');
  await tresVeces('Quitar este hábito');
  await aviso('Quitaste Meditar');
  igual(await lista(p), []);
  await boton('Deshacer').tap();
  await dice(frente(p), 'Hoy llevas 0 de 1 Falta Meditar.');
});

prueba('el dibujo se puede escoger: manda sobre el del nombre, y se vuelve al automático', { habitos: habitos('nada') }, async ({ p, tocar, boton, sinHoja }) => {
  const dibujo = () => p.locator('.hoja .h-su-dibujo .h-aro-icono').innerHTML();
  const dibujos = p.getByRole('group', { name: 'Su dibujo' });
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await campo(p).fill('Lo que no conoce');
  const flor = await dibujo();
  await campo(p).fill('Sérum de noche');
  const frasco = await dibujo();
  cierto(flor !== frasco, 'no reconoció el sérum');
  await campo(p).fill('Lo que no conoce');
  await tocar('Cambiar el dibujo');
  if (process.env.FOTOS) await p.waitForTimeout(500).then(() => p.screenshot({ path: `${process.env.FOTOS}/dibujos.png` }));
  await dibujos.getByRole('button', { name: 'Frasco' }).tap();
  igual(await dibujos.count(), 0);
  igual(await dibujo(), frasco);
  // Sigue ahí aunque cambie el nombre.
  await campo(p).fill('Ducharme');
  igual(await dibujo(), frasco);
  await tocar('Sembrar');
  await sinHoja();
  igual((await lista(p))[0].icono, 'frasco');
  igual(await marca(p, 'Ducharme').locator('.h-aro-icono').innerHTML(), frasco);
  await tocar('Ver Ducharme');
  await tocar('Cambiar');
  await tocar('Cambiar el dibujo');
  igual(await dibujos.getByRole('button', { name: 'Frasco' }).getAttribute('aria-pressed'), 'true');
  if (process.env.FOTOS) await p.waitForTimeout(500).then(() => p.screenshot({ path: `${process.env.FOTOS}/cambiar.png` }));
  await boton('Automático, según el nombre').tap();
  cierto((await dibujo()) !== frasco, 'no volvió al del nombre');
  await tocar('Guardar');
  await p.waitForTimeout(150);
  igual((await lista(p))[0].icono, undefined);
});

prueba('un toque lo marca y otro lo devuelve: la flor se abre, la matera se llena y la semana cambia', { habitos: habitos('hoy') }, async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  await dice(frente(p), 'Hoy llevas 3 de 5 Faltan Tomar agua y Leer 20 minutos.');
  // Lo de la mañana ya estaba completo: sale recogido, en un renglón.
  await dice(p.locator('.h-recogido'), 'Mañana 2 de 2');
  igual(await p.locator('.h-grupo h2').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim())), ['Durante el día 1 de 2', 'Noche 0 de 1']);
  await dice(marca(p, 'Leer 20 minutos'), 'Leer 20 minutos Racha de 12 días');
  igual(await flor(p, 'ha-4').getAttribute('class'), 'f-flor capullo');
  const alto = () => frente(p).evaluate((e) => e.offsetHeight);
  const antes = await alto();
  await marca(p, 'Leer 20 minutos').tap();
  await p.locator('.h-volando').waitFor(); // la flor va volando a su tallo
  await dice(frente(p), 'Hoy llevas 4 de 5 Falta Tomar agua.');
  await dice(marca(p, 'Leer 20 minutos'), 'Leer 20 minutos Racha de 13 días');
  igual(await flor(p, 'ha-4').getAttribute('class'), 'f-flor abierta');
  await dice(p.locator('.h-grupo h2').last(), 'Noche 1 de 1');
  igual(await alto(), antes, 'el texto se encogió y corrió lo demás');
  await p.locator('.h-volando').waitFor({ state: 'detached' });
  igual((await suyo(p, 'Leer 20 minutos')).hechos[HOY], 1);
  const hoyEnLaSemana = p.locator('.h-semana [aria-pressed=true]');
  igual(await hoyEnLaSemana.getAttribute('aria-label').then((t) => t.replace(/^\S+ /, '')), '4 de 5');
  await marca(p, 'Leer 20 minutos').tap();
  await dice(frente(p), 'Hoy llevas 3 de 5 Faltan Tomar agua y Leer 20 minutos.');
  igual((await suyo(p, 'Leer 20 minutos')).hechos[HOY], undefined);
  // Se abre lo recogido, y ahí también se marca.
  await p.locator('.h-recogido').tap();
  await marca(p, 'Tender la cama').tap();
  await dice(frente(p), /^Hoy llevas 2 de 5/);
  igual(await renglon(p, 'Tender la cama').count(), 1);
});

prueba('lo que va por veces suma de a uno, y al completar se abre', { habitos: habitos('nada') }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await campo(p).fill('cepillarme los dientes 3 veces al día');
  await tocar('Sembrar');
  await sinHoja();
  const mio = marca(p, 'Cepillarme');
  await dice(mio, 'Cepillarme los dientes 0 de 3 veces');
  igual(await mio.getAttribute('aria-label'), 'Sumar uno a Cepillarme los dientes: 0 de 3 veces');
  await mio.tap();
  await mio.tap();
  await dice(mio, 'Cepillarme los dientes 2 de 3 veces');
  await dice(frente(p), /^Hoy llevas 0 de 1/);
  await mio.tap();
  await dice(frente(p), /^¡Todo listo por hoy!/);
  // De ahí en adelante, un toque devuelve el último.
  await mio.tap();
  await dice(mio, 'Cepillarme los dientes 2 de 3 veces');
  await p.getByRole('button', { name: 'Ver Cepillarme los dientes' }).tap();
  await dice(p.locator('.hoja .h-contar p'), '2 de 3 veces hoy');
  // Aunque los toques vayan muy seguidos, cuentan todos.
  await p.getByRole('button', { name: 'Quitar uno', exact: true }).evaluate((b) => (b.click(), b.click()));
  await dice(p.locator('.hoja .h-contar p'), '0 de 3 veces hoy');
  igual(await p.getByRole('button', { name: 'Quitar uno', exact: true }).isDisabled(), true);
  await p.getByRole('button', { name: 'Sumar uno', exact: true }).evaluate((b) => (b.click(), b.click(), b.click(), b.click()));
  await dice(p.locator('.hoja .h-contar p'), '4 de 3 veces hoy');
});

prueba('el agua sale en Alimentación solo si se siembra aquí, y los vasos son los mismos en los dos', { comida, habitos: habitos('nada') }, async ({ p, tocar, boton, sinHoja }) => {
  const mas = boton('Agregar un vaso de agua de 250 ml');
  const enAlimentacion = async () => (await guardado(p, 'alimentacion')).agua[HOY] / 250;
  const enInicio = p.locator('.lo-de-hoy');
  const abrirla = async () => {
    await tocar('Abrir Alimentación');
    await p.locator('#root .resumen').waitFor();
  };
  // Sin el hábito, el agua no sale en ninguna parte, y los ajustes dicen cómo ponerla.
  cierto(!(await enInicio.getByRole('button', { name: /^Tomar agua/ }).count()), 'el agua sale en Inicio sin el hábito');
  await abrirla();
  igual([await mas.count(), await p.locator('#root .agua').count()], [0, 0]);
  await p.locator('#root nav').getByRole('button', { name: 'Ajustes', exact: true }).tap();
  await dice(p.locator('section', { has: p.locator('#titulo-agua-de-habitos') }), /^Agua Sin activar Siembra «Tomar agua» en Hábitos/);
  igual(await boton(/^Meta de agua/).count(), 0);
  await p.goBack();
  await p.goBack();

  await tocar('Abrir Hábitos');
  await tocar('Tomar agua');
  igual(await p.getByRole('switch', { name: /Marcarla también en Alimentación/ }).isChecked(), true);
  await tocar('Sembrar');
  await sinHoja();
  const vasos = comida.agua[HOY] / 250;
  await dice(marca(p, 'Tomar agua'), `Tomar agua ${vasos} de 8 vasos`);
  // Lo que se toca aquí queda allá, aunque los toques vayan seguidos.
  await marca(p, 'Tomar agua').evaluate((b) => (b.click(), b.click()));
  await dice(marca(p, 'Tomar agua'), `Tomar agua ${vasos + 2} de 8 vasos`);
  igual([await enAlimentacion(), (await suyo(p, 'Tomar agua')).hechos], [vasos + 2, {}]);
  await tocar('Volver a Inicio');
  igual(await enInicio.getByRole('button', { name: `Tomar agua: ${vasos + 2} de 8. Sumar uno` }).count(), 1, 'Inicio no dice los mismos vasos');

  // Y lo que se toca allá queda aquí.
  await abrirla();
  await dice(p.locator('#root .agua p'), new RegExp(`${vasos + 2} de 8 vasos`));
  if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/alimentacion.png` });
  await tocar('Agregar un vaso de agua de 250 ml');
  await dice(p.locator('#root .agua p'), /8 de 8 vasos/);
  await p.goBack();
  await tocar('Abrir Hábitos');
  await dice(frente(p), /^¡Todo listo por hoy!/);
  if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/habitos.png` });
  // Completo, también se devuelve aquí.
  await p.locator('.h-recogido').tap();
  await marca(p, 'Tomar agua').tap();
  await dice(marca(p, 'Tomar agua'), 'Tomar agua 7 de 8 vasos');
  igual(await enAlimentacion(), 7);
  await tocar('Ver Tomar agua');
  await p.getByRole('button', { name: 'Quitar uno', exact: true }).tap();
  await dice(p.locator('.hoja .h-contar p'), '6 de 8 vasos hoy');
  igual(await enAlimentacion(), 6);

  // En pausa deja de salir allá. Los vasos siguen guardados.
  await tocar('Pausar');
  await p.keyboard.press('Escape');
  await sinHoja();
  await tocar('Volver a Inicio');
  await abrirla();
  igual([await mas.count(), await enAlimentacion()], [0, 6]);
});

prueba('sin Alimentación, el agua se marca solo en Hábitos', { habitos: habitos('nada') }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Tomar agua');
  igual(await p.getByRole('switch').count(), 0);
  await tocar('Sembrar');
  await sinHoja();
  await marca(p, 'Tomar agua').tap();
  await dice(marca(p, 'Tomar agua'), 'Tomar agua 1 de 8 vasos');
  igual([(await suyo(p, 'Tomar agua')).hechos, await guardado(p, 'alimentacion')], [{ [HOY]: 1 }, undefined]);
});

prueba('anotar en Finanzas marca el día, también si se ve desde Inicio', { datos: { ...ejemplo(HOY), movimientos: [] }, habitos: habitos('nada') }, async ({ p, tocar, teclear, sinHoja, aviso }) => {
  await tocar('Abrir Hábitos');
  await tocar('Anotar mis gastos');
  await tocar('Sembrar');
  await sinHoja();
  await dice(marca(p, 'Anotar mis gastos'), 'Anotar mis gastos Se marca solo cuando anotes algo en Finanzas');
  await tocar('Volver a Inicio');
  const suCelda = celda(p, 'habitos');
  await dice(suCelda, 'Hábitos 0 de 1');
  await tocar('Anotar');
  await tocar('Un gasto');
  await teclear('45000');
  await p.getByRole('group', { name: 'Categoría' }).getByRole('button').first().tap();
  await tocar('Anotar gasto');
  await sinHoja();
  await tocar('Volver a Inicio');
  await dice(suCelda, 'Hábitos 1 de 1');
  await p.getByRole('checkbox', { name: 'Anotar mis gastos' }).tap();
  await aviso('Este se marcó solo');
  await p.waitForTimeout(100);
  igual((await suyo(p, 'Anotar mis gastos')).vistos, { [HOY]: 1 });
});

prueba('desde Inicio se marca sin entrar, y si son muchos salen primero los que faltan', { habitos: habitos('hoy') }, async ({ p, tocar }) => {
  const suCelda = celda(p, 'habitos');
  const hoy = p.locator('.lo-de-hoy');
  await dice(suCelda, 'Hábitos 3 de 5');
  const alto = await hoy.evaluate((e) => e.offsetHeight);
  await p.getByRole('checkbox', { name: 'Leer 20 minutos' }).tap();
  await dice(suCelda, 'Hábitos 4 de 5');
  igual(await p.locator('.cabeza h1').innerText().then((t) => t !== 'Hábitos'), true, 'se entró al módulo');
  igual(await hoy.evaluate((e) => e.offsetHeight), alto, 'lo de hoy se encogió debajo del dedo');
  await p.getByRole('button', { name: /^Tomar agua: 5 de 8/ }).tap();
  await p.getByRole('button', { name: /^Tomar agua: 6 de 8/ }).waitFor();
  igual((await suyo(p, 'Tomar agua')).hechos[HOY], 6);
  // Con diez faltan siete: caben cuatro, y los otros se cuentan.
  const d = habitos('hoy');
  for (const [i, nombre] of ['Meditar', 'Estirar', 'Escribir', 'Barrer', 'Regar'].entries()) d.habitos.push({ ...structuredClone(d.habitos[4]), id: `x-${i}`, nombre, forma: 'cinco', color: 'turquesa' });
  await sembrar(p, { habitos: d });
  await p.reload();
  await dice(suCelda, 'Hábitos 3 de 10');
  const marcas = () => p.locator('.h-marcas button').evaluateAll((l) => l.map((b) => b.getAttribute('aria-label').split(':')[0]));
  const quedan = async (l) => {
    await p.waitForFunction((cuales) => [...document.querySelectorAll('.h-marcas button')].map((b) => b.getAttribute('aria-label').split(':')[0]).join() === cuales, l.join()).catch(() => {});
    igual(await marcas(), l);
  };
  igual(await marcas(), ['Tomar agua', 'Leer 20 minutos', 'Meditar', 'Estirar', 'Ver los otros 3 que faltan']);
  // El que se marca se queda mientras se abre su flor, y después le da su puesto a uno que falta. Los demás no se mueven.
  const meditar = p.getByRole('checkbox', { name: 'Meditar' });
  await meditar.tap();
  await dice(suCelda, 'Hábitos 4 de 10');
  igual(await meditar.getAttribute('aria-checked'), 'true');
  igual(await marcas(), ['Tomar agua', 'Leer 20 minutos', 'Meditar', 'Estirar', 'Ver los otros 3 que faltan']);
  await quedan(['Tomar agua', 'Leer 20 minutos', 'Escribir', 'Estirar', 'Ver los otros 2 que faltan']);
  // Con el teclado se sigue en el mismo puesto.
  await p.getByRole('checkbox', { name: 'Leer 20 minutos' }).focus();
  await p.keyboard.press('Space');
  // Ya faltan cinco, y esos caben: el último toma el puesto de la cuenta.
  await quedan(['Tomar agua', 'Barrer', 'Escribir', 'Estirar', 'Regar']);
  igual(await p.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Barrer');
  // Si no queda ninguno por fuera, el cumplido se queda en su sitio.
  await p.getByRole('checkbox', { name: 'Estirar' }).tap();
  await dice(suCelda, 'Hábitos 6 de 10');
  await p.waitForTimeout(2500);
  await quedan(['Tomar agua', 'Barrer', 'Escribir', 'Estirar', 'Regar']);
  // Al volver a abrir, los que faltan y uno cumplido.
  await p.reload();
  await dice(suCelda, 'Hábitos 6 de 10');
  igual([(await marcas()).length, await p.locator('.h-marcas [aria-checked=true]').count()], [5, 1]);
  // Si vuelven a faltar muchos, por la cuenta se entra a verlos todos.
  await sembrar(p, { habitos: d });
  await p.reload();
  await tocar('Ver los otros 3 que faltan');
  await p.getByRole('heading', { name: 'Hábitos', exact: true }).waitFor();
});

prueba('un día de esta semana se corrige tocándolo', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  const lunes = p.locator('.h-semana button').first();
  igual(await lunes.getAttribute('aria-label'), 'Lunes: 4 de 5');
  igual(await p.locator('.h-semana button').evaluateAll((l) => l.map((b) => b.disabled)), [false, false, false, false, false, true, true]);
  await lunes.tap();
  await dice(frente(p), /^El lunes hiciste 4 de 5 Faltó Tomar agua\. Volver a hoy$/);
  await marca(p, 'Leer 20 minutos').tap();
  await dice(frente(p), /^El lunes hiciste 3 de 5/);
  igual((await suyo(p, 'Leer 20 minutos')).hechos['2026-12-21'], undefined);
  await p.waitForFunction(() => document.querySelector('.h-semana button').getAttribute('aria-label') === 'Lunes: 3 de 5');
  await tocar('Jueves: 5 de 5');
  await dice(frente(p), /^Ayer hiciste 5 de 5 ¡Todo listo! Volver a hoy$/);
  await tocar('Volver a hoy');
  await dice(frente(p), /^Hoy llevas 3 de 5/);
  // El 18 ya se le había perdonado uno, y el lunes, otro: la racha sigue, sin contar esos días.
  await dice(marca(p, 'Leer 20 minutos'), 'Leer 20 minutos Racha de 11 días');
});

prueba('cada hábito tiene su racha y su mes: se corrige un día, se pausa y se sigue', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Ver Leer 20 minutos');
  const hoja = p.locator('.hoja');
  await dice(hoja.locator('.cabeza-detalle'), 'Leer 20 minutos Todos los días, de noche');
  await dice(hoja.locator('.h-rachas p').first(), '12 días de racha');
  await dice(hoja.locator('.h-nota-racha'), 'El 18 no lo hiciste, y la racha te esperó. Solo vuelve a empezar si fallas dos días seguidos.');
  const titulo = hoja.locator('.h-mes-cabeza h3');
  const iban = Number(/\d+/.exec(await texto(titulo))[0]);
  await tocar('18 de diciembre: sin hacer');
  await dice(hoja.locator('.h-rachas p').first(), /^1[3-9] días de racha$/);
  await dice(titulo, `Diciembre: ${iban + 1} días`);
  await tocar('18 de diciembre: hecho');
  await dice(titulo, `Diciembre: ${iban} días`);
  await tocar('Ya lo hice hoy');
  await dice(hoja.locator('.h-rachas p').first(), '13 días de racha');
  await tocar('Hecho hoy');
  await dice(hoja.locator('.h-rachas p').first(), '12 días de racha');
  // Los meses de antes también se corrigen, y no se puede pasar de este.
  igual(await p.getByRole('button', { name: 'Mes siguiente' }).isDisabled(), true);
  await tocar('Mes anterior');
  await dice(titulo, /^Noviembre: \d+ días$/);
  await tocar('Mes siguiente');
  // La pausa guarda la racha.
  await tocar('Pausar');
  await aviso('Leer 20 minutos queda en pausa');
  await dice(hoja.locator('.h-nota-racha'), 'Está en pausa. La racha te espera, y estos días no cuentan.');
  await tocar('Cerrar');
  await sinHoja();
  await dice(frente(p), 'Hoy llevas 3 de 4 Falta Tomar agua.');
  await dice(p.locator('.h-recogido').last(), 'Hoy no tocan 1');
  await p.locator('.h-recogido').last().tap();
  await dice(renglon(p, 'Leer 20 minutos'), 'Leer 20 minutos En pausa');
  await tocar('Ver Leer 20 minutos');
  await tocar('Seguir desde hoy');
  await dice(hoja.locator('.h-rachas p').first(), '12 días de racha');
  igual((await suyo(p, 'Leer 20 minutos')).planes.length, 1);
});

prueba('se cambia sin tocar lo que ya pasó, y se quita con «Deshacer»', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  const antes = ejemploHabitos(VIERNES).habitos[4];
  await tocar('Abrir Hábitos');
  await tocar('Ver Leer 20 minutos');
  await tocar('Cambiar');
  const hoja = p.locator('.hoja').last();
  await hoja.getByLabel('Nombre').fill('Leer antes de dormir');
  await tocar('Escoger días');
  await tocar('sábado');
  await tocar('domingo');
  await tocar('Durante el día');
  await tocar('Guardar');
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  await dice(p.locator('.hoja .cabeza-detalle'), 'Leer antes de dormir De lunes a viernes');
  await dice(p.locator('.hoja .h-rachas p').first(), '12 días de racha');
  const h = await suyo(p, 'Leer antes de dormir');
  igual(h.planes.map((x) => [x.desde, x.dias]), [[antes.planes[0].desde, TODOS], [VIERNES, [0, 1, 2, 3, 4]]]);
  igual(h.hechos, antes.hechos);
  await tocar('Cambiar');
  await tocar('Quitar este hábito');
  await sinHoja();
  await aviso('Quitaste Leer antes de dormir');
  await dice(frente(p), /^Hoy llevas 3 de 4/);
  igual(await flor(p, 'ha-4').count(), 0);
  // Lo de los meses que ya pasaron sigue en la repisa.
  igual((await suyo(p, 'Leer antes de dormir')).hasta, VIERNES);
  await boton('Deshacer').tap();
  await aviso('Listo, quedó como estaba');
  await dice(frente(p), /^Hoy llevas 3 de 5/);
  igual(await suyo(p, 'Leer antes de dormir'), h);
});

prueba('el jardín: la matera del mes y las de antes, cada una con lo suyo', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar, atras, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Jardín');
  await dice(frente(p), /^En diciembre has cumplido \d+ % El primero de enero pasa a la repisa y siembras otra\.$/);
  await dice(p.locator('.h-alta'), 'La flor más alta es Tender la cama: 24 de 25 días.');
  igual(await p.locator('.h-repisa button > span').allInnerTexts(), ['Noviembre', 'Octubre', 'Septiembre', 'Agosto', 'Julio', 'Junio']);
  await p.locator('.h-repisa button').first().tap();
  const hoja = p.locator('.hoja');
  await dice(hoja.locator('.hoja-cabeza'), /^Noviembre de 2026 Cumpliste \d+ %$/);
  igual(await hoja.locator('.h-lista-mes li').count(), 5);
  await dice(hoja.locator('.h-lista-mes li').first(), /^Tender la cama \d+ de 30 días \d+ %$/);
  // «Atrás» cierra la hoja, después vuelve a hoy, y después a Inicio.
  await atras();
  await sinHoja();
  await atras();
  await dice(frente(p), /^Hoy llevas/);
  await atras();
  await celda(p, 'habitos').waitFor();
});

prueba('al empezar un mes, la matera de antes ya está en la repisa', { ...enFecha('2027-01-02'), habitos: ejemploHabitos(VIERNES, { como: 'todo' }) }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await dice(p.locator('.h-guardada'), /^La matera de diciembre ya está en tu repisa Cumpliste \d+ %\. Esta empieza de cero\.$/);
  await p.locator('.h-guardada').tap();
  await dice(p.locator('.hoja .hoja-cabeza'), /^Diciembre de 2026 Cumpliste \d+ %$/);
  await tocar('Cerrar');
  await sinHoja();
  await tocar('Jardín');
  await dice(frente(p), /^En enero has cumplido 0 % El primero de febrero/);
  igual(await p.locator('.h-alta').count(), 0);
  igual(await p.locator('.seccion h2').allInnerTexts(), ['Mi repisa']);
  igual(await p.locator('.h-repisa button').count(), 7);
});

prueba('si la app quedó abierta desde anoche, al otro día está todo por hacer', {
  habitos: ejemploHabitos(VIERNES),
  antesDeAbrir: (p) => p.clock.install({ time: new Date(`${VIERNES}T21:30:00-05:00`) }),
}, async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  await dice(p.locator('.h-recogido'), 'Mañana 2 de 2');
  await p.clock.pauseAt(new Date('2026-12-26T07:00:00-05:00'));
  await p.clock.runFor(61_000);
  await p.clock.resume();
  await dice(frente(p), /^Hoy llevas 0 de 5/);
  igual(await p.locator('.h-semana button').nth(5).getAttribute('aria-pressed'), 'true');
  // Ayer estaba recogido: hoy, al completarlo, se queda en su sitio.
  await marca(p, 'Tender la cama').tap();
  await marca(p, 'Caminar 20 minutos').tap();
  await dice(p.locator('.h-grupo h2').first(), 'Mañana 2 de 2');
  await dice(marca(p, 'Tender la cama'), /^Tender la cama Racha de \d+ días$/);
  igual((await suyo(p, 'Tender la cama')).hechos['2026-12-26'], 1);
});

prueba('los que van por semana no se sienten como una deuda', { ...enFecha('2026-12-22'), habitos: habitos('nada') }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await campo(p).fill('ir al gimnasio 2 veces por semana');
  await tocar('Sembrar');
  await sinHoja();
  await dice(frente(p), 'Hoy no hay afán Si quieres, adelanta Ir al gimnasio.');
  await dice(marca(p, 'Ir al gimnasio'), 'Ir al gimnasio 0 de 2 esta semana');
  await marca(p, 'Ir al gimnasio').tap();
  await dice(frente(p), /^¡Todo listo por hoy!/);
  await dice(marca(p, 'Ir al gimnasio'), 'Ir al gimnasio 1 de 2 esta semana');
  // El lunes también se fue: ya están las dos, y mañana descansa.
  await p.locator('.h-semana button').first().tap();
  await dice(frente(p), /^Ayer No había ningún hábito para ese día\. Volver a hoy$/);
  await tocar('Volver a hoy');
  await tocar('Ver Ir al gimnasio');
  await tocar('21 de diciembre: no tocaba');
  await dice(p.locator('.hoja .h-rachas p').first(), '1 semana de racha');
  await tocar('Cerrar');
  await sinHoja();
  await dice(marca(p, 'Ir al gimnasio'), 'Ir al gimnasio 2 de 2 esta semana');
});

prueba('el atajo del ícono abre directo a sembrar', { habitos: habitos('hoy'), ruta: '/?abrir=habito' }, async ({ p, atras, sinHoja }) => {
  await p.getByRole('dialog', { name: '¿Qué quieres hacer?' }).waitFor();
  await atras();
  await sinHoja();
  await dice(frente(p), /^Hoy llevas 3 de 5/);
});

prueba('lo de otro celular se junta sin repetir nada', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar }) => {
  await tocar('Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  const copia = JSON.parse(await readFile(await bajada.path(), 'utf8'));
  const suyos = copia.datos.habitos.habitos;
  const hace = sumarDias(VIERNES, -7);
  igual(suyos[4].hechos[hace], undefined);
  suyos[4].hechos[hace] = 1;
  suyos.push({ ...structuredClone(suyos[0]), id: 'otro', nombre: 'Regar las matas', planes: [{ desde: '2026-10-01', dias: [5], veces: 0, meta: 1 }], hechos: { '2026-10-02': 1 } });
  await tocar('Escoger un archivo');
  await p.locator('input[type=file]').setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(copia)) });
  await tocar('Agregar lo que falta');
  await p.getByText('Tus datos ya están aquí').waitFor();
  const l = await lista(p);
  igual(l.map((h) => h.nombre), ['Tender la cama', 'Caminar 20 minutos', 'Tomar agua', 'Anotar mis gastos', 'Leer 20 minutos', 'Regar las matas']);
  igual([l[4].hechos[hace], l[5].hechos], [1, { '2026-10-02': 1 }]);
  igual(l[0], ejemploHabitos(VIERNES).habitos[0]);
});

const huecos = async (p) => (await guardado(p, 'habitos')).huecos;
const elHueco = (p, nombre) => p.locator('.hu-renglon').filter({ hasText: nombre });
const cai = (p, nombre) => p.getByRole('button', { name: `Hoy caí: ${nombre}`, exact: true });
const grietas = (p) => p.locator('.contenido .h-frente [data-grieta]');
const seRiega = (p) => p.locator('.contenido .h-frente .f-riega');
const conHuecos = { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES, { huecos: ejemploHuecos(VIERNES) }) };

prueba('para dejar: la invitación, se escribe como se dice, y si se cae se riega', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  await tocar('Abrir Hábitos');
  igual(await grietas(p).count(), 0);
  igual(await p.locator('.hu-dice').count(), 0);
  await tocar('Tapar un hueco');
  await p.getByRole('heading', { name: '¿Qué quieres dejar?' }).waitFor();
  igual(await boton('Empezar a dejarlo').isDisabled(), true);
  const malo = p.getByRole('textbox', { name: 'Qué quieres dejar' });
  await malo.fill('Quiero dejar de');
  igual(await boton('Empezar a dejarlo').isDisabled(), true, 'todavía no ha dicho qué');
  await malo.fill('Quiero dejar de fumar');
  await dice(p.locator('.h-queda'), 'Fumar Empiezas hoy. Marcas solo si caes');
  await tocar('Leer 20 minutos');
  // Tres toques seguidos lo agregan una sola vez.
  await boton('Empezar a dejarlo').evaluate((b) => (b.click(), b.click(), b.click()));
  await sinHoja();
  await dice(elHueco(p, 'Fumar').locator('.fila-nota'), 'Empiezas hoy');
  igual([await grietas(p).count(), await p.locator('.hu-primero').count(), await texto(p.locator('.hu-dice'))], [1, 0, 'Hoy no se riega']);
  const antes = await lista(p);
  await cai(p, 'Fumar').tap();
  await aviso('Anotado. Lo demás que llevas sigue ahí');
  await dice(elHueco(p, 'Fumar').locator('.fila-nota'), 'Caíste hoy. Mañana es otro día');
  await dice(p.locator('.hu-dice'), 'Se riega por un hueco');
  await seRiega(p).waitFor();
  const [h, ...mas] = await huecos(p);
  igual([mas.length, h.nombre, h.desde, h.caidas, h.tapa, h.lugar, h.dejado], [0, 'Fumar', VIERNES, [VIERNES], { habito: 'ha-4' }, 0, '']);
  igual([(await guardado(p, 'habitos')).version, await lista(p)], [2, antes], 'caer cambió lo de los hábitos');
  await tocar('Deshacer');
  await dice(elHueco(p, 'Fumar').locator('.fila-nota'), 'Empiezas hoy');
  igual([(await huecos(p))[0].caidas, await seRiega(p).count()], [[], 0]);
  // Otro toque también lo quita.
  await cai(p, 'Fumar').tap();
  await seRiega(p).waitFor();
  await cai(p, 'Fumar').tap();
  await dice(p.locator('.hu-dice'), 'Hoy no se riega');
  igual((await huecos(p))[0].caidas, []);
});

prueba('para dejar: «Ahora no» no vuelve a salir, y en «Nuevo» se puede igual', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES) }, async ({ p, tocar, escoger, boton, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Ahora no');
  igual(await p.locator('.hu-primero').count(), 0);
  await p.reload();
  await tocar('Abrir Hábitos');
  await frente(p).waitFor();
  igual(await p.locator('.hu-primero').count(), 0);
  // Si en lo de sembrar se escribe algo para dejar, la app lo ofrece pasar.
  await tocar('Nuevo');
  await campo(p).fill('Leer sin afán');
  igual(await p.locator('.hu-pasalo').count(), 0);
  await campo(p).fill('no comer dulces');
  await tocar(/^Eso parece algo para dejar/);
  await dice(p.locator('.h-queda .fila-titulo'), 'Comer dulces');
  await escoger('Para sembrar');
  await dice(p.locator('.h-queda .fila-titulo'), 'No comer dulces');
  await escoger('Para dejar');
  await tocar('Empezar a dejarlo');
  await sinHoja();
  // El mismo no va dos veces.
  await tocar('Nuevo');
  await escoger('Para dejar');
  await p.getByRole('textbox', { name: 'Qué quieres dejar' }).fill('Dejar de comer dulces');
  await p.getByText('Ese ya lo estás dejando:').waitFor();
  igual(await boton('Empezar a dejarlo').isDisabled(), true);
  for (const x of ['Gaseosa', 'Fumar', 'Trasnochar']) {
    await p.getByRole('textbox', { name: 'Qué quieres dejar' }).fill(x);
    await tocar('Empezar a dejarlo');
    await sinHoja();
    await tocar('Nuevo');
    await escoger('Para dejar');
  }
  await p.getByText('Ya estás dejando 4 cosas a la vez.').waitFor();
  igual(await p.getByRole('textbox', { name: 'Qué quieres dejar' }).isDisabled(), true);
  igual((await huecos(p)).map((h) => h.lugar), [0, 1, 2, 3]);
});

prueba('para dejar: cómo va cada uno, se corrige un día, se cambia y se quita', conHuecos, async ({ p, tocar, aviso, sinHoja, atras }) => {
  await tocar('Abrir Hábitos');
  igual(await p.locator('.hu-renglon .fila-nota').allInnerTexts(), ['12 días sin caer', '3 días sin caer', '32 días sin caer. ¡Sellado!']);
  await tocar(/^Ver Café después de las 2/);
  const hoja = p.locator('.hu-hoja');
  await dice(hoja.locator('.h-rachas'), '12 días sin caer 12 lo más largo');
  await dice(hoja.locator('.hu-sellando b'), '27 de 30 días sellados.');
  await dice(hoja.locator('.hu-tapa .fila-titulo'), 'Un té de hierbabuena');
  await dice(hoja.locator('.h-mes-cabeza h3'), /: caí 3 días$/);
  await tocar('20 de diciembre: sin caer');
  await dice(hoja.locator('.h-mes-cabeza h3'), /: caí 4 días$/);
  await dice(hoja.locator('.h-rachas'), '5 días sin caer 8 lo más largo');
  await dice(hoja.locator('.hu-sellando b'), '26 de 30 días sellados.');
  await tocar('20 de diciembre: caí');
  await dice(hoja.locator('.hu-sellando b'), '27 de 30 días sellados.');
  await tocar('Hoy caí');
  await dice(hoja.locator('.h-rachas'), '0 días sin caer 11 lo más largo');
  await tocar('Hoy caí');
  await dice(hoja.locator('.h-rachas'), '12 días sin caer 12 lo más largo');
  // Cambiarle el nombre y con qué se tapa.
  await tocar('Cambiar');
  await p.getByLabel('Lo que estás dejando').fill('Tinto de noche');
  await tocar('Tomar agua');
  await tocar('Guardar');
  await dice(hoja.locator('h2').first(), 'Tinto de noche');
  await dice(hoja.locator('.hu-tapa .fila-titulo'), 'Tomar agua');
  igual((await huecos(p)).find((h) => h.id === 'hu-cafe').tapa, { habito: 'ha-2' });
  await tocar('Cambiar');
  await tocar('Quitarlo de lo que dejo');
  await aviso('Quitaste Tinto de noche');
  await sinHoja();
  igual([await p.locator('.hu-renglon').count(), await grietas(p).count()], [2, 3]);
  await tocar('Deshacer');
  await elHueco(p, 'Tinto de noche').waitFor();
  igual((await huecos(p)).map((h) => h.id), ['hu-gaseosa', 'hu-cafe', 'hu-celular', 'hu-domicilios']);
  // «Atrás» cierra la hoja, no se sale de Hábitos.
  await tocar(/^Ver Celular en la cama/);
  await dice(hoja.locator('.hu-tapa .fila-titulo'), 'Leer 20 minutos');
  await atras();
  await sinHoja();
  await frente(p).waitFor();
});

prueba('para dejar: al quedar sellado pasa al Jardín, y puede volver', conHuecos, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar(/^Ver Pedir comida/);
  await p.getByText('Quedó sellado: 30 días seguidos sin caer.').waitFor();
  await tocar('Ya lo dejé');
  await aviso('Quedó en tu Jardín, en lo que ya dejaste');
  await sinHoja();
  igual([await p.locator('.hu-renglon').count(), await grietas(p).count()], [2, 4], 'la cicatriz se queda en la matera');
  await tocar('Jardín');
  await p.getByText('Se ha regado 8 días. En noviembre fueron 8.').waitFor();
  igual(await p.locator('.h-lista .fila-texto').allInnerTexts(), ['Gaseosa al almuerzo\nEl 16 de noviembre', 'Pedir comida por no cocinar\nDesde hoy']);
  // Las materas de antes guardan sus grietas.
  const noviembre = p.locator('.h-repisa button').first();
  igual(await noviembre.locator('[data-grieta]').count(), 3);
  await noviembre.tap();
  await p.getByRole('heading', { name: 'Lo que estaba dejando' }).waitFor();
  await p.getByText('Caí 5 de 30 días').waitFor();
  await p.keyboard.press('Escape');
  await sinHoja();
  await tocar(/^Pedir comida por no cocinar/);
  igual(await p.locator('.hu-hoja .h-rachas b').allInnerTexts(), ['56', '3']);
  await tocar('Volvió a pasar');
  await aviso('Pedir comida por no cocinar vuelve a la lista');
  await sinHoja();
  igual(await p.locator('.h-lista .fila-texto').count(), 1);
  await tocar('Volver a hoy');
  await dice(elHueco(p, 'Pedir comida').locator('.fila-nota'), '32 días sin caer. ¡Sellado!');
});

prueba('para dejar: un día de esta semana se corrige, y en Inicio se riega sin decir con qué', conHuecos, async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  const martes = p.getByRole('button', { name: /^Martes:/ });
  igual((await martes.getAttribute('aria-label')).endsWith(', y caíste en 1'), true);
  await martes.tap();
  await dice(p.locator('.hu-dice'), 'Se regó por un hueco');
  igual(await p.locator('.hu-renglon .fila-nota').allInnerTexts(), ['Ese día no caíste', 'Ese día caíste', 'Ese día no caíste']);
  await tocar('Ese día caí: Celular en la cama');
  await dice(p.locator('.hu-dice'), 'No se regó');
  igual((await martes.getAttribute('aria-label')).includes('caíste'), false);
  await tocar('Volver a hoy');
  await cai(p, 'Celular en la cama').tap();
  await tocar('Volver a Inicio');
  const suya = celda(p, 'habitos');
  await suya.locator('.f-riega').waitFor();
  igual(await suya.locator('[data-grieta]').count(), 4);
  await dice(suya, 'Hábitos 3 de 5');
  cierto(!/celular|café|caí|deja/i.test(await p.locator('.app').innerText()), 'Inicio dice algo de lo que se está dejando');
});

prueba('para dejar: sin ningún hábito sembrado, la matera sale igual', { ...enFecha(VIERNES), habitos: ejemploHabitos(VIERNES, { como: 'nada' }) }, async ({ p, tocar, escoger, sinHoja }) => {
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await escoger('Para dejar');
  await tocar('Celular en la cama');
  igual(await p.locator('.hu-conque button').allInnerTexts(), ['Otra cosa']);
  await tocar('Otra cosa');
  await p.getByLabel('Qué harías').fill('  Respirar un minuto ');
  await tocar('Empezar a dejarlo');
  await sinHoja();
  await dice(elHueco(p, 'Celular en la cama').locator('.fila-nota'), 'Empiezas hoy');
  igual((await huecos(p))[0].tapa, { texto: 'Respirar un minuto' });
  igual(await grietas(p).count(), 1);
  await tocar('Volver a Inicio');
  await dice(celda(p, 'habitos'), 'Hábitos Hoy, sin afán');
});

// ---------- Dormir, con Salud ----------

const SABADO = '2026-12-26';
const deSalud = ejemploSalud(SABADO);
/** Lo que se marca solo se guarda un momento después. */
const esperaQue = async (si) => {
  for (let i = 0; i < 40; i++) if (await si()) return;
    else await new Promise((listo) => setTimeout(listo, 50));
  cierto(false, `no pasó: ${si}`);
};
const sinAnoche = { ...deSalud, noches: deSalud.noches.filter((n) => n.fecha !== SABADO) };

prueba('dormir: se siembra, la noche que falta se anota ahí y queda en Salud, y el hábito se marca solo', { ...enFecha(SABADO, '09:10'), habitos: habitos('nada'), salud: sinAnoche }, async ({ p, tocar, aviso, sinHoja, atras, boton }) => {
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await p.locator('.hoja').getByRole('button', { name: 'Dormir 7 horas', exact: true }).waitFor();
  await campo(p).fill('dormir 8 horas');
  await dice(p.locator('.h-queda'), 'Dormir 8 horas Todos los días, con lo de anoche');
  // La meta es una sola: dice que la de Salud también cambia.
  const solo = p.locator('.hoja .h-solo, .hoja label').filter({ hasText: 'Se marca solo' });
  cierto((await texto(solo.first())).includes('Tu meta de allá también queda en 8 horas'), await texto(solo.first()));
  await campo(p).fill('dormir 7 horas');
  await tocar('Sembrar');
  await sinHoja();
  await dice(renglon(p, 'Dormir 7 horas'), 'Dormir 7 horas Falta anotar la noche');
  await marca(p, 'Dormir 7 horas').tap();
  await p.getByLabel('Me dormí a las').fill('23:00');
  await p.getByLabel('Me desperté a las').fill('06:30');
  await tocar(/^Anotar 7.h 30/);
  await aviso('Quedó en Salud: 7');
  await sinHoja();
  igual((await guardado(p, 'salud')).noches.at(-1), { id: SABADO, fecha: SABADO, dormi: -60, desperto: 390 });
  await esperaQue(async () => (await suyo(p, 'Dormir 7 horas')).vistos[SABADO] === 1);
  igual(await marca(p, 'Dormir 7 horas').getAttribute('aria-checked'), 'true');
  // Otro toque no la quita: eso es de Salud.
  await marca(p, 'Dormir 7 horas').tap();
  await aviso('La noche se corrige en Salud');
  // Se corrige allá y aquí deja de estar cumplido, sin cobrarlo.
  await atras();
  await tocar('Abrir Salud');
  await p.getByRole('navigation', { name: 'Secciones de Salud' }).getByRole('button', { name: 'Sueño', exact: true }).tap();
  await tocar(/^Tu hábito: Dormir 7 horas Ya se marcó solo/);
  await frente(p).waitFor();
});

prueba('dormir: desde Inicio, y una noche corta no se cobra', { ...enFecha(SABADO, '09:10'), habitos: { version: 1, habitos: [{ ...habitos('nada').habitos[0], id: 'dor', nombre: 'Acostarme temprano', rato: 'manana', solo: 'sueno', hechos: {}, vistos: {}, planes: [{ desde: '2026-12-20', dias: TODOS, veces: 0, meta: 1 }] }], huecos: [] }, salud: sinAnoche }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  const enInicio = p.locator('.h-marcas').getByRole('checkbox', { name: /Acostarme temprano/ });
  await enInicio.tap();
  await p.getByLabel('Me dormí a las').fill('01:30');
  await p.getByLabel('Me desperté a las').fill('08:00');
  await tocar(/^Anotar 6.h 30/);
  await sinHoja();
  await esperaQue(async () => (await guardado(p, 'salud')).noches.at(-1).dormi === 90);
  igual(await enInicio.getAttribute('aria-checked'), 'false');
  await tocar('Abrir Hábitos');
  await dice(frente(p), 'Hoy llevas 0 de 1 Anoche dormiste menos. Lo demás está listo.');
  await marca(p, 'Acostarme temprano').tap();
  await aviso('Anoche te dormiste a la 1:30');
  await boton('Ver Acostarme temprano').waitFor();
});

await correr();
