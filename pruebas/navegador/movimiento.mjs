/* Cómo se mueve la app: lo que entra, lo que sale y lo que se llena. Que se vea, que no estorbe y que se pueda apagar. */
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, cierto, correr, guardado, HOY, igual, prueba, sembrar } from './ayuda.mjs';

const comida = ejemploComida(HOY, ALIMENTOS);
const lleno = { datos: ejemplo(HOY), comida };
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const numero = (t) => Number(t.replace(/\./g, '').replace(/[−$\s]/g, (c) => (c === '−' ? '-' : '')));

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
});

prueba('Alimentación crece desde donde se tocó, encima de Inicio, y al volver Inicio se acomoda', lleno, async ({ p }) => {
  await preparar(p);
  const entra = await p.getByRole('button', { name: 'Abrir Alimentación' }).evaluate(async (b) => {
    const { left, top, width, height } = b.getBoundingClientRect();
    const en = { bubbles: true, clientX: left + width / 2, clientY: top + height / 2 };
    b.dispatchEvent(new PointerEvent('pointerdown', en));
    b.click();
    const limite = performance.now() + 2000;
    let a;
    while (!(a = document.getAnimations().find((x) => x.animationName === 'avocado-crece')) && performance.now() < limite) await new Promise((bien) => requestAnimationFrame(bien));
    return [a?.effect.pseudoElement, getComputedStyle(document.documentElement).getPropertyValue('--toque'), `${Math.round(en.clientY)}px`, a?.effect.getComputedTiming().duration];
  });
  igual(entra, ['::view-transition-new(root)', entra[2], entra[2], 280]);
  await quieta(p);
  // Ya abierta, se puede tocar de una vez.
  await p.getByRole('button', { name: 'Agregar un vaso de agua de 250 ml' }).tap();
  await p.goBack();
  const e = p.locator('.pantalla');
  igual([await e.getAttribute('data-paso'), await e.evaluate((x) => x.getAnimations().map((a) => a.animationName))], ['vuelve', ['alejarse']]);
  await quieta(p);
});

prueba('entrar y salir de Alimentación muy seguido no deja nada pegado', lleno, async ({ p, tocar }) => {
  await p.evaluate(async () => {
    const un = (n) => new Promise((bien) => setTimeout(bien, n));
    const hasta = async (cumple) => {
      while (!cumple()) await un(5);
    };
    // Doce veces, saliendo cuando todavía va creciendo y volviendo a entrar cuando Inicio todavía se acomoda.
    for (let i = 0; i < 12; i++) {
      [...document.querySelectorAll('#raiz .tarjeta-modulo button')].find((b) => b.textContent === 'Abrir Alimentación').click();
      await hasta(() => document.getElementById('root'));
      await un((i * 47) % 260);
      history.back();
      await hasta(() => !document.getElementById('root'));
      await un((i * 31) % 160);
    }
  });
  await p.locator('#t-alimentacion').waitFor();
  await sinRastro(p);
  igual(await p.evaluate(() => [document.querySelectorAll('#root').length, document.adoptedStyleSheets.length, [...document.styleSheets].filter((h) => h.disabled).length]), [0, 1, 0]);
  await tocar('Abrir Alimentación');
  await p.locator('.resumen').waitFor();
});

prueba('una hoja que se cierra se ve salir, y no estorba', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  await tocar('Nueva meta');
  await p.locator('.hoja').getByRole('textbox').first().fill('A medias');
  await p.waitForFunction(() => !document.querySelector('.hoja').getAnimations().length);
  const sale = await p.getByRole('button', { name: 'Cerrar', exact: true }).evaluate(async (b) => {
    b.click();
    await new Promise((bien) => requestAnimationFrame(bien));
    const l = [...document.querySelectorAll('.hoja-fondo')];
    return {
      cuantas: l.length, sale: l[0]?.classList.contains('saliendo'), tapada: l[0]?.inert && l[0]?.getAttribute('aria-hidden'), ids: l[0]?.querySelectorAll('[id]').length,
      // Mientras sale se ve igual que estaba, y lo de atrás ya se puede tocar.
      dice: l[0]?.querySelector('input').value, seMueve: l[0]?.querySelector('.hoja').getAnimations().map((a) => a.animationName),
      atras: document.getElementById('raiz').inert, foco: document.activeElement.textContent.trim(),
    };
  });
  igual(sale, { cuantas: 1, sale: true, tapada: 'true', ids: 0, dice: 'A medias', seMueve: ['bajar'], atras: false, foco: 'Nueva meta' });
  await sinRastro(p);
  igual((await guardado(p, 'finanzas')).metas.length, lleno.datos.metas.length);
});

prueba('abrir y cerrar muy seguido no deja nada pegado', lleno, async ({ p, tocar, atras }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  // Quince toques en el mismo botón, con la hoja a medio entrar o a medio salir.
  await p.getByRole('button', { name: 'Nueva meta' }).evaluate(async (b) => {
    for (let i = 0; i < 15; i++) {
      b.click();
      await new Promise((bien) => setTimeout(bien, (i * 37) % 90));
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await new Promise((bien) => setTimeout(bien, (i * 53) % 70));
    }
  });
  await sinRastro(p);
  await atras(); // de Metas a Resumen
  await atras();
  await p.locator('#t-alimentacion').waitFor();
  // Lo mismo con «Agregar», de Alimentación. «Atrás» sigue sirviendo una vez por pantalla.
  await tocar('Abrir Alimentación');
  await p.getByRole('button', { name: 'Agregar a la cena' }).evaluate(async (b) => {
    for (let i = 0; i < 8; i++) {
      b.click();
      await new Promise((bien) => setTimeout(bien, 20 + ((i * 41) % 120)));
      document.querySelector('.agregar-pie button').click();
      await new Promise((bien) => setTimeout(bien, (i * 29) % 80));
    }
  });
  await p.locator('.pantalla-completa').waitFor({ state: 'detached' });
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

prueba('al anotar una comida, el aguacate se va llenando', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Alimentación');
  const avance = p.locator('.medidor-avance');
  const lleno = () => avance.evaluate((e) => Number.parseFloat(getComputedStyle(e).strokeDasharray));
  await quieta(p);
  const estaba = await lleno();
  await p.locator('.comida', { hasText: 'Cena' }).getByRole('button', { name: 'Copiar del día anterior' }).evaluate((b) => b.click());
  await p.waitForFunction(() => document.querySelector('.medidor-avance').getAnimations().some((a) => a.transitionProperty === 'stroke-dasharray'));
  const vaEn = await lleno();
  await quieta(p);
  const quedo = await lleno();
  cierto(estaba < quedo && vaEn < quedo, `el aguacate pasó de ${estaba} a ${quedo} de un golpe (${vaEn})`);
});

/** Llegan un millón de pesos, como si se anotaran en otra pestaña. */
const llegaUnMillon = (p, veces) =>
  sembrar(p, {
    alimentacion: comida,
    finanzas: { ...lleno.datos, movimientos: [...lleno.datos.movimientos, { id: 'mas', tipo: 'ingreso', monto: veces * 1_000_000, categoria: 'Otros', fecha: HOY, nota: '' }] },
  });

prueba('si el número cambia mientras va contando, sigue desde donde iba y termina en el último', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await anotarLoQueDice(p, '.franja .cifra');
  for (let i = 1; i <= 4; i++) {
    await llegaUnMillon(p, i);
    await p.waitForTimeout(150); // sin esperar a que termine
  }
  await p.waitForTimeout(800);
  const dijo = await loQueDijo(p);
  cierto(dijo.length > 10, `no contó: ${dijo}`);
  igual(dijo, dijo.toSorted((a, b) => a - b), 'se devuelve al contar');
  igual(dijo.at(-1), dijo[0] + 4_000_000);
});

prueba('un aviso sale, se va solo y el nuevo reemplaza al anterior', lleno, async ({ p, tocar }) => {
  await tocar('Ajustes');
  for (let i = 0; i < 2; i++) {
    const baja = p.waitForEvent('download');
    await tocar('Guardar una copia');
    await baja;
    await p.locator('.aviso', { hasText: 'Copia guardada' }).waitFor();
  }
  igual(await p.locator('.aviso').count(), 1);
  // Dura menos de un parpadeo: se mira en cada cuadro.
  await p.waitForFunction(() => document.querySelector('.aviso-saliendo'));
  await p.locator('.aviso').waitFor({ state: 'detached', timeout: 1000 });
});

/** Un paseo por casi todo, tocando lo que abre, cierra, llena o cuenta. `mirar` se llama en cada parada. */
async function pasear({ p, tocar, opcion, atras }, mirar) {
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
  await hoja('Anotar');
  await ir(p, 'Ajustes');
  await mirar('Ajustes');
  await atras(); // a Hoy
  await atras();
  await p.locator('#t-alimentacion').waitFor();
  await mirar('De vuelta en Inicio');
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
      for (const e of document.querySelectorAll('.saliendo, .aviso-saliendo')) window.vio.add(`sale: ${e.className}`);
      for (const a of document.getAnimations()) if (a.effect.getComputedTiming().endTime > 1) window.vio.add(`se mueve: ${a.animationName ?? a.transitionProperty}`);
    }).observe(document, { attributes: true, childList: true, subtree: true });
  });
  await pasear(t, async (donde) => {
    await p.waitForTimeout(60);
    igual(await p.evaluate(() => [...window.vio]), [], donde);
  });
  // Los números no cuentan: pasan de uno al otro.
  await tocar('Abrir Finanzas');
  await anotarLoQueDice(p, '.franja .cifra');
  await llegaUnMillon(p, 1);
  await p.waitForTimeout(100);
  const dijo = await loQueDijo(p);
  igual(dijo, [dijo[0], dijo[0] + 1_000_000], 'contó');
});

await correr({ aLaVez: 3 });
