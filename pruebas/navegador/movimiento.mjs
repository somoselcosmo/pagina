/* Cómo se mueve la app: lo que entra, lo que sale y lo que se llena. Que se vea, que no estorbe y que se pueda apagar. */
import { mesDe, sumarMeses } from '../../src/base/fechas.ts';
import { ejemplo, ejemploAlmanaque, ejemploAnimo, ejemploCasa, ejemploComida, ejemploEstanteria, ejemploHabitos, ejemploHuecos, habitoDelAgua, ejemploMercado, ejemploSalud, nota } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, celda, cierto, correr, guardado, HOY, igual, prueba, sembrar, texto } from './ayuda.mjs';

const comida = ejemploComida(HOY, ALIMENTOS);
const lleno = { datos: ejemplo(HOY), comida, habitos: habitoDelAgua(HOY) };
const conMercado = { mercado: ejemploMercado(HOY) };
const conHabitos = { habitos: ejemploHabitos(HOY, { huecos: ejemploHuecos(HOY) }) };
const conAnimo = { animo: ejemploAnimo(HOY) };
const conCasa = { casa: ejemploCasa(HOY) };
const conAlmanaque = { almanaque: ejemploAlmanaque(HOY) };
const conEstanteria = { estanteria: ejemploEstanteria(HOY) };
const conSalud = { salud: ejemploSalud(HOY) };
const ir = (p, n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
const numero = (t) => Number(t.replace(/\./g, '').replace(/[−$\s]/g, (c) => (c === '−' ? '-' : '')));

/** Siempre a las tres de la tarde: de noche, en la matera no llega el colibrí sino las luciérnagas. */
const deDia = { antesDeAbrir: (p) => p.addInitScript(() => { Date.prototype.getHours = () => 15; }) };

/** Espera a que todo termine de moverse. El navegador acaba de pasar de una pantalla a otra un cuadro después. */
const quieta = (p) => p.waitForFunction(() => !window.seMueven().length && !document.documentElement.dataset.pasa);
/** Anota todo lo que un número va diciendo, desde ahora. */
const anotarLoQueDice = (p, donde) =>
  p.evaluate((donde) => {
    const l = document.querySelector(donde);
    window.dijo = [l.textContent];
    new MutationObserver(() => window.dijo.push(document.querySelector(donde)?.textContent)).observe(l, { characterData: true, childList: true, subtree: true });
  }, donde);
const loQueDijo = async (p) => (await p.evaluate(() => window.dijo)).map(numero);
/**
 * Para usar dentro de la página. Las que ya terminaron pueden seguir en la lista: esas no se mueven. El cielo de Ánimo
 * y la lluvia que se ve al abrir el paraguas no cuentan, ni la ropa colgada de La casa, ni los dibujos de El almanaque,
 * ni el corazón de Salud: se mueven un rato y se quedan quietos solos (abajo hay una prueba de cada uno).
 */
const preparar = (p) => p.evaluate(() => {
  const suya = (a) => a.effect.target?.closest('.a-cielo, .a-abrigo') || (a.effect.target?.closest('.o-casa, .al-contenido, .late') && a.effect.getComputedTiming().endTime === Infinity);
  window.seMueven = () => document.getAnimations().filter((a) => a.playState === 'running' && !suya(a));
});
/** Nada abierto, nada a medio salir y todo se puede volver a tocar. */
const sinRastro = (p) =>
  p.waitForFunction(() => !document.getElementById('hojas').children.length && !document.getElementById('raiz').inert && !document.documentElement.classList.contains('con-hoja'));

/** Toca y dice cómo se movió la pantalla. Mientras se mueve, nada se sale hacia los lados. */
const comoSeMueve = ({ p, tocar }) => async (n) => {
  await tocar(n);
  const [paso, anima, ancho] = await p.evaluate(() => {
    const e = document.querySelector('.pantalla');
    const suyas = [e, e.querySelector('.contenido')].flatMap((x) => x.getAnimations());
    return [e.dataset.paso, suyas.map((a) => a.animationName), document.scrollingElement.scrollWidth - innerWidth];
  });
  cierto(ancho <= 0, `al tocar «${n}», la página se corre hacia los lados`);
  await quieta(p);
  return [paso, ...anima];
};

prueba('cada sección entra por el lado de su botón', lleno, async (t) => {
  await preparar(t.p);
  const mover = comoSeMueve(t);
  igual(await t.p.locator('.pantalla').getAttribute('data-paso'), 'arranca');
  igual(await mover('Tienda'), ['adelante', 'desde-derecha']);
  igual(await mover('Ajustes'), ['adelante', 'desde-derecha']);
  igual(await mover('Tienda'), ['atras', 'desde-izquierda']);
  igual(await mover('Inicio'), ['atras', 'desde-izquierda']);
});

const ADENTRO = { finanzas: '.contenido .marranito', alimentacion: '.medidor svg', mercado: '.sitio-bolsa .bolsa', habitos: '.h-frente .matera', animo: '.a-vuela .cometa', casa: '.v-escena .o-casa', almanaque: '.al-taco', estanteria: '.e-encima .librito' };
/** Dónde está algo en la pantalla, y de qué tamaño: izquierda, arriba, ancho y alto. */
const donde = (p, que) => p.locator(que).first().evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); });
const cerca = (a, b, que, holgura = 1) => cierto(a?.every((x, i) => Math.abs(x - b[i]) <= holgura), `${que}: ${a} y no ${b}`);

/** Toca un botón, o va atrás, y mira cómo pasa de una pantalla a la otra y qué hace el dibujo del módulo. */
const pasar = (p, boton) =>
  p.evaluate(async (boton) => {
    const raiz = document.documentElement;
    let y;
    if (boton) {
      const b = document.querySelector(boton);
      const r = b.getBoundingClientRect();
      y = Math.round(r.top + r.height / 2);
      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
      b.click();
    } else history.back();
    const son = () => document.getAnimations().filter((a) => a.effect.pseudoElement?.startsWith('::view-transition'));
    const limite = performance.now() + 2000;
    while (!son().length && performance.now() < limite) await new Promise((bien) => requestAnimationFrame(bien));
    const de = (parte) => son().filter((a) => a.effect.pseudoElement === `::view-transition-${parte}`);
    const [viaje] = de('group(dibujo)');
    /** Dónde va el dibujo en ese momento del viaje. */
    const en = (parte) => {
      viaje.currentTime = parte * viaje.effect.getComputedTiming().duration;
      const { transform, width, height } = getComputedStyle(raiz, '::view-transition-group(dibujo)');
      const [ancho, alto] = [Number.parseFloat(width), Number.parseFloat(height)];
      // La caja donde cabe, aunque vaya ladeado: gira por la mitad.
      const m = new DOMMatrix().translate(ancho / 2, alto / 2).multiply(new DOMMatrix(transform)).translate(-ancho / 2, -alto / 2);
      const puntas = [[0, 0], [ancho, 0], [0, alto], [ancho, alto]].map(([x, y]) => m.transformPoint({ x, y }));
      const [[x, x2], [y, y2]] = ['x', 'y'].map((k) => [Math.min(...puntas.map((q) => q[k])), Math.max(...puntas.map((q) => q[k]))]);
      return [x, y, x2 - x, y2 - y].map(Math.round);
    };
    let sale, llega;
    if (viaje) {
      viaje.pause();
      [llega, sale] = [en(0.9999), en(0)];
      viaje.play();
    }
    const nombres = (parte) => de(parte).map((a) => a.animationName);
    return {
      toque: [getComputedStyle(raiz).getPropertyValue('--toque'), `${y}px`],
      nueva: nombres('new(root)'), vieja: nombres('old(root)'), sale, llega,
      paso: document.querySelector('.pantalla').dataset.paso, ancho: document.scrollingElement.scrollWidth - innerWidth,
    };
  }, boton);
const sinNombres = (p) => p.evaluate(() => [...document.querySelectorAll('[style]')].filter((e) => e.style.viewTransitionName).length);

for (const [id, nombre, conQue, boton, holgura] of [
  ['finanzas', 'Finanzas', lleno, { name: 'Mes anterior' }],
  ['alimentacion', 'Alimentación', lleno, { name: 'Agregar un vaso de agua de 250 ml' }],
  ['mercado', 'Mercado', conMercado, { name: 'Compartir la lista' }],
  ['habitos', 'Hábitos', conHabitos, { name: /^Mañana/ }],
  // El viento mece la cometa hasta nueve grados, y con eso su caja cambia hasta 17 puntos: el sitio se mide a ojo.
  ['animo', 'Ánimo', conAnimo, { name: 'Hoy', exact: true }, 18],
  ['casa', 'La casa', conCasa, { name: 'Casa', exact: true }],
  ['almanaque', 'El almanaque', conAlmanaque, { name: 'Hoja', exact: true }],
  ['estanteria', 'La estantería', conEstanteria, { name: 'Estantería', exact: true }],
]) {
  prueba(`${nombre} crece desde donde se tocó, con su dibujo, y al volver se encoge hacia su celda`, conQue, async ({ p }) => {
    await preparar(p);
    const afuera = `.celda.modulo-${id} :is(.marranito, .aguacate svg, .bolsa, .matera, .cometa, .casita, .almanaquito, .librito)`;
    const enSuCelda = await donde(p, afuera);
    const entra = await pasar(p, `[aria-label="Abrir ${nombre}"]`);
    igual([entra.nueva, entra.vieja, entra.paso, entra.ancho], [['encima-aparece', 'encima-crece'], [], 'cambia', 0]);
    igual(...entra.toque, 'de dónde sale');
    await quieta(p);
    const enModulo = await donde(p, ADENTRO[id]);
    cerca(entra.sale, enSuCelda, 'el dibujo no sale de su celda', holgura);
    cerca(entra.llega, enModulo, 'el dibujo no llega a su sitio', holgura);
    igual(await sinNombres(p), 0);
    // Ya abierto, se puede tocar de una vez.
    await p.getByRole('button', boton).tap();
    await quieta(p);
    const alSalir = await donde(p, ADENTRO[id]);
    const sale = await pasar(p);
    igual([sale.nueva, sale.vieja, sale.paso, sale.ancho], [[], ['encima-se-va', 'encima-se-encoge'], 'cambia', 0]);
    cerca(sale.sale, alSalir, 'el dibujo no sale de donde estaba', holgura);
    cerca(sale.llega, enSuCelda, 'el dibujo no vuelve a su celda', holgura);
    await quieta(p);
    igual(await sinNombres(p), 0);
  });
}

prueba('Salud también crece desde donde se tocó; sus dibujos son otros adentro, así que ninguno viaja', conSalud, async ({ p }) => {
  await preparar(p);
  const entra = await pasar(p, '[aria-label="Abrir Salud"]');
  igual([entra.nueva, entra.vieja, entra.paso, entra.ancho, entra.sale], [['encima-aparece', 'encima-crece'], [], 'cambia', 0, undefined]);
  igual(...entra.toque, 'de dónde sale');
  await quieta(p);
  await ir(p, 'Moverme');
  await quieta(p);
  await ir(p, 'Cómo voy');
  await quieta(p);
  const sale = await pasar(p);
  igual([sale.nueva, sale.vieja, sale.paso, sale.ancho, sale.llega], [[], ['encima-se-va', 'encima-se-encoge'], 'cambia', 0, undefined]);
  await quieta(p);
  igual(await sinNombres(p), 0);
});

prueba('con la cortina cerrada, la cometa no sale volando: se vería cómo está el cielo', { animo: ejemploAnimo(HOY, { cortina: true }) }, async ({ p }) => {
  await preparar(p);
  await quieta(p);
  const entra = await pasar(p, '[aria-label="Abrir Ánimo"]');
  igual([entra.nueva, entra.sale], [['encima-aparece', 'encima-crece'], undefined]);
  await quieta(p);
  igual((await pasar(p)).sale, undefined);
});

prueba('desde la Tienda el dibujo también viaja, y con una hoja encima no', lleno, async ({ p, tocar, atras }) => {
  await preparar(p);
  await tocar('Tienda');
  await quieta(p);
  const pintado = await donde(p, '.en-tienda.modulo-alimentacion .pintado .aguacate svg');
  cerca((await pasar(p, '.en-tienda.modulo-alimentacion [aria-label="Abrir Alimentación"]')).sale, pintado, 'el dibujo no sale de la Tienda');
  await quieta(p);
  await atras();
  await tocar('Tienda');
  await tocar('Ver qué trae Alimentación');
  await quieta(p);
  const conHoja = await pasar(p, '.hoja-pie .boton');
  igual([conHoja.nueva, conHoja.sale], [['encima-aparece', 'encima-crece'], undefined]);
  await quieta(p);
  await atras();
  await tocar('Tienda');
  await tocar('Ver qué trae Finanzas');
  await quieta(p);
  // Debajo de la hoja, que se va bajando, Finanzas entra como las demás pantallas.
  await p.locator('.hoja-pie .boton').tap();
  igual(await p.evaluate(() => [document.querySelector('.pantalla').dataset.paso, document.querySelector('.hoja-fondo').className]), ['entra', 'hoja-fondo saliendo']);
  await sinRastro(p);
});

prueba('mientras se abre un módulo, un toque doble no toca nada, y quien ya sabe a dónde va no espera', lleno, async ({ p, tocar, atras }) => {
  const mes = p.locator('.mes-nombre strong');
  await tocar('Abrir Finanzas');
  const era = await texto(mes);
  const [x, y, ancho, alto] = await donde(p, '[aria-label="Mes anterior"]');
  await atras();
  // Se abre, se queda a medio camino, y ahí mismo llega el segundo toque.
  const sigue = await p.evaluate(async () => {
    document.querySelector('[aria-label="Abrir Finanzas"]').click();
    const pasan = () => document.getAnimations().filter((a) => a.effect.pseudoElement?.startsWith('::view-transition'));
    while (!pasan().length) await new Promise((bien) => requestAnimationFrame(bien));
    for (const a of pasan()) a.pause();
    document.documentElement.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await new Promise((bien) => setTimeout(bien, 220));
    return pasan().length > 0;
  });
  cierto(sigue, 'un toque doble la cortó');
  await p.touchscreen.tap(x + ancho / 2, y + alto / 2);
  await p.waitForFunction((era) => document.querySelector('.mes-nombre strong').innerText.trim() !== era, era);
  igual(await sinNombres(p), 0);
});

prueba('si el celular no sabe pasar así, los módulos entran y salen como las demás pantallas', lleno, async (t) => {
  await t.p.evaluate(() => { delete Document.prototype.startViewTransition; });
  await preparar(t.p);
  const mover = comoSeMueve(t);
  igual(await mover('Abrir Finanzas'), ['entra', 'acercarse']);
  igual(await mover('Volver a Inicio'), ['vuelve', 'alejarse']);
  await t.tocar('Abrir Alimentación');
  await t.p.locator('#root .resumen').waitFor();
});

prueba('si el celular ya mostró cómo se vuelve, la app no lo muestra otra vez', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Finanzas');
  await quieta(p);
  // Así avisa el navegador cuando la pantalla de antes se fue viendo mientras se deslizaba el dedo.
  const vio = await p.evaluate(async () => {
    dispatchEvent(new PopStateEvent('popstate', { hasUAVisualTransition: true }));
    await new Promise((bien) => requestAnimationFrame(() => requestAnimationFrame(bien)));
    // El contorno de un dibujo «se pinta» desde donde iba: si nada cambió, no se nota.
    return [!!document.getElementById('dato-finanzas'), document.querySelector('.pantalla').dataset.paso, window.seMueven().map((a) => a.animationName).filter((n) => n !== 'contornear')];
  });
  igual(vio, [true, 'cambia', []]);
});

prueba('al agregar un módulo su dibujo se pinta y al marranito le cae una moneda; al quitarlo queda otra vez a lápiz', {}, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Tienda');
  await quieta(p);
  await p.evaluate(() => {
    window.vio = [];
    addEventListener('animationstart', (e) => /^m-(cae|sale|salta)$/.test(e.animationName) && window.vio.push(e.animationName));
  });
  /** Lo que está sin pintar, de arriba hacia abajo: todo es 100, y con menos de cero ya no falta nada. */
  const falta = (m) => p.locator(`.en-tienda.modulo-${m} .pintado`).evaluate((e) => Number.parseFloat(getComputedStyle(e).clipPath.slice('inset('.length)));
  /** Toca y mira cómo va cambiando, cuadro por cuadro. */
  const alTocar = async (n, m, estado) => {
    await tocar(n);
    await p.locator(`.en-tienda.modulo-${m} .personaje.${estado}`).waitFor();
    const va = [];
    for (let i = 0; i < 40 && va.at(-1) !== (estado === 'puesto' ? -50 : 100); i++) {
      va.push(await falta(m));
      await p.waitForTimeout(25);
    }
    return va;
  };
  const TODOS = [['finanzas', 'Finanzas'], ['alimentacion', 'Alimentación'], ['mercado', 'Mercado'], ['habitos', 'Hábitos'], ['animo', 'Ánimo'], ['casa', 'La casa'], ['almanaque', 'El almanaque'], ['estanteria', 'La estantería'], ['salud', 'Salud']];
  for (const [m, nombre] of TODOS) igual(await falta(m), 100, nombre);
  for (const [m, nombre] of TODOS) {
    const va = await alTocar(`Agregar ${nombre}`, m, 'puesto');
    cierto(va.length > 5 && va.at(-1) === -50, `${nombre} no se fue pintando: ${va}`);
    igual(va, va.toSorted((a, b) => b - a), `${nombre} se devuelve al pintarse`);
  }
  await quieta(p);
  // Los demás no tienen moneda.
  igual(await p.evaluate(() => window.vio), ['m-cae', 'm-salta']);
  await tocar('Ver qué trae Finanzas');
  const va = await alTocar('Quitar de Inicio', 'finanzas', 'boceto');
  cierto(va.at(-1) === 100, `no volvió a quedar a lápiz: ${va}`);
  igual([await falta('finanzas'), await falta('alimentacion')], [100, -50]);
});

prueba('al volver a Inicio, lo que cambió adentro se ve cambiar', lleno, async ({ p, tocar, teclear, escoger }) => {
  await preparar(p);
  const saldo = numero(await p.locator('#dato-finanzas').textContent());
  await tocar('Abrir Finanzas');
  await ir(p, 'Anotar');
  await escoger('Gasto');
  await teclear('250000');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await quieta(p);
  const adentro = await p.locator('.mes .m-avance').evaluate((e) => Number.parseFloat(getComputedStyle(e).strokeDasharray));
  // Desde que aparece la celda, todo lo que va diciendo la cifra y cómo va el contorno del marranito.
  await p.evaluate(() => {
    window.dijo = [];
    window.contorno = [];
    const cuadro = () => {
      const t = document.querySelector('.celda.modulo-finanzas');
      if (t) {
        window.dijo.push(t.querySelector('small').textContent);
        window.contorno.push(Number.parseFloat(getComputedStyle(t.querySelector('.m-avance')).strokeDasharray));
      }
      if (window.dijo.length < 90) requestAnimationFrame(cuadro);
    };
    cuadro();
  });
  await tocar('Volver a Inicio');
  await p.waitForFunction(() => window.dijo.length >= 90);
  const dijo = await loQueDijo(p);
  igual([dijo[0], dijo.at(-1)], [saldo, saldo - 250_000]);
  cierto(new Set(dijo).size > 5, `no contó: ${dijo}`);
  igual(dijo, dijo.toSorted((a, b) => b - a), 'se devuelve al contar');
  // El marranito viene de adentro, donde ya se vio cambiar: llega como estaba allá.
  const contorno = await p.evaluate(() => window.contorno);
  igual([new Set(contorno).size, contorno[0]], [1, adentro], 'el contorno');
  // Si nada cambió, no se mueve otra vez.
  await tocar('Tienda');
  await quieta(p);
  await tocar('Inicio');
  igual(await p.evaluate(() => [document.querySelector('#dato-finanzas').textContent, document.querySelector('.celda.modulo-finanzas .m-avance').style.getPropertyValue('--desde')]), [
    await p.locator('#dato-finanzas').textContent(), String(await p.locator('.celda.modulo-finanzas .m-avance').evaluate((e) => Number.parseFloat(e.getAttribute('stroke-dasharray')))),
  ]);
});

for (const [id, nombre, seña] of [['finanzas', 'Finanzas', '.franja'], ['alimentacion', 'Alimentación', '#root']]) {
  prueba(`entrar y salir de ${nombre} muy seguido no deja nada pegado`, lleno, async ({ p, tocar }) => {
    const estilos = () => p.evaluate(() => [document.adoptedStyleSheets.length, [...document.styleSheets].filter((h) => h.disabled).length]);
    const antes = await estilos();
    await p.evaluate(async ([nombre, seña]) => {
      const un = (n) => new Promise((bien) => setTimeout(bien, n));
      const hasta = async (cumple) => {
        while (!cumple()) await un(5);
      };
      // Doce veces, saliendo cuando todavía va creciendo y volviendo a entrar cuando todavía se encoge.
      for (let i = 0; i < 12; i++) {
        document.querySelector(`#raiz [aria-label="Abrir ${nombre}"]`).click();
        await hasta(() => document.querySelector(seña));
        await un((i * 47) % 260);
        history.back();
        await hasta(() => !document.querySelector(seña));
        await un((i * 31) % 160);
      }
    }, [nombre, seña]);
    await celda(p, id).waitFor();
    await sinRastro(p);
    igual(await p.locator(seña).count(), 0);
    igual(await estilos(), antes);
    await tocar(`Abrir ${nombre}`);
    await p.locator(seña).waitFor();
    await p.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running'));
    igual(await sinNombres(p), 0);
  });
}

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
  await celda(p, 'alimentacion').waitFor();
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
  await celda(p, 'alimentacion').waitFor();
});

prueba('un toque doble abre la hoja y no la cierra de una vez', lleno, async ({ p, tocar, sinHoja }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  // El segundo toque cae donde la hoja todavía no ha llegado.
  const afuera = async () => {
    await p.waitForFunction(() => document.querySelector('.hoja'));
    return p.evaluate(async () => {
      document.querySelector('.hoja-fondo').dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await new Promise((bien) => requestAnimationFrame(() => setTimeout(bien)));
      return document.querySelectorAll('.hoja-fondo:not(.saliendo)').length;
    });
  };
  await p.getByRole('button', { name: 'Nueva meta' }).tap();
  igual(await afuera(), 1);
  // Ya arriba, un toque por fuera sí la cierra.
  await p.waitForTimeout(400);
  igual(await afuera(), 0);
  await sinHoja();
});

prueba('dos hojas que se cierran seguidas salen las dos, y la de abajo sigue sirviendo', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Finanzas');
  await ir(p, 'Anotar');
  await tocar('Más categorías');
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

prueba('las secciones de Finanzas y los meses entran por su lado', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await p.waitForFunction(() => !document.querySelector('.pantalla').getAnimations().length);
  const mover = async (toque, donde) => {
    await toque();
    const [anima, ancho] = await p.evaluate((donde) => [
      document.querySelector(donde).getAnimations().map((a) => a.animationName),
      document.scrollingElement.scrollWidth - innerWidth,
    ], donde);
    cierto(ancho <= 0, 'la página se corre hacia los lados');
    await p.waitForFunction((donde) => !document.querySelector(donde).getAnimations().length, donde);
    return anima;
  };
  const seccion = (n) => mover(() => ir(p, n), 'main.contenido');
  igual(await seccion('Movimientos'), ['desde-derecha']);
  igual(await seccion('Metas'), ['desde-derecha']);
  igual(await seccion('Presupuesto'), ['desde-izquierda']);
  igual(await mover(() => tocar('Opciones de Finanzas'), 'main.contenido'), ['desde-derecha']);
  igual(await mover(() => tocar('Volver al resumen'), 'main.contenido'), ['desde-izquierda']);
  igual(await mover(() => tocar('Mes anterior'), '.mes-nombre span'), ['desde-izquierda']);
  igual(await mover(() => tocar('Mes siguiente'), '.mes-nombre span'), ['desde-derecha']);
  await ir(p, 'Movimientos');
  igual(await mover(() => tocar('Mes anterior'), '.lista-dias'), ['desde-izquierda']);
});

prueba('una hoja se cierra bajándola con el dedo, y con algo a medio escribir no', lleno, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Finanzas');
  await ir(p, 'Metas');
  await tocar('Nueva meta');
  await quieta(p);
  const cabeza = await p.locator('.hoja-cabeza').boundingBox();
  const [x, y] = [cabeza.x + 60, cabeza.y + 20];
  const dondeVa = () => p.locator('.hoja').evaluate((h) => Math.round(new DOMMatrix(getComputedStyle(h).transform).m42));
  // Sigue al dedo. Si bajó poquito y despacio, se devuelve.
  const poco = await arrastrar(p, [x, y], [x, y + 70], { ms: 500, alFinal: dondeVa });
  cierto(Math.abs(poco - 70) < 6, `con el dedo 70 más abajo, la hoja bajó ${poco}`);
  await p.waitForFunction(() => !document.querySelector('.hoja').getAnimations().length);
  igual([await p.locator('.hoja').count(), await dondeVa()], [1, 0]);
  // Con algo escrito baja menos que el dedo y siempre se devuelve.
  await p.getByLabel('Nombre').fill('Viaje al mar');
  const pesa = await arrastrar(p, [x, y], [x, y + 300], { alFinal: dondeVa });
  cierto(pesa > 40 && pesa < 100, `a medio escribir, la hoja bajó ${pesa}`);
  await p.waitForFunction(() => !document.querySelector('.hoja').getAnimations().length);
  igual([await p.locator('.hoja').count(), await dondeVa(), await p.getByLabel('Nombre').inputValue()], [1, 0, 'Viaje al mar']);
  await p.getByLabel('Nombre').fill('');
  await arrastrar(p, [x, y], [x, y + 220]);
  await sinRastro(p);
  // Aunque se haya bajado con impulso, el toque que sigue también cuenta.
  await tocar('Nueva meta');
  await p.locator('.hoja').waitFor();
  igual((await guardado(p, 'finanzas')).metas.length, lleno.datos.metas.length);
});

// El mes pasado, para que alcancen los días: dos gastos el 12 y uno solo el 10.
const elMesPasado = sumarMeses(mesDe(HOY), -1);
const gasto = (id, monto, dia) => ({ id, tipo: 'gasto', monto, categoria: 'Mercado', fecha: `${elMesPasado}-${dia}`, nota: `Compra ${id}` });
const tresGastos = { datos: { ...ejemplo(HOY), movimientos: [gasto('a', 50000, '12'), gasto('b', 20000, '12'), gasto('c', 30000, '10')] } };

prueba('lo que se elimina se ve salir de la lista, con su día si era lo único, y lo que solo se deja de ver no', tresGastos, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Movimientos');
  await tocar('Mes anterior');
  await p.evaluate(() => {
    window.salieron = [];
    new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => n.classList?.contains('saliendo') && !n.classList.contains('hoja-fondo') && window.salieron.push([n.parentElement.className, n.querySelector('.fila-monto').textContent, n.inert, n.offsetHeight, n.getAnimations().map((a) => a.animationName).join()])))).observe(document, { childList: true, subtree: true });
  });
  const eliminar = async (nota, de) => {
    const alto = await p.locator('.dia').filter({ hasText: nota }).locator(de).first().evaluate((e) => e.offsetHeight);
    await p.locator('.dia .fila', { hasText: nota }).tap();
    await tocar('Eliminar este movimiento');
    await p.waitForFunction(() => window.salieron.length);
    await sinRastro(p);
    await p.locator('.lista-dias .saliendo').waitFor({ state: 'detached' });
    const [[donde, monto, quieto, altura, como], ...mas] = await p.evaluate(() => window.salieron.splice(0));
    cierto(Math.abs(altura - alto) <= 1, `empieza a salir de otro alto: ${altura} y no ${alto}`);
    igual(mas, [], 'salió algo más');
    return [donde, monto.replace(/\s/g, ''), quieto, como];
  };
  igual(await eliminar('Compra a', 'li'), ['filas', '−$50.000', true, 'recogerse']);
  igual(await eliminar('Compra c', 'xpath=.'), ['lista-dias', '−$30.000', true, 'recogerse']);
  igual(await p.locator('.dia').count(), 1);
  // Cambiar de mes, filtrar o buscar no elimina nada.
  await tocar('Ingresos');
  await tocar('Quitar los filtros');
  await p.getByLabel('Buscar en tus movimientos').fill('nada que ver');
  await p.getByText('No hay nada con').waitFor();
  await tocar('Borrar la búsqueda');
  await tocar('Mes siguiente');
  await p.getByText('No hay movimientos en').waitFor();
  igual(await p.evaluate(() => window.salieron.length), 0);
});

prueba('al marranito le entra una moneda con un ingreso, y le sale con un gasto', lleno, async ({ p, tocar, teclear, escoger }) => {
  await preparar(p);
  await tocar('Abrir Finanzas');
  await quieta(p);
  await p.evaluate(() => {
    window.vio = [];
    addEventListener('animationstart', (e) => /^m-(cae|sale|salta)$/.test(e.animationName) && window.vio.push(e.animationName));
  });
  const anotar = async (tipo, categoria) => {
    await ir(p, 'Anotar');
    await escoger(tipo);
    await teclear('20000');
    await tocar(categoria);
    await tocar(`Anotar ${tipo.toLowerCase()}`);
    await p.waitForFunction(() => window.vio.includes('m-salta'));
    await quieta(p);
    return p.evaluate(() => window.vio.splice(0));
  };
  igual(await anotar('Ingreso', 'Salario'), ['m-cae', 'm-salta']);
  igual(await anotar('Gasto', 'Mercado'), ['m-sale', 'm-salta']);
  // Un toque también le hace gracia.
  await p.locator('.marranito').tap();
  await p.waitForFunction(() => window.vio.includes('m-salta'));
  igual(await p.evaluate(() => window.vio), ['m-salta']);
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

prueba('en Mercado, lo que se marca vuela hasta la bolsa, y si ya no se ve, hasta la chiquita', conMercado, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Mercado');
  await quieta(p);
  /** Marca algo y dice de dónde salió lo que vuela y a dónde llega, comparado con su chulo y con la bolsa. */
  const marcar = async (nombre, bolsa) => {
    const [sale, chulo, llega, sitio] = await p.evaluate(async ([nombre, bolsa]) => {
      const caja = (e) => e.getBoundingClientRect();
      const fila = [...document.querySelectorAll('.pasillo .renglon')].find((r) => r.querySelector('.fila-titulo').textContent === nombre);
      fila.querySelector('.marcar').click();
      let v;
      while (!(v = document.querySelector('.volando'))) await new Promise((bien) => requestAnimationFrame(bien));
      const [vuelo] = v.getAnimations();
      vuelo.pause();
      const en = (parte) => {
        vuelo.currentTime = parte * vuelo.effect.getComputedTiming().duration;
        const r = caja(v);
        return [r.left + r.width / 2, r.top + r.height / 2].map(Math.round);
      };
      const [sale, llega] = [en(0), en(0.999)];
      const [c, b] = [caja(fila.querySelector('.chulo')), caja(document.querySelector(bolsa))];
      vuelo.play();
      return [sale, [c.left + c.width / 2, c.top + c.height / 2].map(Math.round), llega, [b.left, b.right, b.top, b.bottom].map(Math.round)];
    }, [nombre, bolsa]);
    cerca(sale, chulo, `«${nombre}» no sale de su renglón`);
    cierto(llega[0] > sitio[0] && llega[0] < sitio[1] && llega[1] > sitio[2] - 6 && llega[1] < sitio[3], `«${nombre}» llega a ${llega} y la bolsa está en ${sitio}`);
    await p.locator('.volando').waitFor({ state: 'detached' });
  };
  await marcar('Tomate', '.sitio-bolsa .bolsa');
  // Un momento después se recoge, y se ve salir.
  await p.waitForFunction(() => [...document.querySelectorAll('.pasillo .renglon[aria-hidden=true]')].some((e) => e.textContent.includes('Tomate')));
  await quieta(p);
  await p.locator('.contenido').evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await p.locator('.bolsita.a-la-vista').waitFor();
  await marcar('Papel higiénico', '#bolsita .bolsa');
  await quieta(p);
  igual(await p.evaluate(() => document.querySelectorAll('.volando, .pasillo [aria-hidden=true][inert]').length), 0);
});

prueba('en Mercado, al terminar la bolsa llena se va y queda una vacía', { mercado: ejemploMercado(HOY, { lista: 'todo' }) }, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Mercado');
  await quieta(p);
  await tocar('Terminar');
  await tocar('Guardar la compra');
  await p.waitForFunction(() => document.querySelectorAll('.una-bolsa').length === 2);
  await p.waitForFunction(() => document.querySelectorAll('.una-bolsa').length === 1);
  await quieta(p);
  igual(await p.locator('.sitio-bolsa .bolsa').getAttribute('data-cara'), 'dormido');
  await sinRastro(p);
});

prueba('en Hábitos, la flor se abre en su redondel y vuela hasta su tallo, y si estaba todo llega el colibrí', { habitos: ejemploHabitos(HOY, { como: 'todo' }), ...deDia }, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Hábitos');
  await quieta(p);
  // El colibrí ya estaba: no llega otra vez cada vez que se entra.
  igual(await p.locator('.f-colibri').count(), 1);
  igual(await p.locator('.f-llega').count(), 0);
  await p.getByRole('button', { name: /^Noche/ }).tap();
  await p.getByRole('checkbox', { name: /^Leer/ }).tap();
  await p.locator('.f-colibri').waitFor({ state: 'detached' });
  await quieta(p);
  const [sale, llega, redondel, flor] = await p.evaluate(async () => {
    const centro = (e) => {
      const r = e.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2].map(Math.round);
    };
    const boton = [...document.querySelectorAll('.h-marca')].find((e) => e.textContent.includes('Leer'));
    const [redondel, flor] = [centro(boton.querySelector('.h-redondel')), centro(document.querySelector('[data-flor="ha-4"]'))];
    boton.click();
    while (!document.querySelector('.h-volando')?.getAnimations().length) await new Promise((bien) => requestAnimationFrame(bien));
    const suyo = document.querySelector('.h-volando');
    const [vuelo] = suyo.getAnimations();
    vuelo.pause();
    vuelo.currentTime = 0;
    const sale = centro(suyo);
    vuelo.currentTime = vuelo.effect.getComputedTiming().duration - 0.1;
    const llega = centro(suyo);
    vuelo.play();
    return [sale, llega, redondel, flor];
  });
  cerca(sale, redondel, 'la flor no sale de su redondel');
  cerca(llega, flor, 'la flor no llega a su tallo');
  await p.locator('.f-llega .f-colibri').waitFor();
  await p.locator('.h-volando').waitFor({ state: 'detached' });
  await quieta(p);
  igual(await p.locator('.matera').getAttribute('data-cara'), 'feliz');
});

prueba('en Ánimo, al guardar se teje la hilera de hoy, y el cielo se queda quieto si nadie lo toca', { animo: ejemploAnimo(HOY, { deHoy: [] }), antesDeAbrir: (p) => p.clock.install() }, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir Ánimo');
  await p.locator('.a-cielo').tap();
  await p.locator('.a-mas[data-abierto]').waitFor();
  await quieta(p);
  /** Por dónde va la lanzadera, cómo se teje la primera hilera y cuántas hay. */
  const telar = () => p.evaluate(() => {
    const e = document.querySelector('.a-telar');
    const [i] = e.querySelectorAll('.a-orilla i');
    return [e.dataset.teje, i.getAnimations().map((a) => a.animationName).join(), Math.round(e.querySelector('.a-lanzadera').getBoundingClientRect().left)];
  });
  const [, , antes] = await telar();
  await p.getByRole('button', { name: 'Guardar', exact: true }).tap();
  await p.locator('.a-telar[data-teje]').waitFor();
  await p.clock.runFor(500);
  const [como, hilera, va] = await telar();
  igual([como, hilera], ['hilera', 'a-hilera']);
  cierto(va > antes + 60, `la lanzadera pasó de ${antes} a ${va}`);
  await p.clock.runFor(900);
  await p.waitForFunction(() => !document.querySelector('.a-telar').dataset.teje && !document.querySelector('.a-mas').dataset.abierto);
  // Lo de abajo se cierra a su paso, no al del reloj de mentira. Mientras tanto el cielo crece, y eso lo despierta.
  await quieta(p);
  // Despierto se mueve; a los veinte segundos ya no gasta batería, y con un toque vuelve.
  const enElCielo = () => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.target?.closest('.a-cielo')).length);
  cierto((await enElCielo()) > 0, 'el cielo no se mueve');
  await p.clock.runFor(21_000);
  igual([await p.locator('.a-cielo[data-dormido]').count(), await enElCielo()], [1, 0]);
  const quedo = await p.locator('.a-vuela').getAttribute('style');
  await p.clock.runFor(1000);
  igual(await p.locator('.a-vuela').getAttribute('style'), quedo);
  await p.locator('.a-cielo').tap();
  igual(await p.locator('.a-cielo[data-dormido]').count(), 0);
  cierto((await enElCielo()) > 0, 'el cielo no despertó');
  // La lluvia de afuera del paraguas también se acaba.
  await tocar('Paraguas');
  const llueve = await p.evaluate(() => document.getAnimations().filter((a) => a.effect.target?.closest('.a-abrigo')).map((a) => a.effect.getComputedTiming().endTime));
  cierto(llueve.length > 1 && llueve.every((ms) => ms < 25_000), `en el paraguas algo dura ${llueve} ms`);
});

prueba('en La casa, lo que se mueve siempre se queda quieto si nadie toca, y con un toque vuelve', { ...conCasa, antesDeAbrir: (p) => p.clock.install() }, async ({ p, tocar }) => {
  await tocar('Abrir La casa');
  const enLaCasa = () => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.target?.closest('.o-casa') && a.effect.getComputedTiming().endTime === Infinity).length);
  cierto((await enLaCasa()) > 4, 'nada se mueve en la casa');
  await p.clock.runFor(21_000);
  igual([await p.locator('.o-casa[data-dormida]').count(), await enLaCasa()], [1, 0]);
  await p.getByRole('heading', { name: 'Lo que sigue' }).tap();
  igual(await p.locator('.o-casa[data-dormida]').count(), 0);
  cierto((await enLaCasa()) > 4, 'la casa no despertó');
  // En la lista de abajo los dibujos no se mueven, y en el cuadro del trapo, solo cuando queda limpio.
  igual(await p.evaluate(() => document.getAnimations().filter((a) => a.effect.target?.closest('.filas')).length), 0);
  await p.getByRole('button', { name: /^Mascota\./ }).tap();
  const enElCuadro = () => p.evaluate(() => document.getAnimations().filter((a) => a.effect.target?.closest('.t-dibujo') && a.animationName).map((a) => a.animationName));
  await p.locator('.t-cuadro').waitFor();
  igual(await enElCuadro(), []);
  await tocar('Ya lo hice');
  await p.clock.runFor(2000);
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  igual(await enElCuadro(), ['o-respira']);
});

prueba('en El almanaque, el dibujo del mes y la semana colgada se quedan quietos si nadie toca, y con un toque vuelven', { ...conAlmanaque, antesDeAbrir: (p) => p.clock.install() }, async ({ p, tocar }) => {
  await tocar('Abrir El almanaque');
  const seMueven = (donde) => p.evaluate((donde) => document.getAnimations().filter((a) => a.playState === 'running' && a.effect.target?.closest(donde) && a.effect.getComputedTiming().endTime === Infinity).length, donde);
  for (const [donde, toque] of [['.al-paisaje', '.al-mes'], ['.al-tendedero', '.al-panel h3']]) {
    if (donde === '.al-tendedero') await ir(p, 'Semana');
    await p.locator(donde).first().waitFor();
    cierto((await seMueven(donde)) > 1, `nada se mueve en ${donde}`);
    await p.clock.runFor(21_000);
    igual([await p.locator('.al-contenido[data-dormida]').count(), await seMueven('.al-contenido')], [1, 0], donde);
    await p.locator(toque).first().tap();
    igual(await p.locator('.al-contenido[data-dormida]').count(), 0);
    if (donde === '.al-tendedero') cierto((await seMueven(donde)) > 1, 'la semana no despertó');
  }
});

prueba('en Salud, el corazón descansa si nadie toca, y con un toque vuelve; en Inicio está quieto', { ...conSalud, antesDeAbrir: (p) => p.clock.install() }, async ({ p, tocar }) => {
  const laten = () => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.animationName === 'sa-late').map((a) => a.effect.getComputedTiming().iterations));
  await celda(p, 'salud').waitFor();
  igual(await laten(), []);
  await tocar('Abrir Salud');
  for (const donde of ['.sa-carrera', '.sa-ahora']) {
    if (donde === '.sa-ahora') await ir(p, 'Moverme');
    await p.locator(donde).waitFor();
    await p.waitForFunction(() => document.querySelector('.contenido .yo .late, .contenido .yo.sa-cuerpo .late'));
    cierto((await laten()).includes(Infinity), `el corazón no late en ${donde}`);
    await p.clock.runFor(21_000);
    igual([await p.locator('.contenido[data-dormida]').count(), await laten()], [1, []], donde);
    await p.locator('.contenido h3').first().tap();
    igual(await p.locator('.contenido[data-dormida]').count(), 0);
    cierto((await laten()).includes(Infinity), `el corazón no despertó en ${donde}`);
  }
});

prueba('al arrancar la hoja, sale volando y no queda por ahí; mientras tanto ya se puede tocar la que sigue', { almanaque: { version: 1, notas: [nota('a', 'Comprar bombillos', HOY)], pegada: HOY, sellos: {} } }, async ({ p, tocar }) => {
  await preparar(p);
  await tocar('Abrir El almanaque');
  await quieta(p);
  await p.evaluate(() => {
    window.volaron = [];
    new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => window.volaron.push([n.className, n.inert, n.getAnimations()[0]?.effect.getComputedTiming().duration])))).observe(document.querySelector('.al-aire'), { childList: true });
  });
  await tocar('Arrancar la hoja');
  await p.waitForFunction(() => window.volaron.length);
  await p.locator('.al-taco > [data-cual=esta]').getByRole('checkbox', { name: 'Comprar bombillos' }).tap({ force: true });
  igual(await p.evaluate(() => [window.volaron, document.scrollingElement.scrollWidth - innerWidth]), [[['al-hoja', true, 1500]], 0]);
  await p.waitForFunction(() => !document.querySelector('.al-aire > *'));
  igual((await guardado(p, 'almanaque')).notas[0].hechas.length, 1);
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
async function pasear({ p, tocar, opcion, escoger, atras }, mirar) {
  const hoja = async (n) => {
    await tocar(n);
    await mirar(`la hoja de «${n}»`);
    await p.keyboard.press('Escape');
    await mirar(`al cerrar «${n}»`);
  };
  await mirar('Inicio');
  await hoja('Anotar');
  await tocar('Cambiar el orden');
  await mirar('Al ordenar');
  await tocar('Finanzas, puesto 1 de 3');
  await tocar('Hábitos, puesto 3 de 3');
  await mirar('Al cambiar dos de puesto');
  await tocar('Listo');
  await tocar('Tienda');
  await mirar('Tienda');
  await hoja('Ver qué trae Alimentación');
  await tocar('Inicio');
  await tocar('Abrir Finanzas');
  await mirar('Resumen');
  await tocar('Esconder las cifras');
  await mirar('Resumen, con las cifras escondidas');
  await tocar('Esconder las cifras');
  await tocar('Mes anterior');
  await mirar('Otro mes');
  await escoger('Seis meses');
  await mirar('Seis meses');
  await p.getByText('Ver los seis meses en una tabla').tap();
  await mirar('La tabla de los seis meses');
  await ir(p, 'Movimientos');
  await mirar('Movimientos');
  await tocar('Gastos');
  await mirar('Solo los gastos');
  await ir(p, 'Presupuesto');
  await mirar('Presupuesto');
  await p.locator('.limites button').first().tap();
  await mirar('Una categoría');
  await p.keyboard.press('Escape');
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
  await celda(p, 'alimentacion').waitFor();
  await mirar('De vuelta en Inicio');
}

/** Una vuelta por Mercado: se compra algo, se agrega, se termina y se vuelve. */
async function pasearMercado({ p, tocar }, mirar) {
  await mirar('Inicio');
  await tocar('Abrir Mercado');
  await mirar('Lista');
  await p.getByRole('checkbox', { name: 'Tomate' }).tap();
  await mirar('Al echar algo a la bolsa');
  await p.getByText('En la bolsa: 1').waitFor();
  await mirar('Al recogerlo');
  await tocar('Agregar');
  await mirar('Agregar');
  await p.getByRole('textbox', { name: 'Qué falta' }).fill('2 panelas');
  await tocar('Agregar a la lista');
  await p.getByRole('heading', { name: 'Ya quedó en la lista' }).waitFor();
  await mirar('Al agregar');
  await p.keyboard.press('Escape');
  await mirar('La lista, con lo nuevo');
  await tocar('Terminar');
  await mirar('Terminar');
  await tocar('Guardar la compra');
  await p.locator('.aviso', { hasText: 'Compra guardada' }).waitFor();
  await mirar('Al terminar');
  await ir(p, 'Compras');
  await mirar('Compras');
  await tocar('Volver a la lista');
  await tocar('Volver a Inicio');
  await mirar('De vuelta en Inicio');
}

/** Una vuelta por Hábitos: se marca, se siembra, se mira cómo va cada uno y el jardín. */
async function pasearHabitos({ p, tocar, escoger, sinHoja }, mirar) {
  await mirar('Inicio');
  await p.getByRole('button', { name: /^Tomar agua/ }).tap();
  await mirar('Al sumar un vaso en Inicio');
  await p.getByRole('checkbox', { name: 'Leer 20 minutos' }).tap();
  await mirar('Al marcar en Inicio');
  await tocar('Abrir Hábitos');
  await mirar('Hoy');
  await p.getByRole('button', { name: /^Mañana/ }).tap();
  await mirar('Al abrir los de la mañana');
  const cama = p.getByRole('checkbox', { name: /^Tender la cama/ });
  await cama.tap();
  await mirar('Al devolver uno');
  await cama.tap();
  await mirar('Al marcarlo');
  await tocar('Nuevo');
  await mirar('Nuevo');
  await p.getByRole('textbox', { name: 'Qué quieres hacer' }).fill('meditar de lunes a viernes');
  await mirar('Nuevo, con algo escrito');
  await p.getByRole('group', { name: 'Su flor' }).getByRole('button').nth(1).tap();
  await mirar('Otra flor');
  await tocar('Sembrar');
  await sinHoja();
  await mirar('Al sembrar');
  await p.getByRole('button', { name: /^Noche/ }).tap();
  await tocar('Ver Leer 20 minutos');
  await mirar('Cómo va uno');
  await tocar('Mes anterior');
  await mirar('Otro mes');
  await p.locator('.h-dia').first().tap();
  await mirar('Al corregir un día');
  await tocar('Pausar');
  await mirar('En pausa');
  await p.keyboard.press('Escape');
  await sinHoja();
  await p.locator('.hu-cai').first().tap();
  await mirar('Al caer');
  await p.locator('.hu-renglon .h-marca').first().tap();
  await mirar('Cómo va lo que dejo');
  await p.locator('.hu-dia').first().tap();
  await mirar('Al corregir un día de lo que dejo');
  await tocar('Cambiar');
  await mirar('Cambiar lo que dejo');
  await tocar('Otra cosa');
  await mirar('Otra cosa');
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');
  await sinHoja();
  await p.locator('.hu-renglon .h-marca').last().tap();
  await tocar('Ya lo dejé');
  await sinHoja();
  await mirar('Al dejarlo');
  await tocar('Nuevo');
  await escoger('Para dejar');
  await mirar('Nuevo, para dejar');
  await tocar('Fumar');
  await mirar('Nuevo, para dejar, con algo escrito');
  await tocar('Empezar a dejarlo');
  await sinHoja();
  await mirar('Al empezar a dejarlo');
  await tocar('Jardín');
  await mirar('Jardín');
  await p.locator('.h-repisa button').first().tap();
  await mirar('Una matera');
  await p.keyboard.press('Escape');
  await tocar('Volver a hoy');
  await tocar('Volver a Inicio');
  await mirar('De vuelta en Inicio');
}

/** Una vuelta por Ánimo: se mueve la cometa, se guarda, se respira y se mira lo tejido. */
async function pasearAnimo({ p, tocar, escoger, sinHoja }, mirar) {
  await mirar('Inicio');
  await tocar('Abrir Ánimo');
  await mirar('Hoy');
  const tapar = p.getByRole('switch', { name: 'Tapar mi cielo en Inicio' });
  await tapar.tap();
  await mirar('Al cerrar la cortina');
  await tocar('Volver a Inicio');
  await mirar('Inicio, con la cortina cerrada');
  await tocar('Abrir Ánimo');
  await tapar.tap();
  await mirar('Al abrirla');
  const c = await p.locator('.a-cielo').boundingBox();
  await arrastrar(p, [c.x + 200, c.y + 300], [c.x + 30, c.y + 100]);
  await p.locator('.a-mas[data-abierto]').waitFor();
  await mirar('Al mover la cometa');
  await tocar('Familia');
  await mirar('Al decir qué lo trajo');
  await tocar('Guardar');
  await p.waitForFunction(() => !document.querySelector('.a-mas').dataset.abierto);
  await mirar('Al guardar');
  await tocar('Ver los siete climas');
  await mirar('Los siete climas');
  await tocar('Volver a hoy');
  await tocar('Diario');
  await mirar('El diario');
  await p.locator('.ad-semana button').first().tap();
  await mirar('Otra hoja del diario');
  await p.getByLabel('Lo que quieras contar').fill('Un día bueno. Y otro.');
  await p.getByText('Guardado', { exact: true }).waitFor();
  await mirar('Al escribir en el diario');
  await tocar('Guardar frase');
  await mirar('Escoger una frase');
  await p.locator('.ad-frases button').first().tap();
  await mirar('Al escoger una frase');
  await p.keyboard.press('Escape');
  await sinHoja();
  await tocar('Buscar y ver todas las hojas');
  await mirar('Todas las hojas');
  await tocar('El mes anterior');
  await mirar('Otro mes');
  await tocar('Volver a la hoja');
  await tocar('Volver a hoy');
  await tocar('Paraguas');
  await mirar('El paraguas');
  await tocar('Ver otra');
  await mirar('Otra del paraguas');
  await tocar('Respirar');
  await sinHoja();
  await mirar('Respirar');
  await tocar('Volver a hoy');
  await tocar('Ruana');
  await mirar('La ruana');
  await escoger('Semanas');
  await mirar('Las semanas');
  await tocar('La semana pasada');
  await mirar('Al abrir una semana');
  await p.locator('li[data-abierta] .a-dias button').first().tap();
  await mirar('Un día');
  await p.locator('.a-fila').first().tap();
  await mirar('Corregir');
  await tocar('Neblina');
  await mirar('Otro clima');
  await p.keyboard.press('Escape');
  await p.keyboard.press('Escape');
  await sinHoja();
  await tocar('Volver a hoy');
  await tocar('Volver a Inicio');
  await mirar('De vuelta en Inicio');
}

/** Una vuelta por La casa: se le pasa el trapo a algo, se agrega otra cosa, se corrige y se mira la nevera. */
async function pasearCasa({ p, tocar, sinHoja }, mirar) {
  const cerrarUna = async () => {
    await p.getByRole('dialog').last().getByRole('button', { name: 'Cerrar' }).tap();
  };
  await mirar('Inicio');
  await tocar('Abrir La casa');
  await mirar('La casa');
  await p.getByRole('button', { name: /^Tanque\./ }).tap();
  await mirar('Lo que toca');
  await tocar('Fue otro día');
  await mirar('Otro día');
  await tocar('Fue hoy');
  await tocar('Ya lo hice');
  await p.locator('.t-cuadro[data-limpia]').waitFor();
  await mirar('Al quedar limpio');
  await tocar('Otra persona');
  await mirar('Quién lo hizo');
  await p.getByRole('button', { name: /^Ramiro/ }).tap();
  await mirar('Con otra persona');
  await tocar(/^¿Costó algo\?/);
  await mirar('Cuánto costó');
  await tocar('Listo');
  await p.getByRole('dialog').last().getByRole('button', { name: 'Guardar' }).tap();
  await sinHoja();
  await mirar('Al guardar');
  await tocar('Agregar');
  await mirar('Agregar');
  await p.getByRole('button', { name: /^Sofá\./ }).tap();
  await mirar('Al escoger algo');
  await tocar('Hace más');
  await mirar('Al decir qué día');
  await p.locator('.v-propuesta').tap();
  await mirar('Al cambiar qué se hace');
  await p.locator('.pie-fijo .boton').tap();
  await p.getByRole('heading', { name: '¿Qué hay en tu casa?' }).waitFor();
  await mirar('Al agregarla');
  await tocar('Listo');
  await mirar('De vuelta en la casa');
  await p.getByRole('button', { name: /^Canales\./ }).tap();
  await tocar('Cambiar qué se hace y cada cuánto');
  await mirar('Cambiar');
  await p.locator('.v-fila-vez').first().tap();
  await mirar('Corregir una vez');
  await cerrarUna();
  await cerrarUna();
  await cerrarUna();
  await sinHoja();
  await ir(p, 'Nevera');
  await mirar('La nevera');
  await p.getByRole('button', { name: /^Don Álvaro/ }).tap();
  await mirar('Un teléfono');
  await tocar('Cambiar el nombre o el teléfono');
  await mirar('Corregir el teléfono');
  await tocar('Quitar de la nevera');
  await sinHoja();
  await mirar('Al quitarlo');
  await ir(p, 'Agregar');
  await mirar('Qué se va a pegar');
  await tocar('Una garantía');
  await p.getByRole('dialog', { name: 'Una garantía' }).waitFor();
  await mirar('Una garantía');
  await tocar('Otra fecha');
  await mirar('Hasta otra fecha');
  await cerrarUna();
  await sinHoja();
  await tocar('Volver');
  await mirar('Otra vez la casa');
  await tocar('Volver');
  await mirar('De vuelta en Inicio');
}

async function pasearAlmanaque({ p, tocar, sinHoja }, mirar) {
  const cerrarUna = async () => {
    await p.getByRole('dialog').last().getByRole('button', { name: 'Cerrar' }).tap();
    await sinHoja();
  };
  const esta = p.locator('.al-taco > [data-cual=esta]');
  await mirar('Inicio');
  await tocar('Abrir El almanaque');
  await mirar('La hoja de hoy');
  await esta.getByRole('checkbox').first().tap();
  await mirar('Al tachar');
  const c = await p.locator('.al-taco').boundingBox();
  await arrastrar(p, [c.x + c.width * 0.8, c.y + 120], [c.x + c.width * 0.2, c.y + 130]);
  await mirar('Al hojear');
  await tocar('Hoy');
  await mirar('De vuelta en hoy');
  await arrastrar(p, [c.x + c.width * 0.7, c.y + 40], [c.x + c.width * 0.7, c.y + 100], { ms: 400 });
  await mirar('Al soltarla sin arrancarla');
  await tocar('Arrancar la hoja');
  await p.waitForFunction(() => !document.querySelector('.al-aire > *'));
  await mirar('Al arrancarla');
  await p.locator('.al-mes').tap();
  await mirar('El mes');
  await tocar('Mes siguiente');
  await mirar('Otro mes');
  await ir(p, 'Semana');
  await mirar('La semana');
  await p.locator('.al-pasar').first().tap();
  cierto(await p.locator('.al-tendedero[data-esperan]').count(), 'las hojas no esperan');
  await tocar('Dejarla ahí');
  await mirar('Al dejarla ahí');
  await ir(p, 'Anotar');
  await mirar('Anotar');
  await p.getByLabel('Qué vas a anotar').fill('Yoga los martes y jueves a las 6 de la mañana');
  await mirar('Al entenderlo');
  await p.getByRole('dialog').getByRole('button', { name: 'Cada mes' }).tap();
  await mirar('Al escoger');
  await p.getByRole('dialog').getByRole('button', { name: 'Guardar' }).tap();
  await sinHoja();
  await mirar('Al guardar');
  await tocar('Quién pone su sello, y el aviso');
  await mirar('Los sellos');
  await cerrarUna();
  await tocar('Volver');
  await mirar('De vuelta en Inicio');
}

async function pasearEstanteria({ p, tocar, sinHoja }, mirar) {
  const cerrarUna = () => p.getByRole('dialog').last().getByRole('button', { name: 'Cerrar' }).tap();
  await mirar('Inicio');
  await tocar('Abrir La estantería');
  await mirar('La estantería');
  await tocar(/^Libro: Cien años de soledad/);
  await mirar('La cinta');
  await tocar('10 páginas más');
  await mirar('Al moverla');
  await tocar('Guardar');
  await sinHoja();
  await mirar('Al guardar');
  await tocar(/^Libro: Cien años de soledad/);
  await tocar('Lo terminé');
  await mirar('Qué tal estuvo');
  await tocar(/^Me encantó/);
  await tocar('Ponerlo en su repisa');
  await sinHoja();
  await mirar('Al caer en su repisa');
  await tocar('Películas');
  await mirar('Solo las películas');
  await tocar('Todo');
  await tocar('Buscar');
  await p.getByRole('textbox', { name: 'Buscar en la estantería' }).fill('camila');
  await mirar('Al buscar');
  await tocar('Dejar de buscar');
  await ir(p, 'La pila');
  await mirar('La pila');
  await tocar('Un rato');
  await mirar('Lo que cabe en un rato');
  await tocar('Escoge por mí');
  await p.getByRole('dialog').waitFor();
  await mirar('Lo que salió');
  await tocar(/^Otr[oa]$/);
  await mirar('Al salir otra cosa');
  await tocar(/^Dale, est[ea]$/);
  await sinHoja();
  await mirar('Al empezarla');
  await ir(p, 'Agregar');
  await mirar('Agregar');
  await tocar('Otra tapa');
  await tocar('Serie');
  await mirar('Al decir qué es');
  await cerrarUna();
  await sinHoja();
  await tocar('Volver');
  await mirar('De vuelta en Inicio');
}

const VUELTAS = [['', lleno, pasear], ['en Mercado, ', conMercado, pasearMercado], ['en Hábitos, ', conHabitos, pasearHabitos], ['en Ánimo, ', conAnimo, pasearAnimo], ['en La casa, ', conCasa, pasearCasa], ['en El almanaque, ', { almanaque: ejemploAlmanaque(HOY) }, pasearAlmanaque], ['en La estantería, ', conEstanteria, pasearEstanteria]];

for (const [cual, conQue, vuelta] of VUELTAS) prueba(`${cual}nada se queda moviéndose`, conQue, async (t) => {
  await preparar(t.p);
  await vuelta(t, async (donde) => {
    const siguen = await t.p.evaluate(async () => {
      const limite = performance.now() + 3000; // lo nuevo de una lista queda pintado más de dos segundos
      while (window.seMueven().length && performance.now() < limite) await new Promise((bien) => setTimeout(bien, 30));
      return window.seMueven().map((a) => a.animationName ?? a.transitionProperty);
    });
    igual(siguen, [], donde);
  });
});

for (const [cual, conQue, vuelta] of VUELTAS) prueba(`${cual}con «reducir movimiento» todo queda de una vez`, { ...conQue, quieto: true }, async (t) => {
  const { p, tocar } = t;
  await preparar(p);
  // Anota lo que se queda un momento mientras sale, y lo que dura más de un cuadro.
  await p.evaluate(() => {
    window.vio = new Set();
    new MutationObserver(() => {
      for (const e of document.querySelectorAll('.saliendo, .aviso-saliendo, .volando, .h-volando, .al-aire > *')) window.vio.add(`sale: ${e.className}`);
      for (const a of document.getAnimations()) if (a.effect.getComputedTiming().endTime > 1) window.vio.add(`se mueve: ${a.animationName ?? a.transitionProperty}`);
    }).observe(document, { attributes: true, childList: true, subtree: true });
  });
  await vuelta(t, async (donde) => {
    await p.waitForTimeout(60);
    igual(await p.evaluate(() => [...window.vio]), [], donde);
  });
  if (cual) return;
  // Los números no cuentan: pasan de uno al otro.
  await tocar('Abrir Finanzas');
  await anotarLoQueDice(p, '.franja .cifra');
  await llegaUnMillon(p, 1);
  await p.waitForTimeout(100);
  const dijo = await loQueDijo(p);
  igual(dijo, [dijo[0], dijo[0] + 1_000_000], 'contó');
});

await correr({ aLaVez: 3 });
