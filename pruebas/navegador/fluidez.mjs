/*
 * Que nada salte con el teclado: al abrirlo y al cerrarlo la pantalla se desliza, y mientras se escribe la hoja se queda quieta, con el
 * campo junto al teclado. Se mira cuadro por cuadro. El teclado simulado encoge la pantalla de un solo golpe, como en Android.
 */
import { deLaMensajeria, ejemploSalud } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, HOY, igual, prueba } from './ayuda.mjs';

const { finanzas, alimentacion, estanteria: _, ...demas } = deLaMensajeria(HOY, ALIMENTOS);
const todo = { ...demas, datos: finanzas, comida: alimentacion, salud: ejemploSalud(HOY), ancho: 360, alto: 740 };
const [ALTO, TECLADO] = [740, 290];

/** Anota, en cada cuadro, dónde va cada cosa. */
const grabar = (p) =>
  p.evaluate(() => {
    const cuadros = (window.cuadros = []);
    const y = (e, lado) => (e ? Math.round(e.getBoundingClientRect()[lado]) : null);
    const cuadro = () => {
      if (window.cuadros !== cuadros) return;
      const hoja = [...document.querySelectorAll('.hoja-fondo:not(.saliendo) .hoja')].at(-1);
      const abajo = hoja ?? [...document.querySelectorAll('.app, .pantalla-completa')].filter((e) => e.getClientRects().length).at(-1);
      const barra = [...document.querySelectorAll('.barra-abajo, .navegacion')].some((e) => e.checkVisibility());
      const campo = document.activeElement.matches('input, textarea') ? document.activeElement : null;
      cuadros.push({ hoja: y(hoja, 'top'), abajo: y(abajo, 'bottom'), campo: y(campo, 'bottom'), barra, chica: innerHeight < 600 });
      requestAnimationFrame(() => pintado.port2.postMessage(0));
    };
    // Se mira después de pintar: antes, la página todavía está acomodando lo que se va a ver.
    const pintado = new MessageChannel();
    pintado.port1.onmessage = cuadro;
    cuadro();
  });
const vistos = (p) =>
  p.evaluate(() => {
    const { cuadros } = window;
    window.cuadros = null;
    return cuadros;
  });
const quieta = async (p) => {
  await p.waitForTimeout(80);
  await p.waitForFunction(() => !document.getAnimations().some((a) => a.id === 'alto'));
  await p.waitForTimeout(50);
};
const teclado = async (p, abierto) => {
  await p.setViewportSize({ width: 360, height: abierto ? ALTO - TECLADO : ALTO });
  await quieta(p);
};
/** Va de un sitio al otro pasando por varios puntos, sin devolverse. */
function seDesliza(puntos, de, a, que) {
  const l = puntos.filter((x, i) => x !== null && x !== puntos[i - 1]);
  cierto(Math.abs(l[0] - de) <= 3 && Math.abs(l.at(-1) - a) <= 3, `${que}: iba de ${de} a ${a}, y pasó por ${l}`);
  // Con el computador ocupado se pierden cuadros, pero un golpe son dos puntos.
  cierto(l.length >= 5, `${que}: saltó, solo pasó por ${l}`);
  const va = Math.sign(a - de);
  cierto(l.every((x, i) => !i || (x - l[i - 1]) * va >= -3), `${que}: se devolvió, pasó por ${l}`);
}

const seccion = (t, n) => t.p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const SITIOS = {
  Anotar: { frase: 'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado', junto: true, abre: (t) => t.tocar('Anotar').then(() => t.p.locator('.mj-campo textarea')) },
  Mercado: { frase: 'arroz, leche x4 y media docena de huevos', junto: true, abre: (t) => t.tocar('Abrir Mercado').then(() => seccion(t, 'Agregar')).then(() => t.p.getByRole('textbox', { name: 'Qué falta' })) },
  Hábitos: { frase: 'meditar 10 minutos', abre: (t) => t.tocar('Abrir Hábitos').then(() => seccion(t, 'Nuevo')).then(() => t.p.getByRole('textbox', { name: 'Qué quieres hacer' })) },
  Finanzas: { frase: 'Viaje', abre: (t) => t.tocar('Abrir Finanzas').then(() => seccion(t, 'Metas')).then(() => t.tocar('Nueva meta')).then(() => t.p.getByLabel('Nombre')) },
  Salud: { frase: 'odontología el jueves', abre: (t) => t.tocar('Abrir Salud').then(() => t.tocar('Médico')).then(() => t.tocar('Otra cita')).then(() => t.p.getByLabel('Con quién y cuándo')) },
  'el diario': { frase: 'Hoy fue un buen día', abre: (t) => t.tocar('Abrir Ánimo').then(() => t.tocar('Diario')).then(() => t.p.getByLabel('Lo que quieras contar')) },
  'buscar en Alimentación': { frase: 'arepa', abre: (t) => t.tocar('Abrir Alimentación').then(() => t.tocar('Agregar al almuerzo')).then(() => t.p.getByRole('searchbox', { name: 'Buscar alimento' })) },
};
for (const [sitio, { frase, junto, abre }] of Object.entries(SITIOS))
  prueba(`en ${sitio}, la pantalla se desliza con el teclado y no salta al escribir`, todo, async (t) => {
    const { p } = t;
    const campo = await abre(t);
    await p.waitForTimeout(500);
    await campo.tap();
    await p.waitForTimeout(100);
    await grabar(p);
    await teclado(p, true);
    const alAbrir = await vistos(p);
    seDesliza(alAbrir.map((x) => x.abajo), ALTO, ALTO - TECLADO, 'al abrir');

    await grabar(p);
    await p.keyboard.type(frase, { delay: 40 });
    await quieta(p);
    const alEscribir = await vistos(p);
    igual([...new Set(alEscribir.map((x) => x.abajo))], [ALTO - TECLADO], 'al escribir, lo de abajo');
    const hojas = alEscribir.map((x) => x.hoja);
    cierto(hojas.every((x, i) => !i || x <= hojas[i - 1]), `al escribir, la hoja se encogió: ${[...new Set(hojas)]}`);
    if (junto) {
      const campos = [...new Set(alEscribir.map((x) => x.campo))];
      cierto(campos.every((x) => x > ALTO - TECLADO - 20 && x <= ALTO - TECLADO), `al escribir, el campo se fue del lado del teclado: ${campos}`);
    }

    // Se suelta el campo, y el teclado se demora un poco en irse.
    await grabar(p);
    await p.evaluate(() => document.activeElement.blur());
    await p.waitForTimeout(180);
    await teclado(p, false);
    const alCerrar = await vistos(p);
    cierto(!alCerrar.some((x) => x.chica && x.barra), 'la barra de abajo volvió antes de que se fuera el teclado');
    seDesliza(alCerrar.map((x) => x.abajo), ALTO - TECLADO, ALTO, 'al cerrar');
  });

prueba('un campo que queda debajo del teclado sube con la hoja, y se ve', { ...todo, alto: ALTO }, async (t) => {
  const { p } = t;
  await t.tocar('Abrir Finanzas');
  await seccion(t, 'Metas');
  await t.tocar('Nueva deuda');
  const ultimo = p.locator('.hoja input:not([type=date]):not([type=radio]):not([type=checkbox]):not([inputmode=none])').last();
  await ultimo.tap();
  await p.waitForTimeout(100);
  await teclado(p, true);
  const [campo, pie] = await p.evaluate(() => [document.activeElement.getBoundingClientRect().bottom, document.querySelector('.hoja-pie').getBoundingClientRect().top]);
  cierto(campo <= pie, `el campo queda en ${campo} y los botones empiezan en ${pie}`);
});

prueba('una hoja que crece mientras se escribe crece deslizándose, y no se encoge al borrar', { ...todo, mensajeria: { version: 1, veces: 5, borrador: { texto: 'Hola', dia: HOY } } }, async (t) => {
  const { p } = t;
  await t.tocar('Anotar');
  const campo = p.locator('.mj-campo textarea');
  await campo.waitFor();
  await p.waitForTimeout(400);
  await campo.tap();
  await teclado(p, true);
  const arriba = () => p.locator('.hoja').evaluate((h) => Math.round(h.getBoundingClientRect().top));
  const era = await arriba();
  await grabar(p);
  await campo.fill('Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado');
  await p.waitForTimeout(700);
  const crecio = await vistos(p);
  const quedo = await arriba();
  cierto(quedo < era - 40, `la hoja no creció: ${era} y ${quedo}`);
  seDesliza(crecio.map((x) => x.hoja), era, quedo, 'al crecer');
  igual([...new Set(crecio.map((x) => x.abajo))], [ALTO - TECLADO]);
  await campo.fill('Me');
  await p.waitForTimeout(400);
  igual(await arriba(), quedo, 'al borrar');
});

prueba('si la pantalla sigue chica sin teclado, por tener dos apps a la vez, vuelve la barra', todo, async (t) => {
  const { p } = t;
  await t.tocar('Abrir Ánimo');
  await t.tocar('Diario');
  await p.getByLabel('Lo que quieras contar').tap();
  await teclado(p, true);
  cierto(!(await p.locator('.barra-abajo').isVisible()), 'con el teclado no va la barra');
  await p.evaluate(() => document.activeElement.blur());
  await p.locator('.barra-abajo').waitFor({ timeout: 2000 });
});

prueba('sin movimiento, se acomoda de una', { ...todo, quieto: true }, async (t) => {
  const { p } = t;
  await t.tocar('Anotar');
  await p.locator('.mj-campo textarea').tap();
  await grabar(p);
  await teclado(p, true);
  igual([...new Set((await vistos(p)).map((x) => x.abajo))], [ALTO, ALTO - TECLADO]);
});

await correr();
