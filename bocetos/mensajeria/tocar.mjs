/* Lo que haría una persona, tocando: node bocetos/mensajeria/tocar.mjs [parte…]
   Cada parte es aparte y van a la vez. Con SIN_ARMAR=1 usa el boceto que ya está armado. */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { armar } from './armar.mjs';

const pagina = process.env.SIN_ARMAR ? join(import.meta.dirname, 'dist/la-mensajeria.html') : await armar();
const { chromium } = createRequire(import.meta.url)('playwright');
const nav = await chromium.launch();
let [bien, mal] = [0, 0];

async function persona(parte) {
  const p = await (await nav.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'es-CO', timezoneId: 'America/Bogota' })).newPage();
  p.setDefaultTimeout(5000);
  const ve = (que, si, mas = '') => (si ? bien++ : (mal++, console.log(`MAL [${parte}] ${que}`, mas)));
  p.on('pageerror', (e) => !/ServiceWorker/.test(e.message) && ve('sin errores', false, e.message));
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/ServiceWorker/.test(m.text()) && ve('consola limpia', false, m.text()));
  await p.goto(`file://${pagina}`);
  await p.waitForSelector('.panal-celdas');
  const campo = p.locator('.mj-campo textarea');
  const moneda = p.locator('.mj-moneda');
  const espera = (ms) => p.waitForTimeout(ms);
  return {
    p,
    ve,
    campo,
    moneda,
    espera,
    abrir: async () => {
      await p.locator('.barra-central').tap();
      await campo.waitFor();
      await espera(350);
    },
    cerrar: async () => {
      await p.getByRole('button', { name: 'Cerrar', exact: true }).last().tap();
      await espera(450);
    },
    escribir: async (t) => {
      await campo.tap();
      await campo.fill(t);
      await espera(250);
    },
    /** Sigue escribiendo al final, letra por letra. */
    seguir: async (t) => {
      await campo.tap();
      await campo.press('Control+End');
      await campo.pressSequentially(t, { delay: 12 });
      await espera(250);
    },
    escribiendo: () => campo.evaluate((e) => e === document.activeElement),
    boton: (n) => p.getByRole('button', { name: n, exact: true }),
    tarjeta: (t) => p.locator('.mj-encargo', { hasText: t }),
    tarjetas: async () => (await p.locator('.mj-encargo .mj-dice').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ').trim()),
    aviso: () => p.locator('#avisos').innerText(),
    repartir: async () => {
      await moneda.tap();
      await campo.waitFor({ state: 'detached' });
      await p.waitForFunction(() => !document.querySelector('.mj-abeja') && /Repartidas|Quedó/.test(document.querySelector('#avisos').innerText), null, { timeout: 9000 });
      await espera(500);
    },
    deshacer: async () => {
      await p.getByRole('button', { name: 'Deshacer', exact: true }).last().tap();
      await espera(500);
    },
    /** Entra a la celda, mira qué dice y vuelve. */
    mirar: async (cual, ...textos) => {
      await p.locator(`.panal-celdas .celda.modulo-${cual}`).tap();
      await espera(900);
      const t = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
      for (const x of textos) ve(`en ${cual} está «${x}»`, t.includes(x), t.slice(0, 500));
      await p.goBack();
      await espera(500);
      return t;
    },
  };
}

const PARTES = {
  async escribir(x) {
    const { p, ve, campo, moneda, espera, tarjetas } = x;
    await x.abrir();
    ve('la moneda empieza apagada', await moneda.isDisabled());
    ve('no abre el teclado solo', !(await x.escribiendo()));
    ve('se puede escoger uno, como siempre', (await p.locator('.anotar-que button').count()) === 8);
    await p.locator('.mj-pista button').tap();
    await espera(300);
    ve('el ejemplo da tres', (await tarjetas()).length === 3, await tarjetas());
    ve('el ejemplo abre el teclado', await x.escribiendo());
    await p.locator('.mj-quitar').nth(1).tap();
    await espera(350);
    ve('quitar deja dos', (await tarjetas()).length === 2);
    ve('quitar no cierra el teclado', await x.escribiendo());
    ve('lo quitado queda tachado', (await p.locator('.mj-espejo .mj-fuera').innerText()).startsWith('caminé'));
    await x.seguir(', me tomé dos vasos de agua');
    ve('lo quitado sigue por fuera', !(await tarjetas()).join().includes('Caminaste') && (await tarjetas()).length === 3, await tarjetas());
    await x.boton('Traer la que quitaste').tap();
    await espera(200);
    ve('y se puede traer', (await tarjetas()).join().includes('Caminaste') && (await tarjetas()).length === 4, await tarjetas());
    await x.repartir();
    // Falta la plata.
    await x.abrir();
    ve('después de repartir empieza en blanco', (await campo.inputValue()) === '');
    await x.escribir('Compré pan');
    ve('sin plata no se reparte', await moneda.isDisabled());
    const cuanto = p.locator('.mj-pide input');
    await cuanto.tap();
    await cuanto.pressSequentially('8500', { delay: 25 });
    await espera(200);
    ve('la plata se escribe ahí mismo', (await cuanto.inputValue()) === '$ 8.500', await cuanto.inputValue());
    ve('y queda en la tarjeta', (await tarjetas())[0].startsWith('Gastaste $ 8.500'), await tarjetas());
    ve('la casilla sigue ahí mientras se escribe', await cuanto.evaluate((e) => e === document.activeElement));
    await x.repartir();
    // Cerrar sin repartir no pierde lo escrito.
    await x.abrir();
    await x.escribir('Lavé el tanque, se acabó el arroz y caminé media hora');
    // Sin esperar a que termine de irse.
    await p.locator('.mj-quitar').nth(2).tap();
    await x.cerrar();
    await x.abrir();
    ve('el borrador sigue', (await campo.inputValue()).startsWith('Lavé el tanque, se acabó'), await campo.inputValue());
    ve('y lo quitado sigue quitado', (await tarjetas()).length === 2, await tarjetas());
    await x.repartir();
    await x.mirar('finanzas', '8.500');
    await x.mirar('mercado', 'Arroz');
    await x.mirar('casa', 'Lavar el tanque');
    await x.abrir();
    await p.locator('.anotar-que .modulo-finanzas').tap();
    await espera(700);
    ve('escoger uno abre su hoja', (await p.locator('.hoja').count()) >= 1);
  },

  async corregir(x) {
    const { p, ve, campo, espera, tarjeta, tarjetas } = x;
    const abiertas = () => p.locator('.mj-encargo.abierta').count();
    const casilla = (t) => p.locator('.mj-encargo.abierta .mj-escribe', { hasText: t }).locator('input, textarea');
    const escoge = async (t) => {
      await p.locator('.mj-encargo.abierta .opcion', { hasText: new RegExp(`^${t}$`) }).tap();
      await espera(120);
    };
    const enNequi = async () => Number(/Nequi \$ ([\d.]+)/.exec(await x.mirar('finanzas'))?.[1].replaceAll('.', ''));
    const habia = await enNequi();
    await x.abrir();
    await x.escribir('Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado');
    await tarjeta('Gastaste').locator('.mj-cara').tap();
    await espera(400);
    ve('se abre una', (await abiertas()) === 1);
    ve('y se cierra el teclado', !(await x.escribiendo()));
    ve('el pedazo se marca', (await p.locator('.mj-espejo .mj-esta').innerText()).startsWith('Me gasté'));
    await tarjeta('Caminaste').locator('.mj-cara').tap();
    await espera(400);
    ve('solo una a la vez', (await abiertas()) === 1 && (await p.locator('.mj-encargo.abierta').innerText()).includes('Caminaste'));
    await tarjeta('Gastaste').locator('.mj-cara').tap();
    await espera(400);
    await casilla('Cuánto').tap();
    await casilla('Cuánto').fill('30000');
    await escoge('Mercado');
    await escoge('Nequi');
    await escoge('Ayer');
    ve('la tarjeta cuenta lo corregido', /Gastaste \$ 30\.000 Finanzas · .*Mercado.*Nequi.*ayer|Gastaste \$ 30\.000 Finanzas · .*Ayer/i.test((await tarjetas())[0]), await tarjetas());
    await x.boton('Listo').tap();
    await espera(400);
    ve('Listo la cierra', (await abiertas()) === 0);
    await x.seguir(', leí 20 minutos antes de dormir');
    ve('seguir escribiendo no pierde lo corregido', (await tarjetas())[0].includes('30.000') && (await tarjetas()).length === 4, await tarjetas());
    // Las palabras del pedazo cambian: lo corregido se va con él.
    const todo = await campo.inputValue();
    await campo.fill(todo.replace('el almuerzo', 'el almuerzo de ayer'));
    await espera(250);
    ve('ni cambiarle las palabras', (await tarjetas())[0].includes('30.000'), await tarjetas());
    // Va a otra celda.
    await tarjeta('Caminaste').locator('.mj-cara').tap();
    await espera(400);
    await x.boton('Va a otra celda').tap();
    await espera(400);
    ve('salen todas las celdas', (await p.locator('.mj-panalito button').count()) === 8);
    await p.locator('.mj-panalito .modulo-almanaque').tap();
    await espera(400);
    ve('se fue al almanaque', (await tarjetas())[1].includes('El almanaque'), await tarjetas());
    ve('y dice que ya lo sabe', (await tarjetas())[1].includes('La próxima vez ya lo sé'), await tarjetas());
    ve('sigue abierta para revisarla', (await abiertas()) === 1);
    await campo.tap();
    await espera(400);
    ve('volver a escribir la cierra', (await abiertas()) === 0);
    // Se quita la corregida y vuelve igual.
    await p.locator('.mj-quitar').first().tap();
    await espera(350);
    await x.boton('Traer la que quitaste').tap();
    await espera(200);
    ve('la que vuelve sigue corregida', (await tarjetas())[0].includes('30.000'), await tarjetas());
    await x.repartir();
    ve('avisa cuántas', (await x.aviso()).includes('Repartidas las 4'), await x.aviso());
    ve('salió de Nequi, y ya corregido', (await enNequi()) === habia - 30_000, [habia, await enNequi()]);
    // Deshacer devuelve lo escrito, con lo corregido.
    await x.abrir();
    ve('quedó en blanco', (await campo.inputValue()) === '');
    await x.escribir('Me gasté 7 mil en un café');
    await x.repartir();
    await x.deshacer();
    await x.abrir();
    ve('Deshacer devuelve lo escrito', (await campo.inputValue()) === 'Me gasté 7 mil en un café', await campo.inputValue());
    await x.escribir('');
    ve('borrar todo vuelve al comienzo', (await p.locator('.anotar-que').count()) === 1);
  },

  async ajena(x) {
    const { p, ve, moneda, espera, tarjetas } = x;
    const celdas = () => p.locator('.panal-celdas .celda.modulo-estanteria').count();
    ve('empieza sin La estantería', (await celdas()) === 0);
    await x.abrir();
    await x.escribir('Me terminé de leer Cien años de soledad');
    ve('dice que no la tiene', (await tarjetas())[0].includes('no está en tu colmena'), await tarjetas());
    ve('y así no se reparte', await moneda.isDisabled());
    await x.boton('Agregar a mi colmena').tap();
    await espera(200);
    ve('agregarla no cierra el teclado', await x.escribiendo());
    ve('ahora sí', !(await moneda.isDisabled()));
    await x.repartir();
    ve('la celda ya está', (await celdas()) === 1);
    ve('y lo cuenta', (await x.aviso()).includes('La estantería ya está en tu colmena'), await x.aviso());
    await x.deshacer();
    ve('Deshacer también la quita', (await celdas()) === 0);
    await x.abrir();
    ve('y devuelve lo escrito, con el sí', !(await moneda.isDisabled()));
    await x.repartir();
    await x.mirar('estanteria', 'Cien años de soledad');
    // Sin decir que sí, lo demás se reparte y eso queda escrito.
    await x.abrir();
    ve('ahora es una más para escoger', (await p.locator('.anotar-que button').count()) === 9);
    await x.escribir('Me terminé de leer La vorágine y tomé agua');
    ve('ya la conoce', !(await tarjetas())[0].includes('no está'), await tarjetas());
  },

  async ensenar(x) {
    const { p, ve, campo, espera, tarjetas } = x;
    const ayuda = async () => {
      await x.boton('Qué le puedo decir').tap();
      await espera(450);
    };
    const mias = async () => {
      await p.getByText('Lo que le enseñé', { exact: true }).tap();
      await espera(250);
    };
    await x.abrir();
    await x.escribir('Fui donde el Mono');
    ve('lo que ya le había enseñado', (await tarjetas())[0]?.includes('gimnasio') && (await tarjetas())[0].includes('Me lo enseñaste tú'), await tarjetas());
    // Lo que no entiende se enseña, y la próxima vez lo sabe.
    await x.escribir('Me echaron del trabajo');
    ve('no lo entiende', (await p.locator('.mj-suelta').count()) === 1);
    await x.boton('Ánimo').tap();
    await espera(200);
    ve('escoger la celda no cierra el teclado', await x.escribiendo());
    ve('se ven los siete climas, o solo al diario', (await p.locator('.mj-pide .opcion').count()) === 8);
    await p.locator('.mj-pide .opcion', { hasText: 'Tristeza' }).tap();
    await espera(250);
    ve('escogido', (await tarjetas())[0]?.startsWith('Lluvia') && (await tarjetas())[0].includes('La próxima vez ya lo sé'), await tarjetas());
    await x.repartir();
    await x.abrir();
    await x.escribir('hoy me echaron del trabajo y compré galletas');
    ve('ya lo aprendió', (await tarjetas())[0]?.startsWith('Lluvia') && (await tarjetas())[0].includes('Me lo enseñaste tú'), await tarjetas());
    await x.repartir();
    ve('avisa que algo quedó', (await x.aviso()).includes('sigue escrito'), await x.aviso());
    await x.abrir();
    ve('lo incompleto sigue ahí', (await campo.inputValue()) === 'compré galletas', await campo.inputValue());
    // La ayuda.
    await x.escribir('');
    ve('todavía explica', (await p.locator('.mj-pista').count()) === 1);
    await ayuda();
    ve('hay ejemplos de cada módulo', (await p.locator('.mj-ejemplos').count()) === 8 && (await p.locator('.mj-ejemplos button').count()) === 24, await p.locator('.mj-ejemplos button').count());
    await mias();
    ve('están las tres que sabe', (await p.locator('.mj-mias li').count()) === 3, await p.locator('.mj-mias').innerText());
    await p.getByRole('button', { name: 'Olvidar: Fui donde el Mono' }).tap();
    await espera(250);
    ve('olvidar la quita', (await p.locator('.mj-mias li').count()) === 2);
    await x.deshacer();
    ve('y se puede deshacer', (await p.locator('.mj-mias li').count()) === 3);
    await p.getByRole('button', { name: 'Olvidar: Fui donde el Mono' }).tap();
    await p.getByText('Ejemplos', { exact: true }).tap();
    await espera(250);
    const ejemplo = p.locator('.mj-ejemplos button').first();
    const dice = await ejemplo.innerText();
    await ejemplo.tap();
    await espera(500);
    ve('tocar un ejemplo lo deja escrito', (await campo.inputValue()) === dice && (await tarjetas()).length === 1, await campo.inputValue());
    ve('y la ayuda se cierra', (await p.locator('.hoja').count()) === 1);
    await x.escribir('Fui donde el Mono');
    ve('lo olvidado ya no se entiende', (await p.locator('.mj-suelta').count()) === 1, await tarjetas());
    await x.boton('Otra').tap();
    await espera(400);
    await p.locator('.mj-suelta .modulo-salud').tap();
    await espera(300);
    ve('desde la colmena en pequeño también', (await tarjetas())[0]?.includes('Salud'), await tarjetas());
    // Quitar lo que se escogió mal vuelve a preguntar.
    await p.locator('.mj-quitar').first().tap();
    await espera(250);
    ve('quitarla vuelve a preguntar', (await p.locator('.mj-suelta').count()) === 1);
    await x.escribir('Tomé agua');
    await x.repartir();
    await x.abrir();
    ve('después de tres veces ya no explica', (await p.locator('.mj-pista').count()) === 0);
    ve('y se sigue pudiendo preguntar', (await x.boton('Qué le puedo decir').count()) === 1);
  },
};

PARTES.cuento = async (x) => {
  const { p, ve, campo, espera, tarjetas } = x;
  const sueltas = () => p.locator('.mj-suelta').count();
  await x.abrir();
  await x.escribir('Vi a Camila en el parque. Está más flaca. Me contó que se va a casar');
  ve('un cuento es una sola tarjeta', (await sueltas()) === 1, await sueltas());
  await x.boton('Al diario').tap();
  await espera(350);
  ve('va completo al diario', (await tarjetas())[0]?.includes('Para tu diario') && (await tarjetas())[0].includes('Vi a Camila en el parque. Está más flaca'), await tarjetas());
  ve('un cuento no se aprende', !(await tarjetas())[0].includes('La próxima vez'), await tarjetas());
  // Lo que se escribe después es aparte.
  await x.seguir('. Me robaron la bicicleta');
  ve('lo que sigue se pregunta aparte', (await sueltas()) === 1 && (await tarjetas()).length === 1, [await sueltas(), await tarjetas()]);
  await x.boton('Ánimo').tap();
  await espera(300);
  await p.locator('.mj-pide .opcion', { hasText: 'Solo al diario' }).tap();
  await espera(350);
  ve('también se puede solo contar', (await tarjetas()).length === 2 && (await tarjetas())[1].includes('Para tu diario'), await tarjetas());
  await x.repartir();
  await x.mirar('animo');
  await x.abrir();
  // Si eran cosas distintas, se separan.
  await x.escribir('Me sacaron una muela. Se dañó la nevera');
  ve('van juntas', (await sueltas()) === 1);
  await x.boton('Separar').tap();
  await espera(350);
  ve('y se separan', (await sueltas()) === 2, await sueltas());
  await x.boton('Almanaque').first().tap();
  await espera(350);
  ve('cada una a su celda', (await sueltas()) === 1 && (await tarjetas())[0]?.includes('El almanaque'), await tarjetas());
  // Lo que no se hizo, o lo hizo otro, no se anota solo.
  await x.escribir('Hoy no caminé');
  ve('no caminar no es caminar', (await tarjetas()).length === 0 && (await sueltas()) === 1, await tarjetas());
  await x.escribir('Mi hermano se gastó 50 mil');
  ve('lo de otro no es de uno', (await tarjetas()).length === 0 && (await sueltas()) === 1, await tarjetas());
  ve('y no se reparte solo', await x.moneda.isDisabled());
  ve('lo escrito sigue igual', (await campo.inputValue()) === 'Mi hermano se gastó 50 mil');
};

const pedidas = process.argv.slice(2);
await Promise.all(
  Object.entries(PARTES)
    .filter(([k]) => !pedidas.length || pedidas.includes(k))
    .map(async ([k, parte]) => {
      const x = await persona(k);
      await parte(x).catch(async (e) => {
        mal++;
        console.log(`SE PARÓ [${k}]`, e.message.split('\n').slice(0, 5).join('\n'));
        await x.p.screenshot({ path: join(import.meta.dirname, `dist/se-paro-${k}.png`) });
      });
    }),
);
await nav.close();
console.log(`${bien} bien, ${mal} mal`);
