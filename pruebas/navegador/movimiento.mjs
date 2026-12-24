/* Cómo se mueve la app: lo que entra, lo que sale y lo que se llena. Que se vea, que no estorbe y que se pueda apagar. */
import { ejemplo, ejemploComida } from '../ejemplo.mjs';
import { ALIMENTOS, arrastrar, cierto, correr, guardado, HOY, igual, prueba, sembrar } from './ayuda.mjs';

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
      const suyas = [e, e.querySelector('.contenido')].flatMap((x) => x.getAnimations());
      return [e.dataset.paso, suyas.map((a) => a.animationName), document.scrollingElement.scrollWidth - innerWidth];
    });
    cierto(ancho <= 0, `al tocar «${n}», la página se corre hacia los lados`);
    await quieta(p);
    return [paso, ...anima];
  };
  igual(await p.locator('.pantalla').getAttribute('data-paso'), 'arranca');
  igual(await mover('Abrir Finanzas'), ['entra', 'acercarse']);
  igual(await mover('Volver a Inicio'), ['vuelve', 'alejarse']);
  igual(await mover('Tienda'), ['adelante', 'desde-derecha']);
  igual(await mover('Ajustes'), ['adelante', 'desde-derecha']);
  igual(await mover('Tienda'), ['atras', 'desde-izquierda']);
  igual(await mover('Inicio'), ['atras', 'desde-izquierda']);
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
  igual([await falta('finanzas'), await falta('alimentacion')], [100, 100]);
  for (const [m, nombre] of [['finanzas', 'Finanzas'], ['alimentacion', 'Alimentación']]) {
    const va = await alTocar(`Agregar ${nombre}`, m, 'puesto');
    cierto(va.length > 5 && va.at(-1) === -50, `${nombre} no se fue pintando: ${va}`);
    igual(va, va.toSorted((a, b) => b - a), `${nombre} se devuelve al pintarse`);
  }
  await quieta(p);
  // El aguacate no tiene moneda.
  igual(await p.evaluate(() => window.vio), ['m-cae', 'm-salta']);
  await tocar('Ver qué trae Finanzas');
  const va = await alTocar('Quitar de Inicio', 'finanzas', 'boceto');
  cierto(va.at(-1) === 100, `no volvió a quedar a lápiz: ${va}`);
  igual([await falta('finanzas'), await falta('alimentacion')], [100, -50]);
});

prueba('al volver a Inicio, lo que cambió adentro se ve cambiar', lleno, async ({ p, tocar, teclear, escoger }) => {
  await preparar(p);
  const saldo = numero(await p.locator('.modulo-finanzas .cifra').textContent());
  await tocar('Abrir Finanzas');
  await ir(p, 'Anotar');
  await escoger('Gasto');
  await teclear('250000');
  await tocar('Mercado');
  await tocar('Anotar gasto');
  await quieta(p);
  // Desde que aparece la tarjeta, todo lo que va diciendo la cifra y cómo va el contorno del marranito.
  await p.evaluate(() => {
    window.dijo = [];
    window.contorno = [];
    const cuadro = () => {
      const t = document.querySelector('.modulo-finanzas');
      if (t) {
        window.dijo.push(t.querySelector('.cifra').textContent);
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
  const contorno = await p.evaluate(() => window.contorno);
  cierto(contorno[0] > contorno.at(-1), `el contorno no siguió desde donde estaba: ${contorno[0]} a ${contorno.at(-1)}`);
  igual(contorno, contorno.toSorted((a, b) => b - a), 'el contorno se devuelve');
  // Si nada cambió, no se mueve otra vez.
  await tocar('Tienda');
  await quieta(p);
  await tocar('Inicio');
  igual(await p.evaluate(() => [document.querySelector('.modulo-finanzas .cifra').textContent, document.querySelector('.modulo-finanzas .m-avance').style.getPropertyValue('--desde')]), [
    await p.locator('.modulo-finanzas .cifra').textContent(), String(await p.locator('.modulo-finanzas .m-avance').evaluate((e) => Number.parseFloat(e.getAttribute('stroke-dasharray')))),
  ]);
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
      document.querySelector('#raiz [aria-label="Abrir Alimentación"]').click();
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
  igual((await guardado(p, 'finanzas')).metas.length, lleno.datos.metas.length);
});

prueba('lo que se elimina se ve salir de la lista, y lo que solo se deja de ver no', lleno, async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await ir(p, 'Movimientos');
  await p.evaluate(() => {
    window.salieron = [];
    new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => n.matches?.('.filas > .saliendo') && window.salieron.push([n.textContent, n.inert, n.getAnimations().map((a) => a.animationName).join()])))).observe(document, { childList: true, subtree: true });
  });
  await p.locator('.dia .fila', { hasText: 'Mercado' }).first().tap();
  const [monto, nota] = [await p.getByLabel('Monto en pesos').inputValue(), await p.getByLabel('Nota (opcional)').inputValue()];
  await tocar('Eliminar este movimiento');
  await p.waitForFunction(() => window.salieron.length);
  await sinRastro(p);
  igual(await p.evaluate(() => window.salieron.map(([, ...x]) => x)), [[true, 'recogerse']]);
  const dice = await p.evaluate(() => window.salieron[0][0]);
  cierto(dice.includes(monto) && dice.includes(nota), `salió otro: ${dice}`);
  await p.locator('.filas > .saliendo').waitFor({ state: 'detached' });
  // Cambiar de mes, filtrar o buscar no elimina nada.
  await tocar('Mes anterior');
  await tocar('Ingresos');
  await p.getByLabel('Buscar en tus movimientos').fill('nada que ver');
  await p.getByText('No hay nada con').waitFor();
  igual(await p.evaluate(() => window.salieron.length), 1);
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
