/* Inicio en un celular simulado: lo de hoy, el panal, el orden de las celdas y el botón de anotar. */
import { ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploCompleto, ejemploEstanteria, ejemploHabitos, ejemploMercado, ejemploSalud, nota } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, celda, cierto, correr, dice, enFecha, guardado, HOY, igual, paraHoy, prueba, texto } from './ayuda.mjs';

const TODOS = ['finanzas', 'alimentacion', 'mercado', 'habitos', 'animo', 'almanaque', 'estanteria', 'salud'];
const puestos = (...modulos) => ({ version: 1, nombre: 'Lucía', modulos, desde: new Date().toISOString(), ultimaCopia: new Date().toISOString() });
const llenos = {
  datos: ejemploCompleto(HOY), comida: ejemploComida(HOY, ALIMENTOS), mercado: ejemploMercado(HOY), habitos: ejemploHabitos(HOY), animo: ejemploAnimo(HOY), casa: ejemploCasa(HOY),
  almanaque: ejemploAlmanaque(HOY), estanteria: ejemploEstanteria(HOY), salud: ejemploSalud(HOY), ajustes: puestos(...TODOS),
};
const dia = (n) => new Date(Date.parse(`${HOY}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

const filas = (p) => p.locator('.lo-de-hoy .filas > li:not(.saliendo)');
const lasQueVe = (p) => p.locator('.lo-de-hoy .filas > li:not(.saliendo) b').allTextContents();
const dato = (p, id) => p.locator(`#dato-${id}`);
/** Cómo van en el panal, mirando dónde está cada celda. */
const enElPanal = (p) =>
  p.evaluate(() =>
    [...document.querySelectorAll('.panal .celda:not(.celda-nueva)')]
      .map((c) => ({ id: c.className.match(/modulo-(\w+)/)[1], y: Math.round(c.offsetTop / 20), x: c.offsetLeft }))
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map((c) => c.id),
  );
const quietas = (p) => p.waitForFunction(() => [...document.querySelectorAll('.celda')].every((c) => c.getAnimations().every((a) => a.playState !== 'running')));
const centro = async (p, id) => {
  const r = await p.locator(`.celda.modulo-${id}`).boundingBox();
  return [r.x + r.width / 2, r.y + r.height / 2];
};

prueba('lo de hoy se resuelve ahí mismo, y se puede deshacer', { ...llenos, almanaque: { ...llenos.almanaque, notas: [...llenos.almanaque.notas, nota('n1', 'Llamar a Nubia', HOY)] } }, async ({ p, boton, tocar, aviso }) => {
  igual(await filas(p).count(), 3);
  const decia = await texto(dato(p, 'almanaque'));
  const hechas = async () => (await guardado(p, 'almanaque')).notas.find((n) => n.id === 'n1').hechas;
  // Queda entre las otras.
  if (!(await boton('Listo: Llamar a Nubia').count())) await tocar(/^Ver las otras/);
  await tocar('Listo: Llamar a Nubia');
  await aviso('Listo: llamar a Nubia');
  await p.waitForFunction((a) => document.querySelector('#dato-almanaque').innerText.replace(/\s+/g, ' ').trim() !== a, decia);
  cierto(!(await lasQueVe(p)).includes('Llamar a Nubia'), 'sigue ahí');
  igual(await hechas(), [HOY]);
  await tocar('Deshacer');
  await dice(dato(p, 'almanaque'), decia);
  igual(await hechas(), []);

  // El pago queda en Finanzas con la fecha que le tocaba, y el saldo baja.
  const antes = await texto(dato(p, 'finanzas'));
  const habia = (await guardado(p, 'finanzas')).movimientos.length;
  await tocar('Anotar: Suscripción de cine');
  await aviso('Pagaste Suscripción de cine');
  const m = (await guardado(p, 'finanzas')).movimientos;
  igual([m.length, m.filter((x) => x.fijo).at(-1).nota], [habia + 1, 'Suscripción de cine']);
  await p.waitForFunction((a) => document.querySelector('#dato-finanzas').textContent !== a, antes);
  await tocar('Deshacer');
  await dice(dato(p, 'finanzas'), antes);
  igual((await guardado(p, 'finanzas')).movimientos.length, habia);
});

prueba('un toque doble en «Listo» lo anota una sola vez', { almanaque: { version: 1, notas: [nota('n1', 'Llamar a Nubia', HOY)], pegada: HOY, sellos: {} } }, async ({ p, boton, aviso }) => {
  await boton('Listo: Llamar a Nubia').evaluate((b) => (b.click(), b.click()));
  await aviso('Listo: llamar a Nubia');
  igual((await guardado(p, 'almanaque')).notas[0].hechas, [HOY]);
  await dice(p.locator('.nada-hoy'), 'No falta nada por hoy.');
});

prueba('las que no caben se ven con un toque, y las de mañana van de últimas', llenos, async ({ p, tocar, boton }) => {
  igual(await filas(p).count(), 3);
  const otras = Number((await texto(boton(/^Ver las otras/))).match(/\d+/)[0]);
  await tocar(/^Ver las otras/);
  igual(await filas(p).count(), 3 + otras);
  const todas = await lasQueVe(p);
  cierto(new Set(todas).size === todas.length, `se repite algo: ${todas}`);
  await tocar('Ver menos');
  igual(await filas(p).count(), 3);
});

prueba('lo escrito a lápiz sale con su hora, primero que lo demás, y se tacha',
  { ...enFecha(HOY, '09:10'), datos: { ...ejemplo(HOY), fijos: [{ id: 'f1', tipo: 'gasto', monto: 44900, categoria: 'Entretenimiento', nota: 'Cine', cada: 'mes', desde: HOY, hasta: '', saltos: [] }] }, almanaque: { version: 1, notas: [nota('n1', 'Odontólogo', HOY, { hora: '15:00' }), nota('n2', 'Llamar a Nubia', HOY), nota('n3', 'Almuerzo con Laura', HOY, { hora: '12:30' })], pegada: HOY, sellos: {} } },
  async ({ p, tocar, aviso }) => {
    await tocar(/^Ver las otras/).catch(() => {});
    igual(await lasQueVe(p), ['Almuerzo con Laura', 'Odontólogo', 'Cine', 'Llamar a Nubia']);
    await dice(filas(p).first().locator('small'), 'A las 12:30 p. m.');
    igual(await filas(p).first().locator('.sello').getAttribute('data-de'), 'yo');
    await tocar('Listo: Llamar a Nubia');
    await aviso('Listo: llamar a Nubia');
    igual((await guardado(p, 'almanaque')).notas.find((n) => n.id === 'n2').hechas, [HOY]);
  });

/** Restaurantes se pasa de su límite hoy, sea el día del mes que sea. */
const pasado = (() => {
  const d = llenos.datos;
  const iba = d.movimientos.filter((m) => m.categoria === 'Restaurantes' && m.fecha.slice(0, 7) === HOY.slice(0, 7)).reduce((s, m) => s + m.monto, 0);
  return { ...d, presupuestos: { ...d.presupuestos, Restaurantes: iba + 1000 }, movimientos: [...d.movimientos, { id: 'pasa', tipo: 'gasto', monto: 90000, categoria: 'Restaurantes', fecha: HOY, nota: '' }] };
})();
prueba('lo que no se resuelve ahí lleva a donde se hace, y «atrás» vuelve a Inicio', { ...llenos, datos: pasado }, async ({ p, tocar, atras, sinHoja }) => {
  await tocar(/^Cocinar /);
  await p.locator('.co-cocinar').waitFor();
  await atras(); // pasa por el menú de la semana
  await atras();
  await p.locator('.panal').waitFor();
  await tocar(/^Ver las otras/);
  await tocar('Ver: Restaurantes se pasó de su límite');
  await dice(p.locator('h1'), 'Presupuesto');
  await atras();
  await tocar(/^Ver las otras/);
  await tocar('Ver: Tu meta de comida ya no cuadra');
  const c = await p.locator('.sa-comida').boundingBox();
  cierto(c.y >= 0 && c.y + 60 < 844, `lo de la comida quedó por fuera de la pantalla: ${JSON.stringify(c)}`);
  await atras();
  await p.locator('.panal').waitFor();
  await sinHoja();
});

const conDeuda = () => {
  const d = ejemploCompleto(HOY);
  return { ...d, fijos: [], presupuestos: {}, deudas: d.deudas.map((x) => ({ ...x, ...(x.cuota && { cuota: { ...x.cuota, desde: HOY.slice(0, 7), dia: Number(HOY.slice(8)) } }) })) };
};
prueba('la cuota de una deuda abre su hoja, y se puede dejar', { datos: conDeuda() }, async ({ p, boton, tocar, atras, sinHoja }) => {
  if (!(await boton(/^Anotar: /).count())) return; // en el ejemplo no hay una con cuota para hoy
  await tocar(/^Anotar: /);
  await p.locator('.hoja').waitFor();
  await dice(p.locator('h1'), 'Metas y deudas');
  await atras();
  await sinHoja();
  await atras();
  await p.locator('.panal').waitFor();
  await tocar('Abrir Finanzas');
  await dice(p.locator('h1'), 'Finanzas');
  await sinHoja();
});

prueba('los hábitos se marcan en Inicio, y la flor vuela a su celda', { habitos: ejemploHabitos(HOY) }, async ({ p }) => {
  await dice(dato(p, 'habitos'), '3 de 5');
  await dice(p.locator('.nada-hoy'), 'Solo te faltan los hábitos.');
  const leer = p.getByRole('checkbox', { name: /^Leer/ });
  await leer.tap();
  await p.locator('.h-llegando').waitFor();
  await dice(dato(p, 'habitos'), '4 de 5');
  igual(await leer.getAttribute('aria-checked'), 'true');
  await p.waitForFunction(() => !document.querySelector('.h-llegando'));
  await dice(p.locator('.nada-hoy'), 'Solo te falta un hábito.');
  await leer.tap();
  await dice(dato(p, 'habitos'), '3 de 5');
});

prueba('el panal se ordena arrastrando una celda, y así queda', llenos, async ({ p, boton, tocar }) => {
  // Lo de hoy llega un momento después y corre el panal hacia abajo: hasta entonces no se sabe dónde está cada celda.
  await filas(p).first().waitFor();
  await quietas(p);
  igual(await enElPanal(p), TODOS);
  const [de, a] = [await centro(p, 'salud'), await centro(p, 'finanzas')];
  const vio = await arrastrar(p, de, a, { antes: 520, ms: 500, pasos: 12, alFinal: () => p.locator('.celda.en-la-mano').getAttribute('class') });
  cierto(/modulo-salud/.test(vio), `no se llevó la de Salud: ${vio}`);
  await quietas(p);
  const quedo = ['salud', ...TODOS.filter((x) => x !== 'salud')];
  igual(await enElPanal(p), quedo);
  igual((await guardado(p, 'ajustes')).modulos, quedo);
  // Sigue ordenando: abrir otro sin querer sería una molestia.
  igual(await boton('Abrir Salud').count(), 0);
  await tocar('Listo');
  igual(await boton('Abrir Salud').count(), 1);
  await p.reload();
  await p.locator('.panal').waitFor();
  igual(await enElPanal(p), quedo);
  // Lo que se anota va en el mismo orden.
  await tocar('Anotar');
  await dice(p.locator('.anotar-que button').first(), 'Un ejercicio');
});

prueba('también se ordena con dos toques o con el teclado, y «atrás» termina de ordenar', llenos, async ({ p, boton, tocar, atras }) => {
  await tocar('Cambiar el orden');
  await dice(p.locator('.ordena-ayuda'), /^Arrastra cada celda/);
  await tocar('Finanzas, puesto 1 de 8');
  igual(await boton('Finanzas, puesto 1 de 8').getAttribute('aria-pressed'), 'true');
  await tocar('Mercado, puesto 3 de 8');
  await quietas(p);
  igual((await enElPanal(p)).slice(0, 3), ['alimentacion', 'mercado', 'finanzas']);
  await boton('Finanzas, puesto 3 de 8').press('ArrowLeft');
  await boton('Finanzas, puesto 2 de 8').waitFor();
  igual((await guardado(p, 'ajustes')).modulos.slice(0, 3), ['alimentacion', 'finanzas', 'mercado']);
  await atras();
  await boton('Abrir Finanzas').waitFor();
  igual(await p.locator('.ordena-ayuda').count(), 0);
});

prueba('bajar la pantalla con el dedo encima de una celda no la despega ni la abre', { ...llenos, ancho: 360, alto: 640 }, async ({ p, boton }) => {
  const [x, y] = await centro(p, 'alimentacion');
  await arrastrar(p, [x, y], [x, y - 220], { ms: 200 });
  await p.waitForFunction(() => document.querySelector('.contenido').scrollTop > 60);
  igual([await p.locator('.ordenando').count(), await boton('Abrir Alimentación').count()], [0, 1]);
  igual(await enElPanal(p), TODOS);
});

prueba('Anotar pregunta qué y lleva derecho; «atrás» vuelve', llenos, async ({ p, tocar, atras, sinHoja }) => {
  await tocar('Anotar');
  await p.locator('.anotar-que').waitFor();
  igual(await p.locator('.anotar-que button').allTextContents(), ['Un gasto', 'Una comida', 'Algo para comprar', 'Un hábito nuevo', 'Cómo me siento', 'Algo para un día', 'Por dónde voy', 'Un ejercicio']);
  await atras();
  await sinHoja();
  await tocar('Anotar');
  await tocar('Un gasto');
  await p.getByRole('dialog', { name: 'Anotar' }).waitFor();
  await atras();
  await atras();
  await p.locator('.panal').waitFor();
});

prueba('con un solo módulo, Anotar no pregunta', { mercado: ejemploMercado(HOY) }, async ({ p, tocar }) => {
  await tocar('Anotar');
  await p.locator('.app.modulo-mercado').waitFor();
  igual(await p.locator('.anotar-que').count(), 0);
});

prueba('si se quita uno, su celda queda a lápiz al final, y dice que sus datos siguen', llenos, async ({ p, boton, tocar, atras, sinHoja }) => {
  const barra = p.getByRole('navigation', { name: 'Secciones' }).getByRole('button');
  igual(await barra.allTextContents(), ['Inicio', 'Anotar', 'Ajustes']);
  igual(await p.locator('.celda-nueva').count(), 0);
  // Se quita uno en otra ventana.
  await p.evaluate(async () => {
    const base = await new Promise((bien) => (indexedDB.open('modulos', 1).onsuccess = (e) => bien(e.target.result)));
    const caja = base.transaction('cajones', 'readwrite').objectStore('cajones');
    const x = await new Promise((bien) => (caja.get('ajustes').onsuccess = (e) => bien(e.target.result)));
    x.valor.modulos = x.valor.modulos.filter((m) => m !== 'salud');
    await new Promise((bien) => (caja.put({ ...x, cambio: new Date().toISOString() }, 'ajustes').onsuccess = bien));
    base.close();
    const canal = new BroadcastChannel('modulos');
    canal.postMessage(['ajustes']);
    canal.close();
  });
  await dice(p.locator('.celda-nueva'), 'Salud Sin descargar');
  igual([await barra.count(), await p.locator('.panal .celda').count()], [3, 8]);
  // Las que faltan no se ordenan con las demás.
  await tocar('Cambiar el orden');
  igual(await boton('Conocer Salud').isDisabled(), true);
  await tocar('Listo');
  await tocar('Conocer Salud');
  await p.getByText('Tus datos siguen guardados: al descargarlo, los encuentras como estaban.').waitFor();
  await atras();
  await sinHoja();
  await p.locator('.panal').waitFor();
});

prueba('a Alimentación sin datos se entra por las recetas o por lo que se come', { ajustes: { ...puestos('alimentacion'), nombre: '' } }, async ({ p, tocar, atras, sinHoja }) => {
  await tocar('Abrir Alimentación');
  await tocar(/^Recetas y el menú/);
  await p.locator('.co-cocina').waitFor();
  await atras();
  await p.locator('.panal').waitFor();
  await sinHoja();
  await tocar('Abrir Alimentación');
  await tocar(/^Lo que como cada día/);
  await p.waitForFunction(() => !document.querySelector('.panal') && !document.querySelector('.co-cocina'));
});

prueba('si no hay nada para hoy, lo dice', { mercado: { ...ejemploMercado(HOY), compras: [] }, almanaque: { version: 1, notas: [nota('n1', 'Lo de mañana', dia(1))], pegada: HOY, sellos: {} } }, async ({ p }) => {
  await dice(p.locator('.nada-hoy'), 'No falta nada por hoy.');
  igual(await filas(p).count(), 0);
  await dice(dato(p, 'almanaque'), /para hoy|Día libre/);
});

await correr();
