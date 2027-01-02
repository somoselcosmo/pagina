/* Sueño y Tu cuerpo en un celular simulado: la noche, la mañana, corregir con el dedo, y las zonas según la meta de peso. */
import { ejemploAlmanaque, ejemploComida, ejemploDormirYCielo, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, cierto, correr, dice, enFecha, guardado, igual, paraHoy, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const DOMINGO = '2026-12-27';
const lleno = ejemploSalud(SABADO);
const reloj = (hora, x) => ({ salud: { ...lleno, ...x }, antesDeAbrir: (p) => p.clock.install({ time: new Date(`${SABADO}T${hora}:00-05:00`) }) });
const suyo = (p) => guardado(p, 'salud');
const ultima = async (p) => {
  const { dormi, desperto, amanecio, fecha } = (await suyo(p)).noches.at(-1);
  return [fecha, dormi, desperto, amanecio ?? ''];
};
const ir = (p, n) => p.getByRole('navigation', { name: 'Secciones de Salud' }).getByRole('button', { name: n, exact: true }).tap();
const grande = (p) => p.locator('.contenido .sa-respuesta');
const apagada = (p) => p.evaluate(() => 'apagada' in document.documentElement.dataset);

prueba('de noche se acuesta desde Inicio, se apaga la luz, y por la mañana las dos horas ya están puestas', reloj('22:20'), async ({ p, url, tocar, aviso, sinHoja, boton }) => {
  await dice(paraHoy(p, 'Duérmete'), 'Duérmete antes de las 11 Así duermes 7 horas Me voy a dormir');
  await tocar(/^Me voy a dormir/);
  await dice(grande(p), 'Que descanses');
  cierto(await apagada(p), 'no se apagó la luz');
  await p.waitForTimeout(300);
  cierto((await suyo(p)).acostado > 0, 'no quedó guardado que se acostó');
  // La app se cierra y se abre por la mañana.
  await p.clock.fastForward('07:55:00');
  await p.goto(url);
  await dice(paraHoy(p, 'Que descanses'), /^Que descanses Te acostaste a las 10:20 Ya desperté$/);
  cierto(!(await apagada(p)), 'Inicio quedó con la luz apagada');
  await tocar(/^Ya desperté/);
  const hoja = p.getByRole('dialog');
  await hoja.waitFor();
  await dice(hoja, /10:20 p\. m\..*6:15 a\. m\..*7 h 55/);
  await tocar('Descansado');
  await tocar('Anotar 7 h 55');
  await sinHoja();
  igual(await ultima(p), [DOMINGO, -100, 375, 'descansado']);
  igual((await suyo(p)).acostado, 0);
  cierto(!(await apagada(p)), 'no volvió la luz');
  await dice(p.locator('.so-renglon p').first(), 'Amaneciste descansado.');
  // Deshacer la devuelve a como estaba.
  await boton('Deshacer').tap();
  await aviso(/.*/).catch(() => {});
  await dice(grande(p), 'Que descanses');
});

prueba('si se arrepiente, no queda nada; y al salir de ahí la luz vuelve', reloj('22:20'), async ({ p, tocar, boton }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(grande(p), 'Antes de las 11:00');
  await tocar(/^Me voy a dormir/);
  await dice(grande(p), 'Que descanses');
  await ir(p, 'Cómo voy');
  await p.locator('.sa-carrera svg').waitFor();
  cierto(!(await apagada(p)), 'Cómo voy quedó con la luz apagada');
  await ir(p, 'Sueño');
  await tocar('Todavía no me duermo');
  await boton('Me voy a dormir').waitFor();
  await p.waitForTimeout(300);
  igual([(await suyo(p)).acostado, (await suyo(p)).noches.length], [0, lleno.noches.length]);
});

prueba('si se le olvidó decir que despertó, pregunta en vez de inventar', { ...enFecha(SABADO), salud: { ...lleno, noches: lleno.noches.slice(0, -2), acostado: new Date('2026-12-24T23:00:00-05:00').getTime() } }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(grande(p), '¿A qué hora despertaste?');
  await tocar('Anotar esa noche');
  await tocar(/^Anotar 7 h$/);
  await sinHoja();
  igual(await ultima(p), ['2026-12-25', -60, 360, '']);
  // Todavía falta anoche.
  await p.getByRole('button', { name: 'Anotar anoche' }).waitFor();
});

prueba('la primera noche se anota y se corrige: con el dedo, escribiendo la hora, y se borra', { ...enFecha(SABADO, '09:10'), salud: { version: 1 } }, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(grande(p), 'Todavía no sé');
  await tocar('Anotar anoche');
  await tocar('Normal');
  await tocar('Anotar 7 h');
  await sinHoja();
  igual(await ultima(p), [SABADO, -60, 360, 'normal']);
  await tocar('Corregir');
  await p.waitForFunction(() => document.querySelector('.hoja')?.getAnimations().every((a) => a.playState !== 'running'));
  const punta = await p.locator('.hoja').getByRole('slider').first().boundingBox();
  const [x, y] = [punta.x + punta.width / 2, punta.y + punta.height / 2];
  await arrastrar(p, [x, y], [x + 30, y]);
  await p.getByRole('button', { name: /^Guardar [56] h/ }).tap();
  await sinHoja();
  const [, dormi, desperto] = await ultima(p);
  cierto(dormi > -60 && dormi < 120 && dormi % 5 === 0 && desperto === 360, `con el dedo quedó de ${dormi} a ${desperto}`);
  await tocar('Corregir');
  await p.locator('.hoja input[type=time]').first().fill('00:30');
  await tocar('Guardar 5 h 30');
  await sinHoja();
  igual((await ultima(p)).slice(1, 3), [30, 360]);
  await tocar('Corregir');
  await tocar('Borrar');
  await sinHoja();
  await dice(grande(p), 'Todavía no sé');
  igual((await suyo(p)).noches, []);
});

prueba('la meta de sueño se cambia y mueve la hora de dormirse', { ...enFecha(SABADO, '12:10'), salud: lleno }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(grande(p), 'Casi siempre');
  await tocar('Cambiar la meta');
  await p.locator('.hoja').getByRole('button', { name: /^Sumar/ }).tap();
  await tocar('Guardar');
  await sinHoja();
  const { meta } = (await suyo(p)).sueno;
  cierto(meta > 420, `la meta quedó en ${meta}`);
  cierto((await texto(grande(p))) !== 'Casi siempre', 'la respuesta no cambió con la meta');
});

prueba('de Sueño se va a ver el cielo de cada noche, y se vuelve', { ...enFecha(SABADO, '12:10'), ...ejemploDormirYCielo(SABADO) }, async ({ p, tocar, atras }) => {
  const enDormir = () => grande(p).waitFor();
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await tocar(/^Dormir y mi cielo/);
  await p.getByRole('slider', { name: 'Horas que dormí' }).waitFor();
  await tocar('Volver');
  await enDormir();
  await tocar(/^Dormir y mi cielo/);
  await p.getByRole('slider', { name: 'Horas que dormí' }).waitFor();
  await atras();
  await enDormir();
  igual(await p.getByRole('navigation', { name: 'Secciones de Salud' }).getByRole('button', { name: 'Sueño', exact: true }).getAttribute('aria-current'), 'page');
});

prueba('dormir se vuelve un hábito desde Sueño, y la meta es la misma en los dos', { ...enFecha(SABADO, '12:10'), salud: lleno, habitos: { version: 1, habitos: [], huecos: [] } }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  const suyos = async () => (await guardado(p, 'habitos')).habitos.map((h) => [h.nombre, h.solo]);
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await tocar(/^Que dormir 7 horas sea un hábito/);
  await aviso('Quedó en Hábitos: Dormir 7 horas');
  igual(await suyos(), [['Dormir 7 horas', 'sueno']]);
  await tocar('Deshacer');
  await boton(/^Que dormir 7 horas sea un hábito/).waitFor();
  igual(await suyos(), []);
  await tocar(/^Que dormir 7 horas sea un hábito/);
  await boton(/^Tu hábito: Dormir 7 horas/).waitFor();
  await tocar('Cambiar la meta');
  await dice(p.locator('.hoja .sa-bajo, .hoja p').filter({ hasText: 'Tu hábito' }).first(), 'Para adultos, lo recomendado son 7 horas o más. Tu hábito «Dormir 7 horas» cambia con esta meta.');
  for (let i = 0; i < 4; i++) await p.locator('.hoja').getByRole('button', { name: /^Sumar/ }).tap();
  await tocar('Guardar');
  await sinHoja();
  const { meta } = (await suyo(p)).sueno;
  const [[nombre]] = await suyos();
  cierto(meta > 420 && nombre !== 'Dormir 7 horas' && nombre.startsWith('Dormir '), `${meta} ${nombre}`);
  await boton(new RegExp(`^Tu hábito: ${nombre}`)).waitFor();
});

const noche = (p, hace) => p.locator('.hi-noche').nth(6 - hace);
const tocarNoche = async (p, hace) => {
  const c = await noche(p, hace).boundingBox();
  await p.touchscreen.tap(c.x + c.width / 2, c.y + 90);
};
prueba('el historial: se toca una noche y la luna la muestra, se corrige una vieja, y un día vacío se anota', { ...enFecha(SABADO, '12:10'), salud: { ...lleno, noches: lleno.noches.filter((n) => n.fecha !== '2026-12-24') } }, async ({ p, tocar, escoger, sinHoja }) => {
  const dice1 = () => texto(p.locator('.ln-dice'));
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(p.locator('.ln-cuanto'), '7 h 25');
  igual(await dice1(), 'Anoche');
  await p.locator('.hi').scrollIntoViewIfNeeded();
  await tocarNoche(p, 1);
  await dice(p.locator('.ln-dice'), 'Noche del jueves');
  // Arrastrar por encima de un día vacío no abre nada.
  const [a, b] = [await noche(p, 1).boundingBox(), await noche(p, 3).boundingBox()];
  await arrastrar(p, [a.x + a.width / 2, a.y + 90], [b.x + b.width / 2, b.y + 92]);
  await dice(p.locator('.ln-dice'), 'Noche del martes');
  igual(await p.locator('.hoja').count(), 0);
  await p.waitForTimeout(150); // nadie toca en el mismo instante en que levanta el dedo, y el navegador bota ese toque
  await tocarNoche(p, 2);
  await dice(p.locator('.hoja .hoja-cabeza'), /¿Cómo fue la noche\? Del miércoles al jueves/);
  await tocar('Normal');
  await tocar(/^Anotar \d+ h/);
  await sinHoja();
  cierto((await suyo(p)).noches.some((n) => n.fecha === '2026-12-24' && n.amanecio === 'normal'), 'no quedó la del día vacío');
  await dice(p.locator('.ln-dice'), 'Noche del miércoles');
  // Las de hace más tiempo también se ven y se corrigen.
  await tocar('Más atrás');
  await dice(p.locator('.hi-cuando span'), 'por noche, 13 dic a 19 dic');
  await dice(p.locator('.ln-dice'), 'Noche del viernes 18 de diciembre');
  await p.locator('.so-renglon .enlace').first().tap();
  await dice(p.locator('.hoja .hoja-cabeza'), /Corregir la noche Del viernes 18 al sábado 19 de diciembre/);
  await tocar('Cerrar');
  await sinHoja();
  await escoger('4 semanas');
  igual(await p.locator('.hi-noche').count(), 28);
});

prueba('en Sueño, la moneda anota la noche; en lo demás, lleva a escribir lo que se hizo', { ...enFecha(SABADO, '09:10'), salud: { ...lleno, noches: lleno.noches.slice(0, -1) } }, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await tocar('Anotar');
  await tocar(/^Anotar \d+ h/);
  await sinHoja();
  igual((await suyo(p)).noches.length, lleno.noches.length);
  await ir(p, 'Info');
  await tocar('Anotar');
  await p.waitForFunction(() => document.activeElement?.id === 'rg-campo');
  igual(await p.getByRole('navigation', { name: 'Secciones de Salud' }).locator('[aria-current]').innerText(), 'Registros');
});

prueba('Tu cuerpo sigue la meta de peso de Alimentación: se mide una zona y se escogen otras', { ...enFecha(SABADO), salud: { ...lleno, cuerpo: lleno.cuerpo.slice(0, -1) }, comida: ejemploComida(SABADO, ALIMENTOS) }, async ({ p, tocar, aviso, sinHoja, boton }) => {
  await tocar('Abrir Salud');
  await dice(p.locator('.so-puertas .so-ir').first(), /^Tu cuerpo La cintura bajó 3 cm$/);
  await p.locator('.so-puertas .so-ir').first().tap();
  await dice(p.locator('.contenido .sa-bajo').first(), /Tu meta en Alimentación es bajar de peso/);
  await p.getByRole('button', { name: /^Brazo: 30 centímetros/ }).tap();
  await tocar('Sumar medio centímetro');
  await tocar('Guardar 30,5 cm');
  await aviso('Brazo: quedó en 30,5 cm');
  await sinHoja();
  const { id, fecha, ...zonas } = (await suyo(p)).cuerpo.at(-1);
  igual([id, fecha, zonas], [SABADO, SABADO, { brazo: 30.5 }]);
  await tocar('Escoger zonas');
  await tocar('Antebrazo');
  await tocar('Listo');
  await sinHoja();
  await boton('Medir Antebrazo').waitFor();
  // Lo que se dejó sin guardar se puede traer de vuelta.
  await tocar('Medir Antebrazo');
  await tocar('Sumar medio centímetro');
  await tocar('Cerrar');
  await sinHoja();
  await tocar('Deshacer');
  await boton('Guardar 26,5 cm').waitFor();
});

prueba('sin Alimentación, Tu cuerpo pregunta una vez qué quiere', { ...enFecha(SABADO), salud: { version: 1 } }, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await p.locator('.so-puertas .so-ir').first().tap();
  await dice(grande(p), '¿Qué quieres con tu peso?');
  await tocar('Mantenerlo');
  await dice(grande(p), 'Todavía no sé');
  await dice(p.locator('.contenido .sa-bajo').first(), /^Tu meta es mantener tu peso\. Cambiarla Escoger zonas$/);
  await p.waitForTimeout(300);
  igual((await suyo(p)).quiere, 'mantener');
});

prueba('Almanaque dice cuánto durmió', { ...enFecha(SABADO), salud: lleno, almanaque: ejemploAlmanaque(SABADO) }, async ({ p, tocar }) => {
  await tocar('Abrir Almanaque');
  await p.getByText('Dormiste 7 h 25').first().waitFor();
});

prueba('con el movimiento apagado se ve todo, quieto', { ...enFecha(SABADO, '22:10'), salud: lleno, quieto: true, ancho: 320, alto: 600 }, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await tocar(/^Me voy a dormir/);
  await dice(grande(p), 'Que descanses');
  await p.waitForTimeout(300);
  const dibujo = () => p.locator('.contenido svg').first().innerHTML();
  const antes = await dibujo();
  await p.waitForTimeout(500);
  igual(await dibujo(), antes, 'algo se movió');
  const b = await p.getByRole('button', { name: 'Ya desperté' }).boundingBox();
  cierto(b.y + b.height < 600, 'el botón no se alcanza a ver');
});

await correr();
