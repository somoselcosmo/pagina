/* El permiso para los datos de salud: cuándo se pide, qué pasa si se dice que no y cómo se quita. */
import { ejemplo, ejemploAnimo, ejemploComida, ejemploHabitos } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, darPermiso, dice, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const sin = (...modulos) => ({ sinPermiso: true, ajustes: { version: 1, nombre: '', modulos, desde: new Date().toISOString(), ultimaCopia: new Date().toISOString(), permiso: null } });
const hoja = (p) => p.locator('.permiso');
const permiso = async (p) => (await guardado(p, 'ajustes')).permiso;

prueba('se pide al abrir uno de salud: hay que marcar las dos, y no se vuelve a pedir', sin('salud', 'animo', 'finanzas'), async ({ p, tocar, atras }) => {
  await tocar('Abrir Finanzas');
  await p.locator('.app.modulo-finanzas').waitFor();
  igual(await hoja(p).count(), 0);
  await atras();
  await tocar('Abrir Salud');
  await hoja(p).waitFor();
  await tocar('Dar permiso y seguir');
  await p.getByText('Estos módulos son solo para mayores de 18.').waitFor();
  await p.getByRole('checkbox', { name: 'Tengo 18 años o más.' }).tap();
  await tocar('Dar permiso y seguir');
  await p.getByText('Sin esto no se puede guardar nada.').waitFor();
  igual(await permiso(p), null);
  await darPermiso(p);
  await p.locator('.app.modulo-salud').waitFor();
  cierto((await permiso(p)).dado, 'no quedó guardado');
  await atras();
  await tocar('Abrir Ánimo');
  await p.locator('.app.modulo-animo').waitFor();
  igual(await hoja(p).count(), 0);
});

prueba('si se dice que no, se vuelve a Inicio y lo demás sirve', sin('animo', 'mercado'), async ({ p, tocar, atras, sinHoja }) => {
  await tocar('Abrir Ánimo');
  await tocar('Ahora no');
  await p.getByRole('dialog', { name: 'No pasa nada' }).waitFor();
  await tocar('Leer otra vez');
  await sinHoja();
  await hoja(p).waitFor();
  // «Atrás» también pregunta, y no deja entrar.
  await atras();
  await tocar('Seguir sin permiso');
  await hoja(p).waitFor({ state: 'detached' });
  await p.locator('.panal').waitFor();
  igual((await permiso(p)).dado, false);
  await tocar('Abrir Mercado');
  await p.locator('.app.modulo-mercado').waitFor();
  await atras();
  await tocar('Abrir Ánimo');
  await hoja(p).waitFor();
});

prueba('a quien ya tenía algo anotado se le pregunta al abrir, y sus datos siguen', { ...sin('habitos', 'animo'), habitos: ejemploHabitos(HOY), animo: ejemploAnimo(HOY) }, async ({ p, tocar }) => {
  await hoja(p).waitFor();
  const eran = await guardado(p, 'habitos');
  await darPermiso(p);
  await p.locator('.lo-de-hoy').waitFor();
  igual(await guardado(p, 'habitos'), eran);
  await p.reload();
  await p.locator('.lo-de-hoy').waitFor();
  igual(await hoja(p).count(), 0);
});

prueba('sin permiso, lo de salud no se marca en Inicio ni se reparte en Mensajería', { ...sin('habitos', 'finanzas', 'animo'), habitos: ejemploHabitos(HOY) }, async ({ p, tocar }) => {
  await hoja(p).waitFor();
  await tocar('Ahora no');
  await tocar('Seguir sin permiso');
  await hoja(p).waitFor({ state: 'detached' });
  igual(await p.locator('.lo-de-hoy .filas > li').count(), 0);
  await tocar('Anotar');
  await p.locator('.mj-campo textarea').fill('Estoy cansado');
  await p.locator('.mj-encargo').first().waitFor();
  await p.locator('.mj-moneda').tap();
  await hoja(p).waitFor();
  await tocar('Ahora no');
  await tocar('Seguir sin permiso');
  await hoja(p).waitFor({ state: 'detached' });
  igual((await guardado(p, 'animo'))?.marcas?.length ?? 0, 0);
  cierto((await p.locator('.mj-campo textarea').inputValue()).startsWith('Estoy cansado'), 'se perdió lo escrito');
  await p.locator('.mj-moneda').tap();
  await darPermiso(p);
  await p.waitForFunction(() => !document.querySelector('.mj-campo'));
  igual((await guardado(p, 'animo')).marcas.length, 1);
});

prueba('en Ajustes se quita, y eso borra lo de salud y nada más', { datos: ejemplo(HOY), comida: ejemploComida(HOY, ALIMENTOS), animo: ejemploAnimo(HOY) }, async ({ p, tocar, aviso, sinHoja }) => {
  const finanzas = await guardado(p, 'finanzas');
  await tocar('Ajustes');
  await dice(p.locator('.permiso-dado'), /^Diste permiso: /);
  await tocar('Quitar el permiso');
  await tocar('Quitarlo y borrar esos datos');
  await aviso('Permiso quitado, y esos datos borrados');
  await sinHoja();
  await p.getByText('No has dado permiso.').waitFor();
  igual([await guardado(p, 'animo'), await guardado(p, 'finanzas')], [undefined, finanzas]);
  const comida = await guardado(p, 'alimentacion');
  igual([comida.registros.length, Object.keys(comida.pesos).length, comida.cuerpo], [0, 0, null]);
});

prueba('se puede borrar solo el peso, y el diario sigue', { comida: ejemploComida(HOY, ALIMENTOS) }, async ({ p, tocar, aviso }) => {
  const era = await guardado(p, 'alimentacion');
  await tocar('Ajustes');
  await tocar('Cómo funciona Alimentación');
  await tocar('Borrar solo el peso');
  await p.getByRole('dialog', { name: 'Borrar tu peso' }).getByRole('button', { name: 'Borrar solo el peso' }).tap();
  await aviso('Peso borrado');
  const d = await guardado(p, 'alimentacion');
  igual([d.cuerpo, d.pesos, d.registros.length], [null, {}, era.registros.length]);
  await tocar('Deshacer');
  await aviso('quedó como estaba');
  igual((await guardado(p, 'alimentacion')).pesos, era.pesos);
});

for (const [n, o] of [['320×568', { ancho: 320, alto: 568 }], ['390×844, oscuro', { tema: 'dark' }]]) {
  prueba(`cabe en ${n}`, { ...sin('salud'), ...o }, async ({ p, tocar }) => {
    await tocar('Abrir Salud');
    await hoja(p).waitFor();
    await p.waitForTimeout(600);
    // Ningún dibujo tapa su nombre ni al de al lado.
    const encima = await p.locator('.permiso-modulos li').evaluateAll((l) => l.flatMap((li) => {
      const r = document.createRange();
      r.selectNodeContents(li.lastChild);
      const [n, c] = [r.getBoundingClientRect(), li.getBoundingClientRect()];
      return [...li.querySelectorAll('svg')].map((s) => s.getBoundingClientRect()).filter((s) => s.bottom > n.top + 2 || s.left < c.left - 6 || s.right > c.right + 6).map(() => li.textContent);
    }));
    igual(encima, [], 'dibujos montados');
    if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/permiso-${o.ancho ?? 390}.png` });
    await tocar('Dar permiso y seguir');
    await p.waitForTimeout(700);
    const [ancho, boton, casilla, pie] = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('.permiso .ins-pie .enlace').getBoundingClientRect().bottom - innerHeight, [...document.querySelectorAll('.permiso .error')].at(-1).getBoundingClientRect().bottom, document.querySelector('.permiso .ins-pie').getBoundingClientRect().top]);
    cierto(ancho <= 0 && boton <= 0 && casilla <= pie + 1, `no cabe: ${[ancho, boton, casilla, pie]}`);
    cierto((await texto(hoja(p))).includes('mayores de 18'), 'no dijo qué falta');
  });
}

await correr({ aLaVez: 4 });
