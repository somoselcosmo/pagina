/* La cosecha del mes en un celular simulado: de Inicio al frasco, la repisa, el año y la imagen. */
import { cosechaDe, diciembre, enero, frasco, platosDeEnero, PRIMERO } from '../ejemplo-cosecha.mjs';
import { arrastrar, cierto, correr, dice, enFecha, guardado, igual, panalLleno, prueba, texto } from './ayuda.mjs';

const con = (x = {}, hoy = PRIMERO) => ({ ...enero(), panal: { ...panalLleno(), platos: platosDeEnero }, ...x, ...enFecha(hoy) });
const aviso = (p) => p.locator('.aviso-cosecha');
const titulo = (p, que) => dice(p.locator('.cosecha:not(.saliendo) section.aqui h2'), que);
const suyo = async (p, mes = '2027-01') => (await guardado(p, 'cosecha')).frascos.find((f) => f.mes === mes);
/** Lo que se escribe o se escoge queda guardado al momento. */
async function quedo(p, mira, que) {
  const limite = Date.now() + 3000;
  while (!mira(await suyo(p))) {
    if (Date.now() > limite) throw new Error(`no quedó guardado: ${que}`);
    await p.waitForTimeout(60);
  }
}
const abrir = async (p) => {
  await aviso(p).tap();
  await p.locator('.cosecha:not(.saliendo) section.aqui').waitFor();
};
const cerrada = (p) => p.locator('.cosecha:not(.saliendo)').waitFor({ state: 'detached' });

prueba('de Inicio a la repisa: la semilla, el nombre, la corazonada, la frase y guardar', con({ cosecha: cosechaDe([diciembre()]) }), async ({ p, boton, tocar, sinHoja }) => {
  await dice(aviso(p), /Tu cosecha de enero está lista/);
  await abrir(p);
  // En diciembre se sembró cocinar más: 13 días, y la meta eran 12.
  await titulo(p, 'Tu semilla floreció');
  await dice(p.locator('section.aqui .cs-titulo p'), 'Cocinar más: cocinaste 13 días. En diciembre fueron 8.');
  await tocar('Seguir');
  await titulo(p, 'Enero, el mes del primer libro');
  // Mientras se sirve, el primer toque la acaba de servir.
  await tocar('Seguir');
  await p.locator('.cosecha:not(.sirviendo)').waitFor();
  await tocar('Ver los números del mes');
  await dice(p.locator('.cs-cifras'), /Días con algo anotado 31 de 31/);
  await tocar('Listo');
  await sinHoja();
  await tocar('Cambiar el nombre');
  await p.getByLabel('O escribe el tuyo').fill('Por fin leí');
  await tocar('Ponerle este nombre');
  await sinHoja();
  await titulo(p, 'Enero: Por fin leí');
  cierto(await p.evaluate(() => document.getElementById('raiz').inert), 'al cerrar la hoja, lo de abajo sigue sin poderse tocar');
  await tocar('Seguir');
  await titulo(p, 'Lo que hizo distinto a enero');
  igual(await p.locator('.cs-cosa').count(), 3);
  await tocar('Seguir');
  await titulo(p, 'Tengo una corazonada');
  await dice(p.locator('section.aqui .cs-titulo p'), 'Los días que te moviste, tu cielo estuvo más claro');
  await tocar('Seguir');
  await p.getByLabel('En una frase, si quieres').fill('Mi mamá aprendió a hacer videollamada');
  await quedo(p, (f) => f.frase === 'Mi mamá aprendió a hacer videollamada' && !f.guardado, 'la frase');
  await tocar('Pegarla al frasco');
  await titulo(p, '¿Qué siembras para febrero?');
  igual(await p.locator('.cs-opciones button').count(), 4);
  const [primera] = await p.locator('.cs-opciones button').all();
  await primera.tap();
  await p.locator('.cs-opciones button[aria-pressed="true"]').waitFor();
  await tocar('Sembrar y guardar el frasco');
  await titulo(p, 'Enero queda guardado');
  const f = await suyo(p);
  igual([f.guardado, f.nombre, f.foto.cora.par, f.foto.cora.es, !!f.semilla.id], [PRIMERO, 'Por fin leí', 'mover-cielo', 'pregunta', true]);
  cierto(!JSON.stringify(f.foto).includes('$'), 'en el frasco no va plata');
  igual((await suyo(p, '2026-12')).semilla.fue, 'flor');
  await tocar('Verlo en la repisa');
  await cerrada(p);
  await boton('Ver enero de 2027: Por fin leí').waitFor();
  igual(await p.evaluate(() => document.getElementById('raiz').inert), false);
  await dice(p.locator('.repisa'), /El mes de la natilla 2026 .+ Por fin leí Febrero:/);
  await tocar('Volver a Inicio');
  igual(await aviso(p).count(), 0);
});

prueba('el cielo se mira sin preguntar, y se puede apagar en Mi panal', con({ cosecha: cosechaDe([]) }), async ({ p, boton, tocar, atras }) => {
  await abrir(p);
  // Sin semilla de antes, empieza por el frasco.
  await titulo(p, /^Enero, /);
  for (let i = 0; i < 2; i++) await boton('Seguir').tap();
  await titulo(p, 'Lo que hizo distinto a enero');
  await tocar('Seguir');
  await titulo(p, 'Tengo una corazonada');
  igual(await p.locator('.cs-pasos button').count(), 5);
  await atras();
  await cerrada(p);
  await p.locator('.cosecha').waitFor({ state: 'detached' });
  await tocar(/^Mi panal/);
  const cielo = p.getByRole('switch', { name: /Mirar también mi cielo/ });
  igual(await cielo.isChecked(), true);
  await cielo.tap();
  await p.waitForFunction(() => !document.querySelector('.interruptor input').checked);
  await tocar(/^Abrir la cosecha de enero/);
  igual(await p.locator('.cs-pasos button').count(), 4);
  igual((await guardado(p, 'cosecha')).cielo, 'no');
});

prueba('se pasa con el dedo, y se puede guardar sin frase y sin sembrar', con({ cosecha: cosechaDe([], 'no') }), async ({ p, tocar }) => {
  await abrir(p);
  await p.waitForTimeout(600);
  await arrastrar(p, [330, 400], [40, 400]);
  await titulo(p, 'Lo que hizo distinto a enero');
  await arrastrar(p, [330, 400], [40, 400]);
  await titulo(p, '¿Qué quieres recordar de enero?');
  // El título cambia a mitad de camino. Mientras la tira se acomoda, un toque solo la detiene.
  await p.waitForFunction(() => {
    const t = document.querySelector('.cs-tira');
    return Math.abs(t.scrollLeft - 2 * t.clientWidth) < 2;
  });
  await tocar('Ahora no');
  await tocar('Guardar sin sembrar');
  await titulo(p, 'Enero queda guardado');
  const f = await suyo(p);
  igual([f.guardado, f.frase, f.semilla], [PRIMERO, '', null]);
  // Volver a abrirlo no cambia nada: se ve lo que quedó.
  await tocar('Verlo en la repisa');
  await cerrada(p);
  await tocar(/^Ver enero de 2027/);
  await titulo(p, /^Enero, /);
  igual(await suyo(p), f);
});

prueba('la semilla propia: se escribe, y al otro mes se pregunta cómo fue', con({ cosecha: cosechaDe([diciembre({ semilla: { id: '', texto: 'Llamar a mi mamá', meta: 0, antes: 0, fue: '' } })], 'no') }), async ({ p, boton, tocar, sinHoja }) => {
  await abrir(p);
  await titulo(p, '¿Cómo te fue con tu semilla?');
  await tocar('No se dio');
  await titulo(p, 'Esta vez no se dio');
  await tocar('Floreció');
  await titulo(p, 'Tu semilla floreció');
  await p.locator('.cs-pasos button').last().tap();
  await titulo(p, '¿Qué siembras para febrero?');
  await tocar('Escribir otra');
  await p.getByLabel('Algo chiquito y concreto').fill('Dormir sin el celular');
  await tocar('Sembrar esta');
  await sinHoja();
  igual(await boton('Dormir sin el celular').getAttribute('aria-pressed'), 'true');
  await tocar('Sembrar y guardar el frasco');
  await titulo(p, 'Enero queda guardado');
  igual([(await suyo(p)).semilla.texto, (await suyo(p, '2026-12')).semilla.fue], ['Dormir sin el celular', 'flor']);
});

prueba('la plata tapada en Finanzas también sale tapada aquí, y al cerrar se vuelve a tapar', { ...con({ cosecha: cosechaDe([], 'no') }) }, async ({ p, tocar, sinHoja, boton }) => {
  await p.evaluate(() => localStorage.setItem('finanzas.oculta', 'si'));
  await p.reload();
  const cifras = p.locator('.cs-cifras');
  const numeros = async () => {
    await tocar('Ver los números del mes');
    await cifras.waitFor();
  };
  await abrir(p);
  await p.locator('.cosecha.sirviendo').waitFor();
  await p.locator('.cosecha:not(.sirviendo)').waitFor();
  await numeros();
  await dice(cifras, /Cocinaste 13 veces/);
  cierto(!/\$ ?\d/.test(await texto(cifras)), `se ve la plata: ${await texto(cifras)}`);
  await tocar('Mostrarla');
  await dice(cifras, /Entró \$ [\d.]+/);
  await tocar('Listo');
  await sinHoja();
  await numeros();
  cierto(!/\$ ?\d/.test(await texto(cifras)), 'quedó destapada');
  igual(await boton('Mostrarla').count(), 1);
});

prueba('al año vuelve el frasco con la frase, una sola vez', con({ cosecha: cosechaDe([diciembre()], 'no') }, '2027-12-15'), async ({ p, tocar }) => {
  await dice(aviso(p), 'Hace un año guardaste esto Se abrió tu frasco de diciembre');
  await aviso(p).tap();
  await titulo(p, 'Hace un año');
  await p.getByRole('img', { name: 'Escribiste: Bailamos hasta las tres' }).waitFor();
  await tocar('Volver a taparlo');
  await cerrada(p);
  igual([(await suyo(p, '2026-12')).revisto, await aviso(p).count()], [true, 0]);
  await tocar(/^Mi panal/);
  await tocar('Ver diciembre de 2026: El mes de la natilla');
  await titulo(p, 'Diciembre, el mes de la natilla');
});

prueba('desde el frasco de hace un año se ve todo ese mes', con({ cosecha: cosechaDe([diciembre()], 'no') }, '2027-12-20'), async ({ p, tocar }) => {
  await aviso(p).tap();
  await tocar('Ver todo ese diciembre');
  await titulo(p, 'Diciembre, el mes de la natilla');
  await tocar('Cerrar');
  await cerrada(p);
  cierto(!(await p.evaluate(() => document.getElementById('raiz').inert)), 'la app se puede volver a tocar');
});

prueba('la imagen sale con el frasco pintado y las letras', con({ cosecha: cosechaDe([diciembre(), frasco('2027-01', 'El mes del ajiaco', [['finanzas', 20], ['casa', 5]])], 'no') }), async ({ p, tocar }) => {
  await tocar(/^Mi panal/);
  await tocar('Ver enero de 2027: El mes del ajiaco');
  await p.locator('.cs-pasos button').last().tap();
  await tocar('Compartir una imagen');
  const [baja] = await Promise.all([p.waitForEvent('download'), tocar('Guardar la imagen')]);
  igual(baja.suggestedFilename(), 'cosecha-2027-01.png');
  const datos = (await import('node:fs')).readFileSync(await baja.path()).toString('base64');
  const colores = await p.evaluate(async (datos) => {
    const img = new Image();
    img.src = `data:image/png;base64,${datos}`;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d');
    c.drawImage(img, 0, 0);
    const en = (x, y, w, h) => [...new Uint32Array(c.getImageData(x, y, w, h).data.buffer)].map((n) => `#${[n & 255, (n >> 8) & 255, (n >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')}`);
    return { talla: [img.width, img.height], miel: en(600, 1100, 1, 1)[0], tapa: en(400, 400, 1, 1)[0], letras: en(100, 60, 1000, 200).filter((x) => x === '#3d2200').length };
  }, datos);
  igual([colores.talla, colores.tapa], [[1200, 1500], '#3158bc']);
  cierto(['#d9861f', '#f2a42a'].includes(colores.miel), `la miel salió ${colores.miel}`);
  cierto(colores.letras > 2000, 'el nombre salió escrito');
});

prueba('sin nada anotado, la repisa dice cuándo sale el primero', { ajustes: { ...enero().ajustes, modulos: ['finanzas'], desde: `${PRIMERO}T12:00:00.000Z` }, cosecha: cosechaDe(), ...enFecha(PRIMERO) }, async ({ p, tocar }) => {
  igual(await aviso(p).count(), 0);
  await tocar(/^Mi panal/);
  await dice(p.locator('.mis-cosechas > p'), /El primero sale en marzo/);
  igual(await p.getByRole('switch').count(), 0);
});

prueba('con menos movimiento, sale todo de una vez', con({ quieto: true, cosecha: cosechaDe([], 'no') }), async ({ p, boton }) => {
  await abrir(p);
  await p.locator('.cosecha:not(.sirviendo)').waitFor();
  await boton('Seguir').tap();
  await titulo(p, 'Lo que hizo distinto a enero');
});

correr();
