/* Mensajería: anotar todo junto desde Inicio, como lo haría una persona. */
import { deLaMensajeria } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, guardado, guardarApp, HOY, igual, prueba, sembrar } from './ayuda.mjs';

const { finanzas, alimentacion, estanteria: _, ...demas } = deLaMensajeria(HOY, ALIMENTOS);
/** Tiene todos menos Estantería. */
const casiTodos = { datos: finanzas, comida: alimentacion, ...demas, ancho: 360, alto: 740 };

/** Lo que hace una persona con la hoja. */
function manos(t) {
  const { p } = t;
  const ve = (que, si, mas) => cierto(si, `${que}${mas === undefined ? '' : `: ${JSON.stringify(mas)}`}`);
  const campo = p.locator('.mj-campo textarea');
  const moneda = p.locator('.mj-moneda');
  const espera = (ms) => p.waitForTimeout(ms);
  return {
    ...t,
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
      const dice = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
      for (const x of textos) ve(`en ${cual} está «${x}»`, dice.includes(x), dice.slice(0, 500));
      await t.atras();
      await espera(500);
      return dice;
    },
  };
}

prueba('se escribe, se quita, se completa y se reparte', casiTodos, async (t) => {
  const x = manos(t);
  const { p, ve, campo, moneda, espera, tarjetas } = x;
  await x.abrir();
  ve('la moneda empieza apagada', await moneda.isDisabled());
  ve('no abre el teclado solo', !(await x.escribiendo()));
  ve('se puede escoger uno, como siempre', (await p.locator('.anotar-que button').count()) === 7);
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
  await x.escribir('Estoy cansado, se acabó el arroz y caminé media hora');
  // Sin esperar a que termine de irse.
  await p.locator('.mj-quitar').nth(2).tap();
  await x.cerrar();
  await x.abrir();
  ve('el borrador sigue', (await campo.inputValue()).startsWith('Estoy cansado, se acabó'), await campo.inputValue());
  ve('y lo quitado sigue quitado', (await tarjetas()).length === 2, await tarjetas());
  await x.repartir();
  await x.mirar('finanzas', '8.500');
  await x.mirar('mercado', 'Arroz');
  ve('el clima quedó en Ánimo', (await guardado(p, 'animo')).marcas.some((m) => m.fecha === HOY));
  await x.abrir();
  await p.locator('.anotar-que .modulo-finanzas').tap();
  await espera(700);
  ve('escoger uno abre su hoja', (await p.locator('.hoja').count()) >= 1);
});

prueba('se corrige una tarjeta y se manda a otra celda', casiTodos, async (t) => {
  const x = manos(t);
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
  ve('salen todas las celdas', (await p.locator('.mj-panalito button').count()) === 7);
  await p.locator('.mj-panalito .modulo-almanaque').tap();
  await espera(400);
  ve('se fue al almanaque', (await tarjetas())[1].includes('Almanaque'), await tarjetas());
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
});

prueba('una noche dicha queda en Salud, y se le corrigen las horas', casiTodos, async (t) => {
  const x = manos(t);
  const { p, ve, espera, tarjeta, tarjetas } = x;
  await x.abrir();
  await x.escribir('Me acosté a las 11 y me levanté a las 6');
  ve('es una sola noche', (await tarjetas()).length === 1 && /^Dormiste 7.h Salud · Anoche, de 11:00 a 6:00/.test((await tarjetas())[0]), await tarjetas());
  await tarjeta('Dormiste').locator('.mj-cara').tap();
  await espera(400);
  await p.locator('.mj-encargo.abierta').getByLabel('Me desperté').fill('07:30');
  await espera(150);
  ve('cambia con la hora', /^Dormiste 8.h 30/.test((await tarjetas())[0]), await tarjetas());
  await x.boton('Antenoche').tap();
  await espera(150);
  await x.boton('Anoche').tap();
  await x.boton('Listo').tap();
  await espera(300);
  await x.repartir();
  const { noches } = await guardado(p, 'salud');
  ve('queda guardada', noches.at(-1).dormi === -60 && noches.at(-1).desperto === 450 && noches.at(-1).fecha === HOY, noches.at(-1));
});

prueba('de un módulo que no tiene: lo descarga ahí mismo, y Deshacer también lo quita', casiTodos, async (t) => {
  const x = manos(t);
  const { p, ve, moneda, espera, tarjetas } = x;
  const celdas = () => p.locator('.panal-celdas .celda.modulo-estanteria:not(.celda-nueva)').count();
  ve('empieza sin Estantería', (await celdas()) === 0);
  await x.abrir();
  await x.escribir('Me terminé de leer Cien años de soledad');
  ve('dice que no la tiene', (await tarjetas())[0].includes('está sin descargar'), await tarjetas());
  ve('y así no se reparte', await moneda.isDisabled());
  await x.boton('Descargar Estantería').tap();
  await espera(200);
  ve('descargarla no cierra el teclado', await x.escribiendo());
  ve('ahora sí', !(await moneda.isDisabled()));
  await x.repartir();
  ve('la celda ya está', (await celdas()) === 1);
  ve('y lo cuenta', (await x.aviso()).includes('Ya puedes abrir Estantería'), await x.aviso());
  await x.deshacer();
  ve('Deshacer también la quita', (await celdas()) === 0);
  await x.abrir();
  ve('y devuelve lo escrito, con el sí', !(await moneda.isDisabled()));
  await x.repartir();
  await x.mirar('estanteria', 'Cien años de soledad');
  // Sin decir que sí, lo demás se reparte y eso queda escrito.
  await x.abrir();
  ve('ahora es una más para escoger', (await p.locator('.anotar-que button').count()) === 8);
  await x.escribir('Me terminé de leer La vorágine y tomé agua');
  ve('ya la conoce', !(await tarjetas())[0].includes('sin descargar'), await tarjetas());
});

/** Ya le había enseñado dos cosas. */
const sabe = {
  mensajeria: {
    version: 1,
    veces: 0,
    aprendido: [
      { dicho: 'Fui donde el Mono', a: 'salud', clase: 'mover', pone: { cual: 'gimnasio', min: 60 } },
      { dicho: 'Me sacaron la piedra', a: 'animo', clase: 'cielo', pone: { clima: 'tormenta', punto: { viento: 0.95, altura: 0.05 } } },
    ],
  },
};
prueba('lo que no entiende se le enseña, y se puede olvidar', { ...casiTodos, ...sabe }, async (t) => {
  const x = manos(t);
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
  ve('hay ejemplos de cada módulo', (await p.locator('.mj-ejemplos').count()) === 7 && (await p.locator('.mj-ejemplos button').count()) === 21, await p.locator('.mj-ejemplos button').count());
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
});

prueba('un cuento va completo al diario, o se separa', casiTodos, async (t) => {
  const x = manos(t);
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
  ve('cada una a su celda', (await sueltas()) === 1 && (await tarjetas())[0]?.includes('Almanaque'), await tarjetas());
  // Lo que no se hizo, o lo hizo otro, no se anota solo.
  await x.escribir('Hoy no caminé');
  ve('no caminar no es caminar', (await tarjetas()).length === 0 && (await sueltas()) === 1, await tarjetas());
  await x.escribir('Mi hermano se gastó 50 mil');
  ve('lo de otro no es de uno', (await tarjetas()).length === 0 && (await sueltas()) === 1, await tarjetas());
  ve('y no se reparte solo', await x.moneda.isDisabled());
  ve('lo escrito sigue igual', (await campo.inputValue()) === 'Mi hermano se gastó 50 mil');
});

prueba('queda guardado antes de que vuelen las abejas, y si se cierra la app no se pierde nada', casiTodos, async (t) => {
  const { p } = t;
  const x = manos(t);
  await x.abrir();
  await x.escribir('Me gasté 25 mil en el almuerzo, se acabó el jabón de la ropa y me echaron del trabajo');
  await x.moneda.tap();
  await p.locator('.mj-abeja').first().waitFor();
  igual((await guardado(p, 'finanzas')).movimientos.at(-1).monto, 25000);
  igual((await guardado(p, 'mensajeria')).borrador.texto, 'me echaron del trabajo');
  await p.reload();
  await x.abrir();
  igual(await x.campo.inputValue(), 'me echaron del trabajo');
  // Lo que se escribe también sigue ahí, sin haber cerrado la hoja.
  await x.escribir('Compré galletas');
  await x.espera(700);
  await p.reload();
  await x.abrir();
  igual(await x.campo.inputValue(), 'Compré galletas');
});

prueba('Deshacer quita solo lo que se repartió', casiTodos, async (t) => {
  const { p } = t;
  const x = manos(t);
  const antes = await guardado(p, 'alimentacion');
  await x.abrir();
  await x.escribir('Me tomé dos vasos de agua, almorcé arroz con pollo y hoy peso 71 y medio');
  await x.repartir();
  const despues = await guardado(p, 'alimentacion');
  igual([(despues.agua[HOY] ?? 0) - (antes.agua[HOY] ?? 0), despues.registros.length - antes.registros.length, despues.pesos[HOY]], [500, 1, 71.5]);
  // Entretanto, en otra ventana, se toma otro vaso.
  await sembrar(p, { alimentacion: { ...despues, agua: { ...despues.agua, [HOY]: despues.agua[HOY] + 250 } }, ajustes: await guardado(p, 'ajustes') });
  await x.deshacer();
  const queda = await guardado(p, 'alimentacion');
  igual([(queda.agua[HOY] ?? 0) - (antes.agua[HOY] ?? 0), queda.registros.length, queda.pesos[HOY]], [250, antes.registros.length, antes.pesos[HOY]]);
});

prueba('con pocos módulos, el ejemplo es de lo que tiene, y lo demás se puede agregar', { mercado: demas.mercado, almanaque: demas.almanaque, ancho: 320, alto: 568 }, async (t) => {
  const { p } = t;
  const x = manos(t);
  await x.abrir();
  await p.locator('.mj-pista button').tap();
  await x.espera(300);
  igual([(await x.tarjetas()).length, await p.locator('.mj-ajena').count()], [2, 0]);
  await x.escribir('Me gasté 20 mil en el almuerzo');
  await x.boton('Descargar Finanzas').tap();
  await x.tarjeta('Gastaste').locator('.mj-cara').tap();
  await x.espera(400);
  // El calendario del celular va encima, invisible: sin Finanzas también.
  igual(await p.locator('.mj-encargo.abierta input[type=date]').evaluate((e) => getComputedStyle(e).opacity), '0');
  await x.repartir();
  igual((await guardado(p, 'ajustes')).modulos, ['mercado', 'almanaque', 'finanzas']);
  igual((await guardado(p, 'finanzas')).movimientos.map((m) => m.monto), [20000]);
});

prueba('sin internet lo ya agregado se reparte, y un módulo nuevo avisa y deja lo escrito', { ...casiTodos, sinInternet: true, permitirErrores: true }, async (t) => {
  const { p, contexto } = t;
  const x = manos(t);
  await guardarApp(p);
  await contexto.setOffline(true);
  await p.reload();
  await x.abrir();
  await x.escribir('Me gasté 9 mil en el bus');
  await x.repartir();
  await x.abrir();
  await x.escribir('Me terminé de leer Cien años de soledad y tomé agua');
  await x.boton('Descargar Estantería').tap();
  await x.moneda.tap();
  await p.locator('.aviso-error').waitFor({ timeout: 15000 });
  igual([await x.campo.inputValue(), (await guardado(p, 'ajustes')).modulos.includes('estanteria')], ['Me terminé de leer Cien años de soledad y tomé agua', false]);
  cierto(!(await x.moneda.isDisabled()), 'se puede volver a intentar');
  await contexto.setOffline(false);
  await x.repartir();
  igual((await guardado(p, 'ajustes')).modulos.includes('estanteria'), true);
});

prueba('si no carga, Anotar pregunta qué, como siempre', { ...casiTodos, permitirErrores: true, antesDeAbrir: (p) => p.route(/assets\/Mensajeria-.*\.js/, (r) => r.abort()) }, async (t) => {
  await t.tocar('Anotar');
  await t.p.locator('.anotar-que').waitFor();
  igual([await t.p.locator('.anotar-que button').count(), await t.p.locator('.mj-campo').count()], [7, 0]);
  await t.tocar('Un gasto');
  await t.p.locator('.app.modulo-finanzas').waitFor();
});

prueba('con lector de pantalla dice lo que va entendiendo, y lo de ayer lo avisa', { ...casiTodos, quieto: true, mensajeria: { version: 1, veces: 5, borrador: { texto: 'Gasté 5 mil en pan y me echaron del trabajo', dia: '2026-01-05' } } }, async (t) => {
  const { p } = t;
  const x = manos(t);
  await x.abrir();
  await p.locator('.mj-hoja [role=status]').filter({ hasText: /Gastaste \$\s5\.000, en Finanzas\. 1 sin celda/ }).waitFor();
  await p.getByText(/^Esto quedó escrito desde el .*5 de enero.*mira bien los días/).waitFor();
  await x.moneda.tap();
  await t.aviso('Quedó en su celda. Lo demás sigue escrito');
});

const LARGO = 'Hoy fue un día pesado. Me gasté 18.500 en el almuerzo, caminé 25 minutos y se acabó el jabón de la ropa. Me echaron del trabajo. Mañana a las 3 cita con el odontólogo y compré pan';
const TODO = 'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado';
const abreTarjeta = (cual) => async ({ p }) => p.locator('.mj-cara', { hasText: cual }).first().tap();
const boton = (n) => async (x) => x.boton(n).first().tap();
/** El celular se encoge al abrir el teclado. */
const teclado = async ({ p }) => {
  const { width, height } = p.viewportSize();
  await p.setViewportSize({ width, height: height - 290 });
};
/** Se va a escribir en una casilla. El celular de verdad la trae a la vista cuando sube el teclado. */
const casilla = (que) => async (x) => {
  const suya = x.p.locator('.mj-escribe', { hasText: que }).locator('input, textarea').first();
  await suya.tap();
  await teclado(x);
  await x.espera(350);
  await suya.evaluate((e) => e.scrollIntoView({ block: 'nearest' }));
};
const escribe = (que) => (x) => x.escribir(que);
const PANTALLAS = {
  comienzo: [],
  escrito: [escribe(LARGO)],
  'con teclado': [escribe(LARGO), teclado],
  'sin entender': [escribe('Me echaron del trabajo y compré pan'), boton('Otra')],
  corregir: [escribe(TODO), abreTarjeta('Gastaste'), casilla('Cuánto')],
  comida: [escribe('Almorcé sopa de guineo, arroz y jugo'), abreTarjeta('Almorzaste')],
  cita: [escribe('El jueves a las 3 tengo odontólogo'), abreTarjeta('Odontólogo')],
  'otra celda': [escribe(TODO), abreTarjeta('Gastaste'), boton('Va a otra celda')],
  ajena: [escribe('Me terminé de leer Cien años de soledad y pagué el arriendo')],
  ayuda: [boton('Qué le puedo decir')],
};
for (const [nombre, pasos] of Object.entries(PANTALLAS))
  prueba(`cabe en un celular pequeño: ${nombre}`, { ...casiTodos, ...sabe, ancho: 320, alto: 568, tema: 'dark' }, async (t) => {
    const { p } = t;
    const x = { ...manos(t), p };
    await x.abrir();
    for (const paso of pasos) {
      await paso(x);
      await x.espera(400);
    }
    const malos = await p.evaluate(() => {
      const capa = [...document.querySelectorAll('.hoja')].at(-1);
      const nombre = (b) => b.getAttribute('aria-label') ?? b.textContent;
      const [campo, espejo] = [document.querySelector('.mj-campo textarea'), document.querySelector('.mj-espejo')];
      const seVe = (x) => {
        const [r, v] = [x.closest('.mj-escribe').getBoundingClientRect(), x.closest('.hoja-cuerpo').getBoundingClientRect()];
        return r.top >= v.top - 1 && r.bottom <= v.bottom + 1;
      };
      return [
        ...(document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.contenido, .hoja-cuerpo')].some((c) => c.scrollWidth > c.clientWidth + 1) ? ['se sale'] : []),
        ...[...capa.querySelectorAll('button:not(:disabled)')].filter((b) => b.checkVisibility() && (b.offsetWidth < 43.5 || b.offsetHeight < 43.5)).map((b) => `pequeño: ${nombre(b)}`),
        ...[...capa.querySelectorAll('button')].filter((b) => b.scrollWidth > b.clientWidth + 1 && !b.matches('.mj-moneda')).map((b) => `cortado: ${nombre(b)}`),
        ...(Math.abs(campo.scrollHeight - espejo.scrollHeight) > 1 ? ['lo pintado no va parejo con lo escrito'] : []),
        ...(campo.getBoundingClientRect().bottom > innerHeight ? ['el campo queda debajo del teclado'] : []),
        ...[...capa.querySelectorAll('.mj-escribe :focus')].filter((e) => !seVe(e)).map(() => 'no se ve lo que se escribe'),
      ];
    });
    igual(malos, []);
  });

prueba('si se quitan todas las tarjetas, no se queda atascada: al volver a Anotar vuelven', casiTodos, async (t) => {
  const { p } = t;
  const x = manos(t);
  await x.abrir();
  await x.escribir('Debo pedir una cita para Antonella el 3 de enero');
  const cuantas = await p.locator('.mj-quitar').count();
  for (let i = 0; i < cuantas; i++) {
    await p.locator('.mj-quitar').first().tap();
    await x.espera(350);
  }
  igual((await x.tarjetas()).length, 0);
  await x.cerrar();
  await x.abrir();
  cierto((await x.tarjetas()).length >= 1, 'las tarjetas quitadas vuelven a verse');
  cierto(!(await x.moneda.isDisabled()), 'y se puede mandar');
});

prueba('Borrar todo lo escrito deja la hoja en blanco, aunque haya algo quitado', casiTodos, async (t) => {
  const { p } = t;
  const x = manos(t);
  await x.abrir();
  await x.escribir('Debo pedir una cita para Antonella el 3 de enero');
  await p.locator('.mj-quitar').first().tap();
  await x.espera(300);
  await p.locator('.mj-borrar').tap();
  await x.espera(300);
  igual(await x.campo.inputValue(), '');
  await x.escribir('Compré pan');
  igual((await x.tarjetas()).length >= 1, true);
});


await correr();
