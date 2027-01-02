/* Mi panal en un celular simulado: el renglón de Inicio, cómo se llena una celda y qué dice cada una. */
import { ejemplo, ejemploAnimo } from '../ejemplo.mjs';
import { cierto, correr, dice, enFecha, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const dia = (n) => new Date(Date.parse(`${HOY}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const vacio = { version: 1, llenas: {}, nuevas: [], dias: {}, platos: [] };
const ajustes = (...modulos) => ({ version: 1, nombre: 'Lucía', modulos, desde: '2026-01-01T12:00:00.000Z', ultimaCopia: '' });
const detalle = (p) => p.locator('.mp-detalle');
/** Una persona con Mercado abierto seis días distintos. */
const casiLlena = { ajustes: ajustes('mercado'), panal: { ...vacio, llenas: { finanzas: dia(-9) }, dias: { mercado: [-20, -15, -9, -5, -4, -2].map(dia) } } };

prueba('al séptimo día se llena la celda, se avisa en Inicio y queda guardada', { ...casiLlena, ...enFecha(HOY) }, async ({ p, boton, tocar, aviso, atras }) => {
  await dice(p.locator('.entrada-panal small'), '1 de 17 celdas llenas');
  await tocar('Abrir Mercado');
  await atras();
  await p.locator('.aviso').filter({ hasText: 'Se llenó una celda de Mi panal: Mercado' }).waitFor({ timeout: 12000 });
  await dice(p.locator('.entrada-panal small'), 'Se llenó una celda: Mercado');
  await tocar(/^Mi panal/);
  await dice(p.locator('.mp-cuenta'), '2 de 17');
  // Sale escogida la nueva.
  igual(await boton('Mercado, llena').getAttribute('aria-pressed'), 'true');
  await dice(detalle(p), /Llena desde hoy Mercado Lo usaste 7 días/);
  await tocar('Volver a Inicio');
  await dice(p.locator('.entrada-panal small'), '2 de 17 celdas llenas');
  const g = await guardado(p, 'panal');
  igual([g.llenas.mercado, g.nuevas, g.dias], [HOY, [], {}]);
});

prueba('sale la que sigue, y cada celda dice qué hay que hacer', { ...casiLlena, ...enFecha(HOY) }, async ({ p, boton, tocar, atras }) => {
  await tocar(/^Mi panal/);
  await dice(detalle(p), /La que sigue Mercado Úsalo 7 días\. No tienen que ser seguidos\. 6 de 7 días/);
  igual(await p.locator('.mp-celda').count(), 17);
  await tocar('Finanzas, llena');
  await dice(detalle(p), /Llena desde el \d+ de .+ Finanzas Lo usaste 7 días/);
  await tocar('Ánimo, vacía');
  await dice(detalle(p), /Vacía Ánimo No lo tienes descargado/);
  await tocar('Todo a salvo, vacía');
  await dice(detalle(p), /Guarda tu primera copia, en Ajustes/);
  await tocar('La Colmena completa, lleva 1 de 8');
  await dice(detalle(p), /1 de 8 módulos/);
  igual(await boton('Celda secreta').count(), 2);
  await p.locator('.mp-celda[aria-label="Celda secreta"]').first().tap();
  await dice(detalle(p), '? Secreta ¿Qué será? Esta se encuentra sin buscarla.');
  await atras();
  await p.locator('.entrada-panal').waitFor();
});

prueba('la primera vez cuenta lo que ya estaba anotado, con un solo aviso', { datos: ejemplo(HOY), animo: ejemploAnimo(HOY), panal: vacio, ...enFecha(HOY) }, async ({ p, tocar }) => {
  await p.locator('.aviso').filter({ hasText: /^Se llenaron \d celdas de Mi panal$/ }).waitFor();
  await tocar(/^Mi panal/);
  await p.locator('.mp-celda[aria-label="Ánimo, llena"].mp-estrena').waitFor();
  cierto((await guardado(p, 'panal')).llenas.copia, 'la copia ya estaba guardada');
});

prueba('de madrugada se llena la secreta', { ajustes: ajustes('mercado'), panal: vacio, ...enFecha(HOY, '02:30') }, async ({ p, tocar, aviso }) => {
  await aviso('¿Tú también por aquí? Ve a dormir');
  await tocar(/^Mi panal/);
  await dice(detalle(p), /¿Tú también por aquí\? Abriste la app de madrugada/);
});

prueba('a otra hora, no', { ajustes: ajustes('mercado'), panal: vacio, ...enFecha(HOY, '04:10') }, async ({ p }) => {
  await p.waitForTimeout(2000);
  igual((await guardado(p, 'panal')).llenas, {});
});

prueba('sin módulos todavía no sale', { ajustes: ajustes() }, async ({ p }) => {
  await p.locator('.empieza').waitFor();
  igual(await p.locator('.entrada-panal').count(), 0);
});

prueba('con el celular más pequeño, todo cabe y se alcanza', { ...casiLlena, ancho: 320, alto: 568, ...enFecha(HOY) }, async ({ p, tocar }) => {
  await tocar(/^Mi panal/);
  const sobra = await p.evaluate(() => {
    const c = document.querySelector('.mi-panal');
    const celdas = [...document.querySelectorAll('.mp-celda')].map((x) => x.getBoundingClientRect());
    return [c.scrollWidth - c.clientWidth, Math.min(...celdas.map((r) => r.left)) >= 0, Math.max(...celdas.map((r) => r.right)) <= innerWidth, Math.min(...celdas.map((r) => r.width)) > 44];
  });
  igual(sobra, [0, true, true, true]);
  await p.locator('.mp-ayuda').scrollIntoViewIfNeeded();
  cierto((await texto(p.locator('.mp-ayuda'))).startsWith('Un día cuenta'), 'falta la explicación');
});

await correr();
