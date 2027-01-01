/* Salud en un celular simulado: anotar, el cronómetro, medirse, y lo que comparte con Alimentación, Hábitos y Almanaque. */
import { ejemploAlmanaque, ejemploComida, ejemploHabitos, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, celda, cierto, correr, dice, enFecha, guardado, igual, paraHoy, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const lleno = ejemploSalud(SABADO);
const DE_HOY = { ...enFecha(SABADO), salud: lleno };
const comida = ejemploComida(SABADO, ALIMENTOS);

const suyo = async (p) => (await guardado(p, 'salud')) ?? { movs: [], tomas: [], cuerpo: [] };
const deHoy = async (p) => (await suyo(p)).movs.filter((m) => m.fecha === SABADO).map((m) => [m.que, m.min]);
const secciones = (p) => p.getByRole('navigation', { name: 'Secciones de Salud' });
const ir = (p, n) => secciones(p).getByRole('button', { name: n, exact: true }).tap();
const grande = (p) => p.locator('.contenido .sa-respuesta');
const suCelda = (p, de = 'salud') => celda(p, de);
const escribe = (p, t) => p.getByRole('textbox', { name: '¿Qué ejercicio hiciste?' }).fill(t);
const entendio = (p) => p.locator('.rg-entendi li').evaluateAll((l) => l.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const cronometro = async (p, que) => {
  await p.getByRole('button', { name: /^Cronómetro/ }).tap();
  if (que) await p.locator('.hoja .sa-chips').getByRole('button', { name: que, exact: true }).tap();
  await p.getByRole('button', { name: 'Empezar ahora' }).tap();
};
const cuanto = (p) => p.locator('.hoja .sa-masmenos b');
const encima = (p) => p.locator('.sa-encima');
const cuantas = async (p) => Number(await texto(encima(p).locator('.sa-masmenos b')));
/** Toca la pantalla con doce latidos, uno cada 0,84 segundos. El reloj solo anda lo que se le diga: si no, un computador ocupado cuenta menos. */
async function tocarLatidos(p) {
  const pantalla = p.locator('.sa-toque');
  await p.clock.pauseAt(await p.evaluate(() => Date.now() + 50));
  for (let i = 0; i < 12; i++) {
    await pantalla.tap();
    await p.clock.fastForward(840);
  }
  await p.clock.fastForward('00:25');
  await p.clock.resume();
}
/** Espera la cuenta para empezar, y después lo que se diga. */
async function correElReloj(p, cuenta, despues) {
  for (let i = 0; i <= cuenta; i++) await p.clock.fastForward(1000);
  await p.clock.fastForward(despues);
}

prueba('la primera vez: se descarga, se anota lo de hoy y sale en Inicio', enFecha(SABADO), async ({ p, descargar, tocar, aviso }) => {
  await descargar('Salud');
  await dice(suCelda(p), 'Salud 0 min');
  await tocar('Abrir Salud');
  await tocar('Saltar');
  await tocar('Entendido, entrar');
  await dice(grande(p), 'Todavía no sé');
  await tocar('Anotar lo que me moví hoy');
  await p.waitForFunction(() => document.activeElement?.id === 'rg-campo');
  await escribe(p, 'Caminé');
  await dice(p.locator('.rg-escribe .sa-bajo'), 'Falta decir cuánto: minutos, series o kilómetros.');
  igual(await p.getByRole('button', { name: 'Guardar' }).isDisabled(), true);
  await escribe(p, 'Caminé media hora');
  await tocar('Guardar');
  await aviso('Quedó anotado: Caminar');
  igual(await deHoy(p), [['caminar', 30]]);
  await dice(p.locator('.rg-dia').first(), 'Hoy Caminar 30 min');
  await ir(p, 'Cómo voy');
  // Con una sola semana no hay con qué comparar.
  igual(await p.getByRole('heading', { name: 'Semana por semana' }).count(), 0);
  await tocar('Volver');
  await dice(suCelda(p), 'Salud 30 min');
});

prueba('se escribe lo que se hizo, todo de una vez. Se corrige, se borra y se deshace', DE_HOY, async ({ p, tocar, boton, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await escribe(p, 'Nadé 35 minutos ayer, sentadillas 3 de 12 con 20 kilos y cintura 87,5');
  igual(await entendio(p), ['Nadar Ayer 35 min', 'Sentadillas Ayer 3 series de 12 · 20 kg', 'Cintura Ayer 87,5 cm']);
  await tocar('Guardar');
  await aviso('Quedaron 3 cosas anotadas');
  const quedo = await suyo(p);
  igual(quedo.movs.filter((m) => m.fecha === '2026-12-25').slice(-2).map((m) => [m.que, m.min, m.nombre ?? '', m.detalle ?? '']), [['nadar', 35, '', ''], ['casa', 0, 'Sentadillas', '3 series de 12 · 20\u00a0kg']]);
  igual([quedo.version, quedo.cuerpo.find((c) => c.fecha === '2026-12-25')?.cintura], [3, 87.5]);
  // Se deshace todo junto.
  await tocar('Deshacer');
  await boton(/^Nadar 35 min/).waitFor({ state: 'detached' });
  igual([(await suyo(p)).movs.length, (await suyo(p)).version], [lleno.movs.length, lleno.version]);
  await escribe(p, 'Nadé 35 minutos ayer, sentadillas 3 de 12');
  await tocar('Guardar');
  await boton(/^Nadar 35 min/).tap();
  await p.getByRole('dialog', { name: 'Corregir lo que anotaste' }).waitFor();
  await tocar('Quitar 5 minutos');
  await p.locator('.hoja').getByRole('button', { name: 'Guardar' }).tap();
  await aviso('Quedó corregido');
  await sinHoja();
  await boton(/^Nadar 30 min/).tap();
  await tocar('Borrar');
  await aviso('Quedó borrado');
  await sinHoja();
  igual((await suyo(p)).movs.length, lleno.movs.length + 1);
  await tocar('Deshacer');
  await boton(/^Nadar 30 min/).waitFor();
  // Lo que va por series se corrige con sus palabras, y sigue sin minutos.
  await boton(/^Sentadillas 3 series de 12/).tap();
  await dice(cuanto(p), '0');
  await p.getByLabel('Series, kilos o distancia').fill('4 series de 12');
  await p.locator('.hoja').getByRole('button', { name: 'Guardar' }).tap();
  await sinHoja();
  await boton(/^Sentadillas 4 series de 12/).waitFor();
});

prueba('desde Inicio se llega a escribir, lo escrito a medias no se pierde, y el peso se manda a Alimentación', DE_HOY, async ({ p, tocar }) => {
  await tocar('Anotar');
  igual(await secciones(p).locator('[aria-current]').innerText(), 'Registros');
  await p.waitForFunction(() => document.activeElement?.id === 'rg-campo');
  await escribe(p, 'Bailé media');
  await ir(p, 'Cómo voy');
  await ir(p, 'Registros');
  igual(await p.locator('#rg-campo').inputValue(), 'Bailé media');
  await escribe(p, 'Peso 70 kg');
  await dice(p.locator('.rg-escribe .sa-bajo'), 'El peso se anota en Alimentación.');
  await escribe(p, '');
});

prueba('lo que se cierra sin guardar se puede traer de vuelta', DE_HOY, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  const abrir = () => p.locator('.rg-dia li button').first().tap();
  await abrir();
  await p.locator('.hoja .sa-ques').getByRole('button', { name: 'Bailar' }).tap();
  await tocar('Sumar 5 minutos');
  const antes = await texto(cuanto(p));
  await tocar('Cerrar');
  await sinHoja();
  await aviso('Quedó sin guardar');
  await tocar('Deshacer');
  await dice(cuanto(p), antes);
  igual(await p.locator('.sa-ques [aria-pressed=true]').innerText(), 'Bailar');
  await p.locator('.hoja').getByRole('button', { name: 'Guardar' }).tap();
  await sinHoja();
  // Sin haber tocado nada, se cierra y ya.
  await abrir();
  await tocar('Cerrar');
  await sinHoja();
  igual(await p.locator('.aviso').filter({ hasText: 'Quedó sin guardar' }).count(), 0);
});

prueba('el cuerpo se lleva con el dedo hasta los minutos', DE_HOY, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await p.locator('.rg-dia li button').first().tap();
  await p.waitForFunction(() => document.querySelector('.hoja')?.getAnimations().every((a) => a.playState !== 'running'));
  const pista = await p.locator('.hoja .sa-pista').boundingBox();
  const antes = Number(await texto(cuanto(p)));
  await p.touchscreen.tap(pista.x + pista.width * 0.8, pista.y + pista.height * 0.6);
  await p.waitForFunction((n) => Number(document.querySelector('.hoja .sa-masmenos b').textContent) > n, antes);
  // Y corriendo el dedo, sin que la hoja se baje.
  await arrastrar(p, [pista.x + pista.width * 0.8, pista.y + 60], [pista.x + pista.width * 0.2, pista.y + 66]);
  await p.waitForFunction((n) => Number(document.querySelector('.hoja .sa-masmenos b').textContent) < n, antes);
  await p.getByRole('dialog', { name: 'Corregir lo que anotaste' }).waitFor();
});

prueba('Info: se busca, se pasa de un artículo a otro, y «atrás» los devuelve de a uno', DE_HOY, async ({ p, tocar, atras, boton }) => {
  const titulo = (t) => p.getByRole('heading', { name: t, level: 2 }).waitFor();
  await tocar('Abrir Salud');
  await ir(p, 'Info');
  await dice(p.locator('.in-portada'), /^Para ti, hoy /);
  await p.getByRole('searchbox').fill('cafe');
  igual(await p.locator('.in-tema li').count(), 1);
  await p.locator('.in-tema li button').tap();
  await titulo('Cuánto hay que dormir');
  await dice(p.locator('.in-tuyo'), /^\d h( \d+)? duermes por noche, en las últimas dos semanas$/);
  await p.locator('.in-enlace').first().tap();
  await titulo('Cuánto ejercicio hacer');
  await atras();
  await titulo('Cuánto hay que dormir');
  await tocar('Volver');
  await p.getByRole('searchbox').fill('zzz');
  await p.getByText('No hay nada sobre «zzz». Prueba con otra palabra.').waitFor();
  // Con un artículo abierto, tocar Info devuelve a la lista.
  await p.getByRole('searchbox').fill('');
  await boton(/^Pulso en reposo/).tap();
  await ir(p, 'Info');
  await p.locator('.in-portada').waitFor();
  await atras();
  await p.locator('.sa-carrera').or(suCelda(p)).first().waitFor();
});

prueba('sin meta de peso, las medidas no estorban; con una, se anotan ahí mismo', { ...enFecha(SABADO), salud: { version: 1 } }, async ({ p, tocar, sinHoja }) => {
  const medidas = p.locator('.rg-cuerpo');
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await dice(medidas, 'Tus medidas Si pones una meta de peso, aquí anotas las medidas de tu cuerpo. Poner meta');
  await tocar('Poner meta');
  await tocar('Bajar');
  await tocar('Volver');
  await dice(medidas, /^Tus medidas Tu meta es bajar de peso\. Toca una para medirla\. Pecho Medir /);
  await medidas.locator('li button').first().tap();
  await tocar(/^Guardar/);
  await sinHoja();
  await dice(medidas.locator('li').first(), /^Pecho hoy [\d,]+ cm$/);
});

prueba('el cronómetro sigue aunque se salga de ahí o se cierre la app', { salud: lleno, antesDeAbrir: (p) => p.clock.install({ time: new Date(`${SABADO}T15:40:00-05:00`) }) }, async ({ p, url, tocar, boton, aviso, atras }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await cronometro(p, 'Bici');
  await p.getByRole('timer').waitFor();
  await p.clock.fastForward('12:00');
  await dice(p.getByRole('timer'), /^12:0\d$/);
  await dice(p.locator('.sa-van p').first(), 'Van 202 min esta semana');
  await tocar('Pausar');
  await boton('Seguir').waitFor();
  await p.clock.fastForward('10:00');
  await dice(p.getByRole('timer'), /^12:0\d$/);
  await tocar('Seguir');
  await boton('Pausar').waitFor();
  await atras();
  await aviso('El tiempo sigue corriendo');
  await dice(p.locator('.sa-vas'), /^Bici: vas en 12:\d\d$/);
  await p.clock.fastForward('13:00');
  await p.goto(url);
  // Lo que está pasando va de primero.
  await dice(paraHoy(p).first(), /^Bici Vas en 25:\d\d Ver$/);
  await tocar('Ver: Bici');
  await tocar('Terminar');
  await aviso('Montaste en bici 25 minutos');
  igual((await deHoy(p)).at(-1), ['bici', 25]);
  igual((await suyo(p)).marcha, null);
  await tocar('Deshacer');
  await ir(p, 'Registros');
  await dice(p.locator('.sa-vas'), /^Bici: vas en 25:\d\d$/);
});

prueba('si se quedó prendido, pregunta cuánto fue de verdad', { salud: lleno, antesDeAbrir: (p) => p.clock.install({ time: new Date(`${SABADO}T08:00:00-05:00`) }) }, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await cronometro(p, 'Caminar');
  await p.getByRole('timer').waitFor();
  await p.clock.fastForward('09:00:00');
  await tocar('Terminar');
  await p.getByRole('dialog', { name: '¿Cuánto fue?' }).waitFor();
  await dice(p.locator('.hoja'), /El cronómetro va en 9:00:\d\d\. Parece que se quedó prendido\./);
  await tocar(/^Anotar \d+ min$/);
  await aviso(/^Caminaste \d+ minutos hoy/);
  await sinHoja();
  igual((await suyo(p)).marcha, null);
});

prueba('uno de menos de un minuto no queda anotado, y uno en pausa se puede botar', DE_HOY, async ({ p, tocar, aviso }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Registros');
  await cronometro(p);
  await tocar('Terminar');
  await aviso('Fue menos de un minuto: no quedó anotado');
  await cronometro(p);
  await tocar('Pausar');
  await tocar('No anotarlo');
  await aviso('No quedó anotado');
  igual((await suyo(p)).movs.length, lleno.movs.length);
});

const ALAS = (hora, x) => ({ salud: { ...lleno, ...x }, antesDeAbrir: (p) => p.clock.install({ time: new Date(`${SABADO}T${hora}:00-05:00`) }) });
const sinHoy = lleno.tomas.slice(0, -1);
const aMedirme = (p) => p.locator('.so-puertas').getByRole('button', { name: /^Pulso y fuerza/ }).tap();

prueba('las dos de fuerza, de corrido, y con ellas cambia la respuesta', ALAS('07:00', { tomas: sinHoy }), async ({ p, tocar, aviso, boton }) => {
  await tocar('Abrir Salud');
  await dice(p.locator('.sa-toca p'), 'Hoy te toca medirte otra vez.');
  await p.locator('.sa-toca').getByRole('button', { name: 'Medirme' }).tap();
  await dice(grande(p), 'Hoy te toca');
  await tocar('Hacer las dos');
  await dice(encima(p).locator('.sa-respuesta'), 'Antes de empezar');
  await tocar('Empecemos');
  await p.getByRole('heading', { name: 'Pararme de una silla' }).waitFor();
  await tocar('Empezar los 30 segundos');
  await correElReloj(p, 3, '00:31');
  await dice(encima(p).locator('.sa-otra'), '¿Cuántas veces te paraste?');
  await tocar('Sumar 1 vez');
  await tocar('Guardar y seguir');
  await p.getByRole('heading', { name: 'Aguantar en plancha' }).waitFor();
  await tocar('Empezar');
  await correElReloj(p, 5, '00:58');
  await tocar('Toca aquí cuando pares');
  const aguanto = await cuantas(p);
  cierto(aguanto >= 57 && aguanto <= 62, `aguantó ${aguanto} segundos`);
  await tocar('Guardar');
  await aviso('Quedaron tus medidas de hoy');
  await dice(grande(p), /^Sí, en /);
  const t = (await suyo(p)).tomas.at(-1);
  igual([t.fecha, t.pulso, t.plancha], [SABADO, undefined, aguanto]);
  // Una sola vez «Deshacer» quita las dos.
  await boton('Deshacer').tap();
  await p.locator('.sa-toca').waitFor();
  igual((await suyo(p)).tomas.length, sinHoy.length);
});

prueba('el pulso se toma al despertar, tres mañanas: lo pide Sueño y ahí se queda', ALAS('06:40', { tomas: sinHoy }), async ({ p, tocar, aviso }) => {
  await tocar('Abrir Salud');
  await ir(p, 'Sueño');
  await dice(p.locator('.so-toca p'), 'Hoy toca el pulso Antes de levantarte. Es la primera de tres mañanas.');
  await tocar('Tomarlo');
  await p.getByRole('heading', { name: 'Pulso en reposo' }).waitFor();
  await tocar('Empezar los 30 segundos');
  await tocarLatidos(p);
  const latidos = await cuantas(p);
  cierto(latidos > 55 && latidos < 75, `contó ${latidos} latidos por minuto`);
  await tocar('Guardar');
  await aviso('Quedó tu pulso. Mañana otra vez, al despertar');
  igual((await suyo(p)).tomas.at(-1).pulso, latidos);
  igual(await secciones(p).locator('[aria-current]').innerText(), 'Sueño');
  igual(await p.locator('.so-toca').count(), 0);
});

prueba('la primera vez, sin nada de antes. Si queda a medias, dice qué falta y sigue desde ahí', ALAS('07:00', { movs: [], tomas: [], noches: [] }), async ({ p, tocar, aviso }) => {
  const significa = encima(p).locator('.sa-masmenos ~ .sa-como');
  await tocar('Abrir Salud');
  // La meta es de ejercicio: que no se confunda con los latidos.
  await dice(p.locator('.contenido .sa-titulo').first(), 'Tu ejercicio Meta de la semana: 150 minutos. Son unos 30 minutos, cinco días. Caminar también cuenta. Cambiar la meta');
  await tocar('Medirme por primera vez');
  await dice(grande(p), 'Tres medidas');
  await p.getByRole('button', { name: /^Medir solo: Pulso/ }).tap();
  await tocar('Empezar los 30 segundos');
  await tocarLatidos(p);
  await dice(significa, 'Son latidos por minuto. En reposo, lo normal en un adulto es de 60 a 100.');
  for (let i = 0; i < 31; i++) await tocar('Sumar 1 latido por minuto');
  await dice(significa, /Si siempre te sale así, háblalo con el médico\.$/);
  await tocar('Guardar');
  await encima(p).waitFor({ state: 'detached' });
  await dice(grande(p), 'Falta la fuerza');
  await tocar('Hacer las dos');
  await tocar('Empecemos');
  await tocar('Empezar los 30 segundos');
  await correElReloj(p, 3, '00:09');
  // Se dibuja cuando ya se sabe el ancho, un instante después.
  await p.locator('.sa-en-vivo svg').waitFor();
  await correElReloj(p, 0, '00:22');
  // De 14 a 22 no se llega de a uno: se corre la regla.
  const regla = await encima(p).getByRole('slider', { name: 'Las veces que te paraste' }).boundingBox();
  await arrastrar(p, [regla.x + 260, regla.y + 30], [regla.x + 260 - 8 * 15, regla.y + 32]);
  await p.waitForFunction(() => document.querySelector('.sa-encima .sa-masmenos b').textContent !== '14');
  const veces = await cuantas(p);
  cierto(veces >= 20 && veces <= 22, `la regla quedó en ${veces}`);
  await dice(significa, /^Es tu punto de partida/);
  await tocar('Guardar y seguir');
  await tocar('Salir. Lo que ya mediste queda guardado');
  await aviso('Quedaron tus medidas de hoy');
  await dice(p.locator('.sa-lo-que-falta p'), 'Te falta la plancha.');
  await aMedirme(p);
  await dice(grande(p), 'La plancha');
  await tocar('Medir la que falta');
  await tocar('Empezar');
  await correElReloj(p, 5, '00:20');
  await tocar('Toca aquí cuando pares');
  await tocar('Guardar');
  await dice(grande(p), 'En un mes te cuento');
  const [t, ...mas] = (await suyo(p)).tomas;
  igual([Object.keys(t).sort(), t.silla, mas.length], [['fecha', 'id', 'plancha', 'pulso', 'silla'], veces, 0]);
  igual(await p.locator('.sa-lo-que-falta').count(), 0);
});

prueba('si se sale sin medir nada, no pasa nada', { ...DE_HOY, salud: { ...lleno, tomas: sinHoy } }, async ({ p, tocar, atras }) => {
  await tocar('Abrir Salud');
  await aMedirme(p);
  await p.getByRole('button', { name: /^Medir solo: Pulso/ }).tap();
  await atras();
  await encima(p).waitFor({ state: 'detached' });
  igual((await suyo(p)).tomas.length, sinHoy.length);
});

prueba('una medida, mes por mes: se corrige, se borra, y la respuesta cambia', DE_HOY, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await dice(grande(p), 'Sí, en las tres');
  await p.getByRole('button', { name: /^Pulso en reposo/ }).tap();
  await dice(p.locator('.hoja .sa-meses'), /^Septiembre|^septiembre|\d/i);
  await p.locator('.sa-meses button').last().tap();
  await p.getByRole('dialog', { name: 'Pulso en reposo' }).last().waitFor();
  for (let i = 0; i < 14; i++) await tocar('Sumar 1 latido por minuto');
  await tocar('Guardar');
  await aviso('Quedó corregido');
  await tocar('Cerrar');
  await sinHoja();
  await dice(grande(p), 'Sí, en dos de tres');
  await tocar('Deshacer');
  await dice(grande(p), 'Sí, en las tres');
});

prueba('la meta de la semana se cambia, y se ve en la carrera y en Inicio', DE_HOY, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await tocar('Cambiar la meta');
  for (let i = 0; i < 5; i++) await tocar('Sumar 10 minutos');
  await tocar('Guardar');
  await aviso('Tu meta quedó en 200 minutos');
  await sinHoja();
  await dice(p.locator('.sa-titulo p').first(), 'Meta de la semana: 200 minutos Cambiar la meta');
  await tocar('Volver');
  await dice(suCelda(p), 'Salud 190 min');
});

prueba('una semana se abre, y ahí se anota lo que faltó', DE_HOY, async ({ p, tocar, aviso, sinHoja }) => {
  await tocar('Abrir Salud');
  await p.getByRole('button', { name: /^Semana del 7 de diciembre/ }).tap();
  await dice(p.locator('.hoja'), /^Semana del 7 de diciembre 140 de 150 minutos/);
  await tocar('Anotar algo de esa semana');
  await dice(p.locator('.hoja').last().locator('.campo'), /El día/);
  await p.getByRole('button', { name: /^Anotar \d+ min$/ }).tap();
  await aviso(/el 7 de diciembre/);
  await tocar('Cerrar');
  await sinHoja();
});

prueba('Alimentación tiene en cuenta los días que de verdad me moví: Inicio lo dice, y se contesta en Salud', { ...DE_HOY, comida }, async ({ p, tocar, aviso, boton }) => {
  const suya = async () => {
    const { cuerpo, nivelVisto } = await guardado(p, 'alimentacion');
    return [cuerpo.actividad, nivelVisto ?? ''];
  };
  const noCuadra = paraHoy(p, 'Tu meta de comida');
  await dice(noCuadra, 'Tu meta de comida ya no cuadra Te mueves más de lo que dijiste Ver');
  await tocar('Ver: Tu meta de comida ya no cuadra');
  await dice(p.locator('.sa-comida'), /^Tu comida lo tiene en cuenta Hoy te moviste 40 minutos\. Tu meta de comida ya cuenta con eso\. En Alimentación dijiste que te movías 1 o 2 días por semana\. .*2, 3, 4 y 4/);
  await tocar('Subir mi meta a 2.062 kcal');
  await aviso('Tu meta de comida subió a 2.062 kcal');
  await dice(p.locator('.sa-comida'), /Hoy te moviste 40 minutos\. Tu meta de comida ya cuenta con eso\./);
  igual(await suya(), ['moderado', SABADO]);
  await tocar('Deshacer');
  await boton('Subir mi meta a 2.062 kcal').waitFor();
  igual(await suya(), ['ligero', '']);
  // Si contesta que la deja, no vuelve a preguntar por un tiempo.
  await tocar('Dejarla en 1.829');
  await aviso('Tu meta de comida sigue en 1.829 kcal');
  await dice(p.locator('.sa-comida'), /Tu meta de comida es de 1\.829 kcal y cuenta con que te mueves 1 o 2 días por semana\. Si eso cambia, aquí te aviso\.$/);
  igual(await suya(), ['ligero', SABADO]);
  await tocar('Volver');
  await suCelda(p).waitFor();
  igual(await noCuadra.count(), 0);
});

prueba('una semana vacía no cuenta como quieta hasta preguntar', { ...DE_HOY, salud: { ...lleno, movs: lleno.movs.filter((m) => m.fecha < '2026-12-07' || m.fecha > '2026-12-13') }, comida }, async ({ p, tocar, aviso }) => {
  await suCelda(p).waitFor();
  igual(await paraHoy(p, 'Tu meta de comida').count(), 0);
  await tocar('Abrir Salud');
  await dice(p.locator('.sa-comida'), /De la semana del 7 de diciembre no hay nada\. ¿No te moviste, o no lo anotaste\? No me moví No lo anoté$/);
  await tocar('No me moví');
  await aviso('Listo, esa semana cuenta');
  igual((await suyo(p)).vacias, { '2026-12-07': 'quieto' });
});

prueba('si la meta de comida se puso a mano, no se toca ni se propone nada', { ...DE_HOY, comida: { ...comida, metaKcal: 2000 } }, async ({ p, tocar }) => {
  await suCelda(p).waitFor();
  igual(await paraHoy(p, 'Tu meta de comida').count(), 0);
  await tocar('Abrir Salud');
  await p.locator('.sa-carrera svg').waitFor();
  igual(await p.locator('.sa-comida').count(), 0);
});

prueba('el hábito de hacer ejercicio se marca en Hábitos o en Salud, y es una sola cuenta', { ...DE_HOY, habitos: ejemploHabitos(SABADO, { como: 'nada' }) }, async ({ p, tocar, aviso, sinHoja, atras }) => {
  const campo = p.getByRole('textbox', { name: 'Qué quieres hacer' });
  const renglon = (n) => p.locator('.h-renglon').filter({ hasText: n });
  await tocar('Abrir Hábitos');
  await tocar('Nuevo');
  await campo.fill('nadar 45 minutos');
  await dice(p.locator('.h-solo'), 'Marcarlo también en Salud Allá queda anotado. Y si allá anotas que nadaste, aquí se marca');
  // Varias veces al día no es una sola cuenta: ese pedazo no sale mientras esté unido.
  igual(await p.getByRole('heading', { name: 'Cuántas veces al día' }).count(), 0);
  await tocar('Sembrar');
  await sinHoja();
  await renglon('Nadar').locator('.h-marca').tap();
  await dice(renglon('Nadar').locator('.h-marca[aria-checked=true]'), /.*/);
  await p.waitForTimeout(300);
  igual((await deHoy(p)).at(-1), ['nadar', 45]);
  // Se devuelve con otro toque.
  await renglon('Nadar').locator('.h-marca').tap();
  await renglon('Nadar').locator('.h-marca[aria-checked=false]').waitFor();
  await p.waitForTimeout(300);
  igual(await deHoy(p), [['correr', 40]]);
  // El de cualquier ejercicio ya está: hoy se trotó, y eso se corrige allá.
  await tocar('Nuevo');
  await campo.fill('hacer ejercicio');
  await tocar('Sembrar');
  await sinHoja();
  await dice(renglon('Hacer ejercicio'), /Lo anotaste en Salud$/);
  await renglon('Hacer ejercicio').locator('.h-marca').tap();
  await aviso('Este se corrige en Salud, donde lo anotaste.');
  // Desde Salud también se marca.
  await atras();
  await tocar('Anotar');
  await tocar('Un ejercicio');
  await escribe(p, 'nadé 45 minutos');
  await tocar('Guardar');
  await aviso('Quedó anotado: Nadar');
  await tocar('Volver');
  await dice(suCelda(p, 'habitos'), 'Hábitos 2 de 2');
});

prueba('Almanaque dice cuándo toca medirse, y lo que se hizo queda tachado', { ...enFecha('2027-01-26'), salud: lleno, almanaque: ejemploAlmanaque(SABADO) }, async ({ p, tocar }) => {
  // Lo que falta tomarse va antes, y esto queda con las otras.
  await tocar(/^Ver las otras/);
  await dice(paraHoy(p, 'Medirme'), 'Medirme otra vez Te toca hoy Medirme');
  await tocar('Abrir Almanaque');
  await p.getByText('Medirme otra vez').first().waitFor();
});

prueba('«atrás» cierra una cosa a la vez y vuelve a Cómo voy antes de salir', DE_HOY, async ({ p, tocar, atras }) => {
  await tocar('Abrir Salud');
  await aMedirme(p);
  await tocar('Hacerlas otra vez hoy');
  await atras();
  await encima(p).waitFor({ state: 'detached' });
  await p.getByRole('heading', { name: 'Pulso y fuerza', level: 1 }).waitFor();
  // A Tu cuerpo se puede entrar por aquí, y «atrás» devuelve aquí.
  await p.getByRole('button', { name: /^Tu cuerpo/ }).tap();
  await p.getByRole('heading', { name: 'Tu cuerpo', level: 1 }).waitFor();
  await atras();
  await p.getByRole('heading', { name: 'Pulso y fuerza', level: 1 }).waitFor();
  await atras();
  await p.getByRole('heading', { name: 'Salud', level: 1 }).waitFor();
  igual(await secciones(p).locator('[aria-current]').innerText(), 'Cómo voy');
  await atras();
  await suCelda(p).waitFor();
});

prueba('con el movimiento apagado se ve todo, quieto', { ...DE_HOY, quieto: true }, async ({ p, tocar }) => {
  await tocar('Abrir Salud');
  await dice(grande(p), 'Sí, en las tres');
  await p.waitForTimeout(200);
  const cuerpos = () => p.locator('.contenido svg path').evaluateAll((l) => l.map((e) => e.getAttribute('d')).join());
  const antes = await cuerpos();
  cierto(antes.length > 500, 'no se dibujó la carrera');
  await p.waitForTimeout(400);
  igual(await cuerpos(), antes, 'algo se movió');
  await ir(p, 'Registros');
  await cronometro(p);
  const cuerpo = () => encima(p).locator('.yo').innerHTML();
  const quieto = await cuerpo();
  await p.waitForTimeout(1300);
  igual(await cuerpo(), quieto, 'el cuerpo del cronómetro se movió');
  await dice(p.getByRole('timer'), /^0:0[1-9]$/);
});

await correr();
