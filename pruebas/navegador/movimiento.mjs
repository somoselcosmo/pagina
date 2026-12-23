/* Cómo se mueve la app: lo que entra, lo que sale y lo que se llena. Que se vea, que no estorbe y que se pueda apagar. */
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, dice, guardado, HOY, igual, prueba, texto } from './ayuda.mjs';

const lleno = { datos: ejemplo(HOY), comida: ejemploComida(HOY, ALIMENTOS) };
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const numero = (t) => Number(t.replace(/\./g, '').replace(/[−$\s]/g, (c) => (c === '−' ? '-' : '')));

/** Lo que se está moviendo ahora: el nombre de cada animación y, si es un cambio suave, la propiedad que cambia. */
const moviendose = (p) => p.evaluate(() => window.seMueven().map((a) => a.animationName ?? a.transitionProperty));
/** Espera a que todo termine de moverse. */
const quieta = (p) => p.waitForFunction(() => !window.seMueven().length);
/** Anota todo lo que un número va diciendo, desde ahora. */
const anotarLoQueDice = (p, donde) =>
  p.evaluate((donde) => {
    const l = document.querySelector(donde);
    window.dijo = [l.textContent];
    new MutationObserver(() => window.dijo.push(document.querySelector(donde)?.textContent)).observe(l, { characterData: true, childList: true, subtree: true });
  }, donde);
const loQueDijo = async (p) => (await p.evaluate(() => window.dijo)).map(numero);
/** Para usar dentro de la página. Las que ya terminaron pueden seguir en la lista: esas no se mueven. */
const preparar = (p) => p.evaluate(() => { window.seMueven = () => document.getAnimations().filter((a) => a.playState === 'running'); });
/** Nada abierto, nada a medio salir y todo se puede volver a tocar. */
const sinRastro = (p) =>
  p.waitForFunction(() => !document.getElementById('hojas').children.length && !document.getElementById('raiz').inert && !document.documentElement.classList.contains('con-hoja'));

prueba('cada pantalla entra y sale por su lado', lleno, async ({ p, tocar }) => {
  await preparar(p);
  /** Toca y dice cómo se movió la pantalla. Mientras se mueve, nada se sale hacia los lados. */
  const mover = async (n) => {
    await tocar(n);
    const [paso, anima, ancho] = await p.evaluate(() => {
      const e = document.querySelector('.pantalla');
      return [e.dataset.paso, e.getAnimations().map((a) => a.animationName), document.scrollingElement.scrollWidth - innerWidth];
    });
    cierto(ancho <= 0, `al tocar «${n}», la página se corre hacia los lados`);
    await p.waitForFunction(() => !document.querySelector('.pantalla').getAnimations().length);
    return [paso, ...anima];
  };
  igual(await p.locator('.pantalla').getAttribute('data-paso'), 'arranca');
  igual(await mover('Abrir Finanzas'), ['entra', 'acercarse']);
  igual(await mover('Volver a Inicio'), ['vuelve', 'alejarse']);
  igual(await mover('Tienda'), ['cambia']);
  igual(await mover('Inicio'), ['cambia']);
  igual(await mover('Abrir Alimentación'), ['entra', 'acercarse']);
  // «Agregar» entra encima del diario y, al salir, se ve irse sin que estorbe.
  await tocar('Agregar al almuerzo');
  cierto((await moviendose(p)).includes('av-entrar-pantalla'), '«Agregar» no entra');
  await p.getByRole('searchbox').fill('arepa');
  const sale = await p.getByRole('button', { name: 'Listo' }).evaluate(async (b) => {
    b.click();
    await new Promise((bien) => requestAnimationFrame(bien));
    const e = document.querySelector('.av-pantalla-completa');
    return [e.classList.contains('av-saliendo'), e.inert, e.getAttribute('aria-hidden'), document.querySelector('.av-contenido').inert, document.querySelector('.av-navegacion').inert];
  });
  igual(sale, [true, true, 'true', false, false]);
  await p.locator('.av-pantalla-completa').waitFor({ state: 'detached' });
});

prueba('una hoja que se cierra se ve salir, y no estorba', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  const fila = p.getByRole('button', { name: /^Nombre/ });
  await fila.tap();
  await p.getByRole('textbox', { name: 'Tu nombre' }).fill('A medias');
  await p.waitForFunction(() => !document.querySelector('.hoja').getAnimations().length);
  const sale = await p.getByRole('button', { name: 'Cerrar', exact: true }).evaluate(async (b) => {
    b.click();
    await new Promise((bien) => requestAnimationFrame(bien));
    const l = [...document.querySelectorAll('.hoja-fondo')];
    return {
      cuantas: l.length, sale: l[0]?.classList.contains('saliendo'), tapada: l[0]?.inert && l[0]?.getAttribute('aria-hidden'), ids: l[0]?.querySelectorAll('[id]').length,
      // Mientras sale se ve igual que estaba, y lo de atrás ya se puede tocar.
      dice: l[0]?.querySelector('input').value, seMueve: l[0]?.querySelector('.hoja').getAnimations().map((a) => a.animationName),
      atras: document.getElementById('raiz').inert, foco: document.activeElement.textContent.slice(0, 6),
    };
  });
  igual(sale, { cuantas: 1, sale: true, tapada: 'true', ids: 0, dice: 'A medias', seMueve: ['bajar'], atras: false, foco: 'Nombre' });
  await sinRastro(p);
  igual((await guardado(p, 'ajustes')).nombre ?? '', '');
});

prueba('abrir y cerrar muy seguido no deja nada pegado', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  // Quince toques en el mismo botón, con la hoja a medio entrar o a medio salir.
  await p.getByRole('button', { name: /^Nombre/ }).evaluate(async (b) => {
    for (let i = 0; i < 15; i++) {
      b.click();
      await new Promise((bien) => setTimeout(bien, (i * 37) % 90));
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await new Promise((bien) => setTimeout(bien, (i * 53) % 70));
    }
  });
  await sinRastro(p);
  // Lo mismo con «Agregar», que se queda un momento mientras sale.
  await ir(p, 'Hoy');
  await p.getByRole('button', { name: 'Agregar a la cena' }).evaluate(async (b) => {
    for (let i = 0; i < 8; i++) {
      b.click();
      await new Promise((bien) => setTimeout(bien, 20 + ((i * 41) % 120)));
      [...document.querySelectorAll('.av-pantalla-completa:not(.av-saliendo) .av-agregar-pie button')].at(-1).click();
      await new Promise((bien) => setTimeout(bien, (i * 29) % 80));
    }
  });
  await p.locator('.av-pantalla-completa').waitFor({ state: 'detached' });
  // «Atrás» sigue sirviendo una vez por pantalla.
  await p.goBack();
  await p.locator('#t-alimentacion').waitFor();
});

prueba('dos hojas que se cierran seguidas salen las dos, y la de abajo sigue sirviendo', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Finanzas');
  await ir(p, 'Anotar');
  /** Abre las dos y cierra la de encima; `despues` corre un momento más tarde, cuando esa todavía va saliendo. */
  const conDos = async (despues) => {
    await tocar('Otra categoría');
    await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 2);
    await quieta(p);
    return p.evaluate(async (despues) => {
      const x = [...document.querySelectorAll('.hoja-cabeza .boton-icono')];
      x[1].click();
      await new Promise((bien) => setTimeout(bien, 60));
      if (despues === 'cerrar') x[0].click();
      await new Promise((bien) => requestAnimationFrame(bien));
      return [...document.querySelectorAll('.hoja-fondo')].map((f) => [f.classList.contains('saliendo'), f.inert]);
    }, despues);
  };
  igual(await conDos('nada'), [[false, false], [true, true]]);
  await p.waitForFunction(() => document.querySelectorAll('.hoja').length === 1);
  igual(await conDos('cerrar'), [[true, true], [true, true]]);
  await sinRastro(p);
});

prueba('al volver de «Agregar», el aguacate se llena y los números cuentan hasta el justo', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Alimentación');
  const comido = p.locator('.av-resumen-valor').first();
  await comido.waitFor();
  await quieta(p);
  const antes = await texto(comido);
  const estaba = await p.locator('.av-medidor-avance').evaluate((e) => getComputedStyle(e).strokeDasharray);
  await tocar('Agregar a la cena');
  await p.getByRole('searchbox').fill('arroz');
  await p.locator('.av-boton-rapido').first().tap();
  await p.locator('.aviso').waitFor();
  // Mientras se anota, el diario de atrás se queda como estaba: así, al volver, se ve cambiar.
  igual(await texto(comido), antes);
  await anotarLoQueDice(p, '.av-resumen-valor');
  await tocar('Listo');
  await p.waitForFunction(() => document.querySelector('.av-medidor-avance').getAnimations().some((a) => a.transitionProperty === 'stroke-dasharray'));
  const total = (await guardado(p, 'alimentacion')).registros.filter((r) => r.fecha === HOY).reduce((t, r) => t + r.kcal, 0);
  await dice(comido, new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(total)));
  const dijo = await loQueDijo(p);
  cierto(dijo.length > 5, `no contó: ${dijo}`);
  igual(dijo, dijo.toSorted((a, b) => a - b), 'se devuelve al contar');
  await quieta(p);
  cierto((await p.locator('.av-medidor-avance').evaluate((e) => getComputedStyle(e).strokeDasharray)) !== estaba, 'el aguacate no se llenó');
});

prueba('si el número cambia mientras va contando, sigue desde donde iba y termina en el último', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await anotarLoQueDice(p, '.av-resumen-valor');
  const [hoy, ayer] = await p.locator('.av-semana-dias button').evaluateAll((l) => {
    const i = l.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    return [i, i ? i - 1 : i + 1];
  });
  // De un día a otro, varias veces, sin esperar a que termine.
  await p.evaluate(async ([hoy, ayer]) => {
    const dias = document.querySelectorAll('.av-semana-dias button');
    for (let i = 0; i < 9; i++) {
      dias[i % 2 ? hoy : ayer].click();
      await new Promise((bien) => setTimeout(bien, 90));
    }
    dias[hoy].click();
  }, [hoy, ayer]);
  const total = lleno.comida.registros.filter((r) => r.fecha === HOY).reduce((t, r) => t + r.kcal, 0);
  await dice(p.locator('.av-resumen-valor').first(), new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(total)));
  await p.waitForTimeout(700);
  igual((await loQueDijo(p)).at(-1), Math.round(total));
});

prueba('un aviso sale, se va solo y el nuevo reemplaza al anterior', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await ir(p, 'Ajustes');
  for (const [que, dice] of [[/^Descargar mi diario/, 'diario-'], [/^Descargar mis pesos/, 'pesos-']]) {
    await tocar(que);
    await p.locator('.aviso', { hasText: dice }).waitFor();
  }
  igual(await p.locator('.aviso').count(), 1);
  // Dura menos de un parpadeo: se mira en cada cuadro.
  await p.waitForFunction(() => document.querySelector('.aviso-saliendo'));
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 1000 });
});

/** Un paseo por casi todo, tocando lo que abre, cierra, llena o cuenta. `mirar` se llama en cada parada. */
async function pasear({ p, tocar, opcion }, mirar) {
  const hoja = async (n) => {
    await tocar(n);
    await mirar(`la hoja de «${n}»`);
    await p.keyboard.press('Escape');
    await mirar(`al cerrar «${n}»`);
  };
  await mirar('Inicio');
  await tocar('Tienda');
  await mirar('Tienda');
  await hoja('Ver qué trae Alimentación');
  await tocar('Inicio');
  await tocar('Abrir Finanzas');
  await mirar('Resumen');
  await tocar('Mes anterior');
  await mirar('Otro mes');
  await ir(p, 'Metas');
  await mirar('Metas');
  await hoja('Nueva meta');
  await tocar('Volver a Inicio');
  await tocar('Abrir Alimentación');
  await mirar('Hoy');
  await tocar('Semana anterior');
  await mirar('Otra semana');
  await tocar('Agregar un vaso de agua de 250 ml');
  await mirar('El agua');
  await tocar('Agregar a la cena');
  await mirar('Agregar');
  await opcion('Frutas');
  await tocar('Listo');
  await mirar('Al volver');
  await ir(p, 'Progreso');
  await p.getByText('Ver los datos en una tabla').tap();
  await mirar('Progreso');
  await hoja('Anotar el peso');
  await ir(p, 'Ajustes');
  await mirar('Ajustes');
}

prueba('nada se queda moviéndose', lleno, async (t) => {
  await preparar(t.p);
  await pasear(t, async (donde) => {
    const siguen = await t.p.evaluate(async () => {
      const limite = performance.now() + 1500;
      while (window.seMueven().length && performance.now() < limite) await new Promise((bien) => setTimeout(bien, 30));
      return window.seMueven().map((a) => a.animationName ?? a.transitionProperty);
    });
    igual(siguen, [], donde);
  });
});

prueba('con «reducir movimiento», todo queda de una vez', { ...lleno, quieto: true }, async (t) => {
  const { p, tocar } = t;
  await preparar(p);
  // Anota lo que se queda un momento mientras sale, y lo que dura más de un cuadro.
  await p.evaluate(() => {
    window.vio = new Set();
    new MutationObserver(() => {
      for (const e of document.querySelectorAll('.saliendo, .av-saliendo, .aviso-saliendo')) window.vio.add(`sale: ${e.className}`);
      for (const a of document.getAnimations()) if (a.effect.getComputedTiming().endTime > 1) window.vio.add(`se mueve: ${a.animationName ?? a.transitionProperty}`);
    }).observe(document, { attributes: true, childList: true, subtree: true });
  });
  await pasear(t, async (donde) => {
    await p.waitForTimeout(60);
    igual(await p.evaluate(() => [...window.vio]), [], donde);
  });
  // Los números no cuentan: pasan de uno al otro.
  await ir(p, 'Hoy');
  await anotarLoQueDice(p, '.av-resumen-valor');
  await tocar('Agregar a la cena');
  await p.locator('.av-boton-rapido').first().tap();
  await p.locator('.aviso').waitFor();
  await tocar('Listo');
  const total = (await guardado(p, 'alimentacion')).registros.filter((r) => r.fecha === HOY).reduce((s, r) => s + r.kcal, 0);
  await dice(p.locator('.av-resumen-valor').first(), new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Math.round(total)));
  igual((await loQueDijo(p)).length, 2, 'contó');
});

await correr({ aLaVez: 3 });
