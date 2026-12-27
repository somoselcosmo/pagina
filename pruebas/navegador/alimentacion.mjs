/*
 * Alimentación es Avocado, copiado tal cual. Que por dentro sea igual lo cuidan sus propias pruebas e
 * igual-a-avocado.mjs. Aquí se prueba lo que lo une con la app: que lo anotado quede guardado y no se
 * pierda aunque algo falle, que «atrás» sirva, y que al salir la app siga como estaba.
 */
import { readFile } from 'node:fs/promises';
import { comoAvocado, ejemplo, ejemploComida, habitoDelAgua } from '../ejemplo.mjs';
import { abierta, ALIMENTOS, cierto, correr, girar, guardado, HOY, igual, prueba as probar, sembrar, texto } from './ayuda.mjs';

const comida = ejemploComida(HOY, ALIMENTOS);
const lleno = { comida, habitos: habitoDelAgua(HOY) };
const SIN_PERFIL = { cuerpo: null, pesos: {}, agua: {}, suplementos: [], tomas: {}, propios: [], permisoPeso: '' };
/** Acaba de agregar el módulo. */
const nuevo = { ajustes: { version: 1, modulos: ['alimentacion'], desde: '', ultimaCopia: '' } };

/** Lo que tiene guardado el Avocado publicado, que vive en la misma dirección. En ninguna prueba se puede tocar. */
const DEL_OTRO = { 'avocado.perfil': 'el suyo', 'avocado.registros': 'los suyos', 'avocado.tema': 'oscuro', 'avocado.ultimaCopia': 'la suya' };
const loDelOtro = (p) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('avocado.')).sort()));
const prueba = (nombre, opciones, hacer) =>
  probar(nombre, {
    ...opciones,
    antesDeAbrir: (p, contexto) =>
      contexto.addInitScript((suyo) => {
        if (localStorage.getItem('ya')) return;
        for (const [k, v] of Object.entries({ ...suyo, ya: 'sí' })) localStorage.setItem(k, v);
      }, DEL_OTRO),
  }, async (t) => {
    await hacer(t);
    igual(await loDelOtro(t.p), DEL_OTRO, 'lo que guarda el Avocado publicado');
  });

const datos = (p) => guardado(p, 'alimentacion');
const redondo = (n) => new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(n));
const kcalDe = (registros, fecha = HOY) => registros.filter((r) => r.fecha === fecha).reduce((t, r) => t + r.kcal, 0);
const ir = (p, n) => p.locator('#root nav').getByRole('button', { name: n, exact: true }).tap();
const abrir = async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await p.locator('#root .app, #root .bienvenida').first().waitFor();
};
/** Se ve Inicio, y de Avocado no queda nada. */
const enInicio = async (p) => {
  await p.locator('#t-alimentacion').waitFor();
  igual(await p.locator('#root').count(), 0, 'Avocado sigue puesto');
};
/** [Comido, Meta], como salen a los lados del aguacate. */
const cifras = (p) => p.locator('.resumen-valor').allInnerTexts();
/** Qué tanto está lleno el aguacate, de 0 a 100. */
const llenura = async (p) => ((await p.locator('.medidor-avance').count()) ? Number.parseFloat(await p.locator('.medidor-avance').evaluate((e) => e.style.strokeDasharray)) : 0);
/** Espera a que el celular tenga guardado algo que cumpla esto. */
async function esperar(p, cumple, que) {
  const limite = Date.now() + 3000;
  while (!cumple(await datos(p))) {
    if (Date.now() > limite) throw new Error(`no quedó guardado: ${que}`);
    await p.waitForTimeout(30);
  }
}
/** Todo lo que dicen las tres pantallas. */
async function leerTodo(p) {
  const dicen = [];
  for (const n of ['Hoy', 'Progreso', 'Ajustes']) {
    await ir(p, n);
    dicen.push(await texto(p.locator('#root main')));
  }
  await ir(p, 'Hoy');
  return dicen;
}
const escogerArchivo = async (p, boton, contenido, name = 'avocado-copia.json') => {
  const [selector] = await Promise.all([p.waitForEvent('filechooser'), boton.tap()]);
  await selector.setFiles({ name, mimeType: 'application/json', buffer: Buffer.from(contenido) });
};

/** Contesta las preguntas del comienzo: mujer de 25 años, 160 cm y 60 kg (donde empiezan las ruedas), algo de ejercicio y bajar de peso. */
async function crearPerfil({ p, tocar, opcion }) {
  await tocar('Crear mi perfil');
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('Lucía');
  await tocar('Siguiente');
  await opcion('Mujer');
  for (const pregunta of ['¿Cuándo naciste?', '¿Cuánto mides?', '¿Cuánto pesas hoy?']) {
    await p.getByRole('heading', { name: pregunta }).waitFor();
    await tocar('Siguiente');
  }
  await opcion(/^1 o 2 días por semana/);
  await opcion(/^Bajar de peso/);
  await tocar('Empezar a registrar');
  await p.locator('.resumen').waitFor();
}
/** Su meta, hecha aparte con la fórmula de Mifflin-St Jeor: ejercicio ligero (×1,375) y un 20 % menos para bajar. */
const META = (10 * 60 + 6.25 * 160 - 5 * 25 - 161) * 1.375 * 0.8;
const CUERPO = { sexo: 'mujer', nacimiento: `${Number(HOY.slice(0, 4)) - 25}-01-01`, alturaCm: 160, pesoKg: 60, actividad: 'ligero', objetivo: 'bajar' };

prueba('después de poner los datos, la meta sale sola y el aguacate se llena con lo que ya estaba anotado', { comida: { ...comida, ...SIN_PERFIL } }, async (t) => {
  const { p, tocar } = t;
  await abrir(t);
  await crearPerfil(t);
  cierto(/^Buen(os días|as tardes|as noches), Lucía$/.test(await texto(p.locator('#root h1'))), 'no saluda por el nombre');
  const comido = kcalDe(comida.registros);
  igual(await cifras(p), [redondo(comido), redondo(META)]);
  const antes = await llenura(p);
  cierto(Math.abs(antes - (comido / META) * 100) < 0.1, `el aguacate va en ${antes} %`);
  // Cada comida que se agrega lo llena más.
  await tocar('Agregar a la cena');
  await p.locator('.boton-rapido').first().tap();
  await p.locator('#root .aviso').waitFor();
  await tocar('Listo');
  cierto((await llenura(p)) > antes, 'el aguacate no se llenó más');
  await esperar(p, (d) => d.registros.length === comida.registros.length + 1, 'la comida');
  const d = await datos(p);
  igual([(await guardado(p, 'ajustes')).nombre, d.metaKcal, d.pesos], ['Lucía', null, { [HOY]: 60 }]);
  igual({ ...CUERPO, ...d.cuerpo }, d.cuerpo, 'el cuerpo');
  igual(await cifras(p), [redondo(kcalDe(d.registros)), redondo(META)]);
  // Y sigue ahí al volver a abrir la app.
  const dicen = await leerTodo(p);
  await p.reload();
  await abrir(t);
  igual(await leerTodo(p), dicen);
});

prueba('la primera vez empieza por la bienvenida, y salirse antes de terminar no deja nada', { ajustes: { ...nuevo.ajustes, modulos: ['alimentacion', 'habitos'] }, habitos: habitoDelAgua(HOY) }, async (t) => {
  const { p, tocar, opcion } = t;
  await tocar('Anotar'); // sin perfil, también empieza por la bienvenida
  await p.getByRole('heading', { name: 'Avocado' }).waitFor();
  await tocar('Crear mi perfil');
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('Lucía');
  await tocar('Siguiente');
  await opcion('Mujer');
  for (const pregunta of ['¿Cuándo naciste?', '¿Cuál es tu sexo?', '¿Cómo te llamas?', 'Avocado']) {
    await p.getByRole('heading', { name: pregunta }).waitFor();
    await p.goBack();
  }
  await enInicio(p);
  igual([await datos(p), (await guardado(p, 'ajustes')).nombre ?? ''], [undefined, '']);
  await abrir(t);
  await crearPerfil(t);
  await tocar('Agregar un vaso de agua de 250 ml');
  await esperar(p, (d) => d?.agua[HOY] === 250, 'el agua');
  await p.goBack();
  await enInicio(p);
  cierto((await texto(p.locator('.modulo-alimentacion'))).includes(`Te quedan ${redondo(META)} kcal. Agua: 1 de 8 vasos.`), 'la tarjeta de Inicio no dice lo mismo');
});

prueba('la tarjeta de Inicio dice las mismas calorías que el aguacate de adentro', lleno, async (t) => {
  const { p } = t;
  const [uno] = comida.registros;
  // Con décimas, que es donde el redondeo puede dar uno más o uno menos. Y pasado de la meta.
  for (const kcal of [700.4, 700.5, 700.6, 3000.4]) {
    await sembrar(p, { alimentacion: { ...comida, registros: [{ ...uno, fecha: HOY, kcal }] } });
    await p.locator('.modulo-alimentacion .cifra', { hasText: Math.round(kcal).toLocaleString('es-CO') }).waitFor();
    const [, dice] = (await texto(p.locator('.modulo-alimentacion'))).match(/(Te quedan [\d.]+|[\d.]+ kcal por encima)/);
    await abrir(t);
    const adentro = await p.locator('.medidor svg').getAttribute('aria-label');
    igual(dice.match(/[\d.]+/)[0], adentro.match(/[\d.]+/)[0], `con ${kcal} kcal`);
    igual(dice.startsWith('Te quedan'), adentro.startsWith('Te quedan'));
    await p.goBack();
    await enInicio(p);
  }
});

prueba('todo lo que se toca queda guardado, y sigue igual al volver a abrir', lleno, async (t) => {
  const { p, tocar, boton, opcion } = t;
  await abrir(t);
  await tocar('Agregar un vaso de agua de 250 ml');
  await p.locator('.suplemento', { hasText: 'Vitamina D' }).tap();
  await p.locator('.comida', { hasText: 'Cena' }).getByRole('button', { name: 'Copiar del día anterior' }).tap();
  // Cambiar algo ya anotado: otra cantidad y otra comida.
  const [primero] = comida.registros.filter((r) => r.fecha === HOY);
  await p.locator('.registros button').first().tap();
  await tocar('2');
  await opcion('Snacks');
  await tocar('Guardar cambios');
  // Un alimento propio, anotado de una vez.
  await tocar('Agregar al almuerzo');
  await p.getByRole('searchbox', { name: 'Buscar alimento' }).fill('Torta de la tía');
  await boton(/^Crear «/).tap();
  for (const [campo, valor] of [[/^Peso de la porción/, '80'], [/^Calorías/, '320']]) await p.getByRole('textbox', { name: campo }).fill(valor);
  await tocar('Guardar alimento');
  await p.locator('.hoja').last().getByRole('button', { name: 'Agregar al almuerzo' }).tap();
  await tocar('Listo');
  await ir(p, 'Progreso');
  await tocar('Anotar');
  await girar(p, 'Kilos', 71);
  await tocar('Guardar');
  await ir(p, 'Ajustes');
  await boton(/^Nombre/).tap();
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('Ana María');
  await tocar('Guardar');
  await tocar('Cambiar la meta');
  await opcion(/^Poner mi propia meta/);
  await p.getByLabel('Calorías al día').fill('2300');
  await tocar('Guardar');
  await boton(/^Creatina/).tap();
  await p.getByLabel('Cuánto tomas').fill('3 g');
  await tocar('Guardar');
  await esperar(p, (d) => d.suplementos[0].cantidad === '3 g', 'el suplemento');

  const d = await datos(p);
  const deAyer = comida.registros.filter((r) => r.comida === 'cena').at(-1).fecha;
  const cenaDeAyer = comida.registros.filter((r) => r.comida === 'cena' && r.fecha === deAyer).length;
  igual(d.registros.length, comida.registros.length + cenaDeAyer + 1);
  const cambiado = d.registros.find((r) => r.id === primero.id);
  igual([cambiado.cantidad, cambiado.comida, cambiado.kcal], [2, 'snacks', primero.kcal * 2]);
  const torta = d.propios[0];
  igual([torta.nombre, torta.porciones[0].gramos, torta.kcal], ['Torta de la tía', 80, 400]);
  igual(d.registros.at(-1).alimentoId, torta.id);
  igual([d.agua[HOY], d.tomas[HOY], d.metaKcal], [comida.agua[HOY] + 250, ['su-1', 'su-2'], 2300]);
  // El peso del perfil es el último que se anotó, y el nombre es uno solo en toda la app.
  igual([Math.floor(d.pesos[HOY]), d.cuerpo.pesoKg, (await guardado(p, 'ajustes')).nombre], [71, d.pesos[HOY], 'Ana María']);
  // Lo de los demás días quedó como estaba.
  igual(d.registros.filter((r) => r.fecha !== HOY), comida.registros.filter((r) => r.fecha !== HOY));

  const dicen = await leerTodo(p);
  await p.reload();
  await abrir(t);
  igual(await leerTodo(p), dicen);
});

prueba('«atrás» cierra una cosa a la vez, y desde Hoy vuelve a Inicio', lleno, async (t) => {
  const { p, tocar } = t;
  await abrir(t);
  const buscador = p.getByRole('searchbox', { name: 'Buscar alimento' });
  await tocar('Agregar a la cena');
  await p.locator('.fila-alimento-info').first().tap();
  await p.locator('.hoja').waitFor();
  await p.goBack();
  await p.locator('.hoja').waitFor({ state: 'detached' });
  await buscador.waitFor();
  await p.goBack();
  await buscador.waitFor({ state: 'detached' });
  await ir(p, 'Progreso');
  await tocar('Anotar');
  await p.locator('.hoja').waitFor();
  await p.goBack();
  await p.locator('.hoja').waitFor({ state: 'detached' });
  await p.goBack();
  await p.locator('.resumen').waitFor();
  await p.goBack();
  await enInicio(p);
  // Cerrando con los botones de la pantalla, «atrás» no queda debiendo nada.
  await abrir(t);
  await ir(p, 'Ajustes');
  await tocar('Cambiar la meta');
  await tocar('Cerrar');
  await ir(p, 'Hoy');
  await p.goBack();
  await enInicio(p);
  await tocar('Tienda');
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
});

// El «atrás» de Playwright no se salta nada; el de Chrome y Brave se salta lo que la app agrega sin un toque, y se sale.
prueba('varios «atrás» seguidos, sin tocar nada, llegan hasta Inicio: la app no necesita agregar pasos mientras tanto', { ...lleno, datos: ejemplo(HOY) }, async (t) => {
  const { p, tocar } = t;
  await p.evaluate(() => {
    const poner = history.pushState;
    window.agregados = 0;
    history.pushState = function (...x) {
      window.agregados++;
      return poner.apply(this, x);
    };
  });
  const atras = async (veces) => {
    await p.evaluate(() => (window.agregados = 0));
    for (let i = 0; i < veces; i++) {
      await p.goBack();
      await p.waitForTimeout(300);
    }
    igual(await p.evaluate(() => window.agregados), 0, 'pasos agregados sin un toque');
  };
  await abrir(t);
  await ir(p, 'Progreso');
  await atras(2);
  await enInicio(p);
  await tocar('Abrir Finanzas');
  await tocar('Movimientos');
  await tocar('Anotar');
  await atras(3);
  await p.locator('#t-finanzas').waitFor();
  // En Inicio ya no queda ninguno: el siguiente «atrás» sale de la app, sin toques perdidos.
  igual(await p.evaluate(() => history.state?.guardia ?? 0), 0);
});

prueba('«Anotar», en Inicio, abre de una vez la comida de esta hora', lleno, async ({ p, tocar }) => {
  await tocar('Anotar');
  await p.getByRole('heading', { name: /^Agregar (al desayuno|al almuerzo|a la cena|a los snacks)$/ }).waitFor();
  await p.locator('.boton-rapido').first().tap();
  await tocar('Listo');
  await p.locator('.resumen').waitFor();
  await p.goBack();
  await enInicio(p);
  igual((await datos(p)).registros.length, comida.registros.length + 1);
});

prueba('entrar y salir deja la app igual que estaba', { ...lleno, datos: ejemplo(HOY) }, async (t) => {
  const { p, tocar } = t;
  const quieta = () => p.evaluate(() => Promise.allSettled(document.getAnimations().map((a) => a.finished)));
  const fotos = async () => {
    const lista = [];
    for (const n of ['Tienda', 'Ajustes', 'Inicio']) {
      await tocar(n);
      await p.waitForTimeout(80);
      await quieta();
      lista.push((await p.screenshot()).toString('base64'));
    }
    return lista;
  };
  await fotos(); // la primera vez, la letra apenas va llegando
  const antes = await fotos();
  for (let i = 0; i < 3; i++) {
    await abrir(t);
    await ir(p, 'Ajustes');
    await p.evaluate(() => scrollTo(0, 500));
    await ir(p, 'Hoy');
    await p.goBack();
    await enInicio(p);
  }
  cierto(JSON.stringify(await fotos()) === JSON.stringify(antes), 'Inicio, la Tienda o Ajustes no se ven como antes de entrar');
  igual(await p.evaluate(() => [scrollY, document.body.lastElementChild.id, document.querySelectorAll('[hidden]').length]), [0, await p.evaluate(() => document.body.lastElementChild.id), 0]);
});

prueba('claro u oscuro es uno solo: el que se escoge adentro queda afuera, y al revés', { ...lleno, tema: 'light' }, async (t) => {
  const { p, tocar, escoger, opcion } = t;
  const fondo = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const barra = () => p.evaluate(() => document.querySelector('meta[name="theme-color"]').content);
  await abrir(t);
  const [claro, barraClara] = [await fondo(), await barra()];
  await ir(p, 'Ajustes');
  await opcion('Oscuro');
  await p.waitForFunction((c) => getComputedStyle(document.body).backgroundColor !== c, claro);
  const [oscuro, barraOscura] = [await fondo(), await barra()];
  cierto(barraOscura !== barraClara, 'la barra de arriba del celular no cambió');
  await ir(p, 'Hoy');
  await p.goBack();
  await enInicio(p);
  igual(await p.evaluate(() => document.documentElement.dataset.tema), 'oscuro');
  await tocar('Ajustes');
  igual(await p.getByRole('radio', { name: 'Oscuro' }).isChecked(), true);
  await p.reload();
  await abrir(t);
  igual([await fondo(), await barra()], [oscuro, barraOscura]);
  await p.goBack();
  await tocar('Ajustes');
  await escoger('Claro');
  await tocar('Inicio');
  await abrir(t);
  igual([await fondo(), await barra()], [claro, barraClara]);
  // Con «Automático» sigue al celular, también mientras está abierta.
  await ir(p, 'Ajustes');
  await opcion('Automático');
  await p.emulateMedia({ colorScheme: 'dark' });
  await p.waitForFunction((c) => getComputedStyle(document.body).backgroundColor === c, oscuro);
  igual(await barra(), barraOscura);
});

/** Desde ya, el celular no deja guardar nada más; con `false`, vuelve a dejar. */
const sinEspacio = (p, falla) =>
  p.evaluate((falla) => {
    window.ponerDeVerdad ??= IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = falla
      ? () => {
          throw new DOMException('Sin espacio (a propósito)', 'QuotaExceededError');
        }
      : window.ponerDeVerdad;
  }, falla);

prueba('si el celular no deja guardar, lo dice y no muestra como anotado lo que no quedó', { ...lleno, permitirErrores: true }, async (t) => {
  const { p, tocar, aviso } = t;
  await abrir(t);
  const eran = await cifras(p);
  await sinEspacio(p, true);
  await tocar('Agregar a la cena');
  await p.locator('.boton-rapido').first().tap();
  await enInicio(p);
  await aviso('No se guardó: el celular no tiene espacio.');
  igual((await datos(p)).registros.length, comida.registros.length);
  await sinEspacio(p, false);
  await abrir(t);
  igual(await cifras(p), eran);
  await tocar('Agregar un vaso de agua de 250 ml');
  await esperar(p, (d) => d.agua[HOY] === comida.agua[HOY] + 250, 'lo siguiente');
});

prueba('lo último que se toca queda guardado aunque se salga o se cierre enseguida', lleno, async (t) => {
  const { p } = t;
  await abrir(t);
  // Tocar y «atrás» en el mismo instante.
  await p.getByRole('button', { name: 'Agregar un vaso de agua de 250 ml' }).evaluate((b) => {
    b.click();
    history.back();
  });
  await enInicio(p);
  await esperar(p, (d) => d.agua[HOY] === comida.agua[HOY] + 250, 'el agua, al salir');
  // Tocar y cerrar tan rápido como puede un dedo: lo que alcanzó a verse ya tiene que estar guardado.
  await abrir(t);
  await Promise.all([
    p.waitForEvent('load'),
    p.getByRole('button', { name: 'Agregar un vaso de agua de 250 ml' }).evaluate((b) => {
      b.click();
      setTimeout(() => location.reload(), 100);
    }),
  ]);
  await abierta(p);
  igual((await datos(p)).agua[HOY], comida.agua[HOY] + 500, 'el agua, al cerrar');
});

prueba('con dos pestañas abiertas no se pierde nada', lleno, async (t) => {
  const { p, contexto, url } = t;
  const q = await contexto.newPage();
  q.setDefaultTimeout(5000);
  await q.goto(url);
  const tocarQ = (n) => q.getByRole('button', { name: n, exact: true }).tap();
  await tocarQ('Abrir Alimentación');
  await q.locator('.resumen').waitFor();
  await p.bringToFront();
  await abrir(t);
  await t.tocar('Agregar un vaso de agua de 250 ml');
  const vasos = (x) => texto(x.locator('.agua p'));
  const dice = await vasos(p);
  await q.bringToFront();
  await q.waitForFunction((d) => document.querySelector('.agua p').innerText.replace(/\s+/g, ' ').trim() === d, dice);
  await tocarQ('Agregar a la cena');
  await q.locator('.boton-rapido').first().tap();
  await tocarQ('Listo');
  await p.bringToFront();
  await p.waitForFunction((n) => document.querySelectorAll('.registros li').length === n, await q.locator('.registros li').count());
  const d = await datos(p);
  igual([d.agua[HOY], d.registros.length], [comida.agua[HOY] + 250, comida.registros.length + 1]);
});

prueba('una comida que no está en la lista de alimentos se ve en el diario, y se puede quitar', {
  comida: { ...comida, registros: [{ ...comida.registros.at(-1), id: 'de-antes', alimentoId: 'de-la-lista-de-antes', nombre: 'Arepa de peto' }] },
}, async (t) => {
  const { p, tocar } = t;
  await abrir(t);
  igual((await cifras(p))[0], redondo(comida.registros.at(-1).kcal));
  await p.locator('.registros button').tap();
  await p.getByText('Este alimento ya no está en tu lista').waitFor();
  await tocar('Quitar del diario');
  await esperar(p, (d) => !d.registros.length, 'que se quitó');
  igual((await cifras(p))[0], '0');
});

const copiaDeAvocado = () => JSON.stringify({ ...comoAvocado(comida, `${HOY}T12:00:00.000Z`) });

prueba('en la bienvenida se restaura una copia de Avocado, y queda todo', nuevo, async (t) => {
  const { p, tocar, boton } = t;
  await abrir(t);
  await escogerArchivo(p, boton('Restaurar una copia'), 'esto no es una copia');
  await p.getByRole('alert').waitFor();
  await escogerArchivo(p, boton('Restaurar una copia'), copiaDeAvocado());
  await tocar('Restaurar');
  await p.locator('.resumen').waitFor();
  await esperar(p, (d) => d?.registros.length === comida.registros.length, 'la copia');
  const d = await datos(p);
  for (const parte of ['registros', 'propios', 'agua', 'pesos', 'suplementos', 'tomas']) igual(d[parte], comida[parte], parte);
  igual(d.cuerpo, { ...comida.cuerpo, pesoKg: comida.pesos[HOY] }); // el peso del perfil es el último que se anotó
  igual((await guardado(p, 'ajustes')).nombre, 'Persona Inventada');
});

prueba('restaurar encima de lo que hay lo reemplaza, y en los Ajustes de la app se puede volver a como estaba', {
  comida: { ...comida, registros: comida.registros.slice(-3), agua: { [HOY]: 2000 } },
}, async (t) => {
  const { p, tocar, boton } = t;
  const eran = await datos(p);
  await abrir(t);
  await ir(p, 'Ajustes');
  await escogerArchivo(p, boton(/^Restaurar una copia/), copiaDeAvocado());
  await tocar('Restaurar');
  await esperar(p, (d) => d.registros.length === comida.registros.length, 'la copia');
  await ir(p, 'Hoy');
  await p.goBack();
  await enInicio(p);
  await tocar('Ajustes');
  await boton(/Volver a como estaba antes/).tap();
  await tocar('Volver a como estaba');
  await esperar(p, (d) => d.registros.length === 3, 'lo de antes');
  igual(await datos(p), eran);
  igual((await guardado(p, 'ajustes')).nombre, 'Lucía');
});

prueba('la copia que guarda Avocado sirve en otro celular', lleno, async (t) => {
  const { p } = t;
  await abrir(t);
  await ir(p, 'Ajustes');
  const [bajada] = await Promise.all([p.waitForEvent('download'), t.boton(/^Guardar una copia/).tap()]);
  igual(bajada.suggestedFilename(), `avocado-copia-${HOY}.json`);
  const copia = JSON.parse(await readFile(await bajada.path(), 'utf8'));
  igual([copia.app, copia.perfil.nombre, copia.registros], ['avocado', 'Lucía', comida.registros]);
  cierto((await texto(p.locator('#root main'))).includes('Última copia: '), 'no dice cuándo fue la última copia');
});

prueba('«Borrar todo» borra lo de Alimentación y vuelve a empezar; lo de Finanzas ni se toca', { ...lleno, datos: ejemplo(HOY) }, async (t) => {
  const { p, tocar, boton } = t;
  const plata = await guardado(p, 'finanzas');
  await abrir(t);
  await ir(p, 'Ajustes');
  await boton('Borrar todo y empezar de nuevo').tap();
  await tocar('Borrar todo');
  await p.getByRole('heading', { name: 'Avocado' }).waitFor();
  await esperar(p, (d) => d === undefined, 'que se borró');
  igual([(await guardado(p, 'ajustes')).nombre, await guardado(p, 'antes'), await guardado(p, 'finanzas')], ['', undefined, plata]);
  await crearPerfil(t);
  igual(await cifras(p), ['0', redondo(META)]);
  await esperar(p, (d) => d?.cuerpo?.sexo === 'mujer', 'el perfil nuevo');
});

prueba('si Avocado falla, la app lo dice con sus colores y deja sacar una copia', { ...lleno, permitirErrores: true }, async ({ p, tocar }) => {
  await p.evaluate(() => {
    Date.prototype.toLocaleDateString = () => {
      throw new Error('falla de prueba');
    };
  });
  await tocar('Abrir Alimentación');
  await p.getByText('Algo falló en esta pantalla').waitFor();
  igual(await p.locator('#root').count(), 0);
  cierto(await p.evaluate(() => [...document.styleSheets].every((h) => !h.disabled)), 'los estilos de la app no volvieron');
  const [bajada] = await Promise.all([p.waitForEvent('download'), tocar('Guardar una copia')]);
  igual(JSON.parse(await readFile(await bajada.path(), 'utf8')).datos.alimentacion.registros.length, comida.registros.length);
  await Promise.all([p.waitForEvent('load'), tocar('Abrir otra vez')]);
  await enInicio(p);
});

await correr({ aLaVez: 3 });
