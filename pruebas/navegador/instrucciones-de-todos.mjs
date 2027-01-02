/* Las instrucciones de cada módulo: lo que se escoge queda guardado, y si se saltan no queda nada. Las de Salud y el molde están en instrucciones.mjs. */
import { arrastrar, cierto, correr, dice, enFecha, guardado, igual, prueba, texto } from './ayuda.mjs';

const SABADO = '2026-12-26';
const HOY = enFecha(SABADO);
const con = (...modulos) => ({ ajustes: { version: 1, nombre: '', modulos, instrucciones: [], desde: `${SABADO}T12:00:00.000Z`, ultimaCopia: `${SABADO}T12:00:00.000Z` }, ...HOY });

const titulo = (p) => p.locator('.ins-cuerpo h1');
const vistas = async (p) => (await guardado(p, 'ajustes')).instrucciones;
const pie = (p) => p.locator('.ins-pie > .boton');
/** Toca el botón de abajo, que dice eso, y espera el paso que sigue. */
const seguir = async (p, boton, sigue) => {
  await dice(pie(p), boton);
  await pie(p).tap();
  if (sigue) await dice(titulo(p), sigue);
};
const seAbrio = (p, nombre) => p.getByRole('navigation', { name: nombre }).or(p.locator('.contenido')).first().waitFor();

prueba('Finanzas: los gastos de ejemplo no se guardan, y lo que hay y el tope sí', con('finanzas'), async ({ p, tocar }) => {
  await tocar('Abrir Finanzas');
  await dice(titulo(p), 'El marranito te cuenta');
  await dice(p.locator('.ins-marranito'), /Te quedan \$ ?500\.000 de \$ ?500\.000/);
  for (const g of ['Almuerzo', 'Mercado', 'Luz', 'Zapatos']) await p.locator('.ins-gastos button', { hasText: g }).tap();
  await dice(p.locator('.ins-marranito'), /Te pasaste por \$ ?43\.000/);
  await seguir(p, 'Siguiente', '¿Cuánta plata tienes hoy?');
  await dice(pie(p), 'Ahora no');
  for (const t of ['8', '5', '0', 'Tres ceros']) await p.locator('.ins-pie .teclas').getByRole('button', { name: t, exact: true }).tap();
  await seguir(p, 'Siguiente', '¿Cuánto quieres gastar en cada cosa?');
  const barra = (c) => p.getByRole('slider', { name: `Tope de ${c}` });
  /** Desliza la barra hasta esa parte de su ancho. */
  const llenar = async (c, parte, x = {}) => {
    const r = await barra(c).boundingBox();
    await arrastrar(p, [r.x + 30, r.y + 28], [r.x + r.width * parte, r.y + 28], x);
  };
  // El dedo lo enseña solo, sin poner nada.
  await p.waitForFunction(() => /\d/.test(document.querySelector('.tope-barra b').textContent));
  await dice(pie(p), 'Ahora no');
  await llenar('Mercado', 0.6);
  const mercado = Number(await barra('Mercado').getAttribute('aria-valuenow'));
  cierto(mercado >= 300_000 && mercado <= 500_000 && mercado % 10_000 === 0, `quedó en ${mercado}`);
  igual(await p.locator('.topes .ins-dedo').count(), 0, 'el dedo sigue ahí');
  igual(await p.locator('.hoja').count(), 0, 'deslizar abrió la hoja');
  // Hasta la izquierda queda sin tope.
  await llenar('Transporte', 0.5);
  const r = await barra('Transporte').boundingBox();
  await arrastrar(p, [r.x + r.width * 0.5, r.y + 28], [r.x + 20, r.y + 28]);
  await dice(barra('Transporte').locator('b'), 'Sin tope');
  // De un toque, la cifra exacta.
  await barra('Restaurantes').tap(); // enseguida: no se puede perder
  for (const t of ['4', '5', 'Tres ceros']) await p.locator('.hoja .teclas').getByRole('button', { name: t, exact: true }).tap();
  await tocar('Listo');
  await p.locator('.hoja').waitFor({ state: 'detached' });
  await barra('Restaurantes').press('ArrowRight');
  await dice(barra('Restaurantes').locator('b'), /50\.000/);
  await dice(p.locator('.reparto'), new RegExp(`Tope del mes, en todo \\$ ?${(mercado + 50_000).toLocaleString('es-CO').replace('.', '\\.')}`));
  await seguir(p, 'Siguiente', 'Antes de empezar');
  await dice(p.locator('.ins-importante'), /Nunca te pide claves/);
  await seguir(p, 'Entendido', 'Dónde está cada cosa');
  igual(await guardado(p, 'finanzas'), undefined, 'se guardó antes de terminar');
  await seguir(p, 'Entrar a Finanzas');
  await seAbrio(p, 'Secciones de Finanzas');
  const d = await guardado(p, 'finanzas');
  igual([d.tope, d.presupuestos, d.movimientos.filter((m) => m.que === 'Almuerzo').length], [mercado + 50_000, { Mercado: mercado, Restaurantes: 50_000 }, 0]);
  await dice(p.locator('.contenido'), /850\.000/);
  igual(await vistas(p), ['finanzas']);
});

prueba('Hábitos: se siembra el primero, y lo demás es una prueba', con('habitos'), async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  await p.getByRole('textbox').fill('Leer 20 minutos de noche');
  await dice(p.locator('.h-queda'), /Leer 20 minutos/);
  await seguir(p, 'Siguiente', 'Tócalo cuando lo hagas');
  await p.getByRole('checkbox', { name: /Leer 20 minutos/ }).tap();
  await dice(p.locator('.ins-renglon'), /¡Listo por hoy!/);
  await seguir(p, 'Siguiente', 'Fallar un día no daña nada');
  await dice(p.locator('.ins-racha'), /4 ?días de racha Fue un solo día: la racha te esperó/);
  await p.locator('.ins-dias button').nth(3).tap();
  await dice(p.locator('.ins-racha'), /1 ?día de racha Fueron dos seguidos/);
  await seguir(p, 'Siguiente', 'También sirve para dejar algo');
  await tocar('Caí');
  await dice(p.locator('.ins-renglon'), /Por ahí se riega hoy/);
  await seguir(p, 'Siguiente', 'Dónde está cada cosa');
  await seguir(p, 'Entrar a Hábitos');
  await seAbrio(p, 'Secciones de Hábitos');
  const d = await guardado(p, 'habitos');
  igual([d.habitos.map((h) => [h.nombre, h.rato, h.hechos]), d.huecos?.length ?? 0], [[['Leer 20 minutos', 'noche', {}]], 0]);
});

prueba('Hábitos: si lo que se escribe es para dejar, queda como grieta', con('habitos'), async ({ p, tocar }) => {
  await tocar('Abrir Hábitos');
  await p.getByRole('textbox').fill('dejar de fumar');
  await dice(p.locator('.h-queda'), /Es para dejar: marcas solo si caes/);
  for (let i = 0; i < 4; i++) await seguir(p, 'Siguiente');
  await seguir(p, 'Entrar a Hábitos');
  await seAbrio(p, 'Secciones de Hábitos');
  const d = await guardado(p, 'habitos');
  igual([d.habitos.length, d.huecos.length], [0, 1]);
});

prueba('Mercado: lo escrito y lo tocado quedan en la lista, sin repetirse', con('mercado'), async ({ p, tocar }) => {
  await tocar('Abrir Mercado');
  await p.getByRole('textbox').fill('2 leches y media libra de queso');
  await p.locator('.ins-propuestas button', { hasText: 'Huevos' }).tap();
  // Lo que ya se escribió sale marcado, y no se repite.
  const leche = p.locator('.ins-propuestas button', { hasText: 'Leche' });
  igual([await leche.getAttribute('aria-pressed'), await leche.isDisabled()], ['true', true]);
  await dice(p.locator('.ins-entendidas'), /Leche 2.*Queso/);
  await seguir(p, 'Siguiente', 'Tócalo al echarlo a la bolsa');
  igual(await p.locator('.ins-filas li').count(), 3);
  for (const c of await p.locator('.ins-filas [role=checkbox]').all()) await c.tap();
  await dice(p.locator('.ins-nota'), /¡Ya está todo!/);
  await seguir(p, 'Siguiente', 'Dónde está cada cosa');
  await seguir(p, 'Entrar a Mercado');
  await seAbrio(p, 'Secciones de Mercado');
  const d = await guardado(p, 'mercado');
  igual(d.cosas.filter((c) => c.lista).map((c) => [c.nombre, c.cantidad, c.lista]), [['Leche', 2, 'falta'], ['Queso', 0.5, 'falta'], ['Huevos', 0, 'falta']]);
});

prueba('Casa: lo que hay se pone en la casa, con la última vez que se hizo', { ...con('casa'), de: 'casa' }, async ({ p, tocar }) => {
  await tocar('Abrir Casa');
  await p.locator('.ins-cosas button', { hasText: 'Nevera' }).tap();
  await p.locator('.ins-cosas button', { hasText: 'Gas' }).tap();
  await seguir(p, 'Siguiente', '¿Cuándo fue la última vez?');
  igual(await p.locator('.ins-cuando li').count(), 2);
  await seguir(p, 'Siguiente', 'Cuando lo hagas, pásale el trapo');
  await tocar('Que limpie solo');
  await p.locator('.ins-nota', { hasText: '¡Quedó brillando!' }).waitFor({ timeout: 9000 });
  await seguir(p, 'Siguiente', 'Dónde está cada cosa');
  await seguir(p, 'Entrar a Casa');
  await seAbrio(p, 'Secciones de Casa');
  igual((await guardado(p, 'casa')).tareas.map((t) => t.cosa).sort(), ['gas', 'nevera']);
});

prueba('Almanaque: lo que se escribe queda en su día, y la hoja de la prueba se arranca', con('almanaque'), async ({ p, tocar }) => {
  await tocar('Abrir Almanaque');
  await tocar('Odontólogo el jueves a las 3');
  await dice(p.locator('.al-entendi'), /Queda Odontólogo, el jueves/);
  await seguir(p, 'Siguiente', 'Cada día se arranca una hoja');
  await tocar('Arrancar la hoja');
  await p.locator('.ins-nota', { hasText: 'Ya está la de mañana' }).waitFor();
  await seguir(p, 'Siguiente', 'Un aviso al día, si quieres');
  await dice(p.locator('.ins-importante'), /No es una alarma/);
  igual(await p.getByRole('switch').isChecked(), false);
  await seguir(p, 'Entendido', 'Dónde está cada cosa');
  await seguir(p, 'Entrar a Almanaque');
  await seAbrio(p, 'Secciones de Almanaque');
  const d = await guardado(p, 'almanaque');
  igual(d.notas.map((n) => [n.que, n.fecha, n.hora]), [['Odontólogo', '2026-12-31', '15:00']]);
  cierto(d.pegada !== '2026-12-27', 'la prueba arrancó la hoja de verdad');
});

prueba('Estantería: queda en lo que va, con la cinta donde se dejó', con('estanteria'), async ({ p, tocar }) => {
  await tocar('Abrir Estantería');
  await p.getByRole('textbox').fill('Cien años de soledad');
  await seguir(p, 'Siguiente', 'Baja la cinta hasta donde vas');
  const cinta = p.getByRole('slider');
  await tocar('10 páginas más');
  igual(await cinta.getAttribute('aria-valuenow'), '10');
  await cinta.press('PageDown');
  await dice(p.locator('.e-donde strong'), 'Página 30');
  await seguir(p, 'Siguiente', 'Lo que quieres ver después, a la pila');
  await tocar('Que escoja la pila');
  await dice(p.locator('.ins-escogida'), /^Sale /);
  await seguir(p, 'Siguiente', 'Dónde está cada cosa');
  await seguir(p, 'Entrar a Estantería');
  await seAbrio(p, 'Secciones de Estantería');
  const d = await guardado(p, 'estanteria');
  igual(d.cosas.map((x) => [x.titulo, x.clase, x.en, x.va]), [['Cien años de soledad', 'libro', 'voy', 30]]);
});

prueba('Ánimo: queda el cielo de hoy, lo del paraguas y la cortina', con('animo'), async ({ p, tocar }) => {
  await tocar('Abrir Ánimo');
  const caja = await p.locator('.ins-cielo').boundingBox();
  await p.touchscreen.tap(caja.x + caja.width * 0.3, caja.y + caja.height * 0.2);
  await p.locator('.ins-clima strong').filter({ hasNotText: 'Arriba, bien' }).waitFor();
  await seguir(p, 'Siguiente', 'Un paraguas para los días malos');
  await p.getByRole('textbox').fill('Caminar por la tarde');
  await seguir(p, 'Siguiente', 'Antes de empezar');
  await dice(p.locator('.ins-importante'), /No reemplaza hablar con alguien/);
  await p.getByRole('switch', { name: 'Tapar mi cielo en Inicio' }).tap();
  await seguir(p, 'Entendido', 'Dónde está cada cosa');
  igual(await guardado(p, 'animo'), undefined, 'se guardó antes de terminar');
  await seguir(p, 'Entrar a Ánimo');
  await seAbrio(p, 'Secciones de Ánimo');
  const d = await guardado(p, 'animo');
  igual([d.marcas.length, d.marcas[0].fecha, d.cosas.map((c) => c.texto), d.cortina], [1, SABADO, ['Caminar por la tarde'], true]);
});

prueba('Alimentación: el aviso sale antes de dar los datos del cuerpo, también si se toca Anotar', con('alimentacion'), async ({ p, tocar, atras }) => {
  const importante = async () => {
    await dice(titulo(p), 'Antes de empezar');
    await dice(p.locator('.ins-importante'), /embarazo.*trastorno de la alimentación/);
  };
  await tocar('Abrir Alimentación');
  await p.getByRole('button', { name: /^Lo que como cada día/ }).tap();
  await importante();
  igual(await p.locator('.ins-pasos').count(), 0, 'es una sola hoja');
  await atras();
  await p.getByRole('button', { name: 'Abrir Alimentación' }).waitFor();
  igual(await vistas(p), []);
  await tocar('Anotar');
  await importante();
  await seguir(p, 'Entendido');
  await p.locator('#root .bienvenida').waitFor();
  igual(await vistas(p), ['alimentacion']);
  await atras();
  await tocar('Abrir Alimentación');
  await p.getByRole('button', { name: /^Lo que como cada día/ }).tap();
  await p.locator('#root .bienvenida').waitFor();
});

prueba('Alimentación: por las recetas no sale, y haberlas usado no quita el aviso', { ...con('alimentacion'), comida: { version: 2, cocina: { menu: {}, recetas: [], casa: { arroz: SABADO }, personas: 4 } } }, async ({ p, tocar }) => {
  await tocar('Abrir Alimentación');
  await p.getByRole('button', { name: /^Recetas y el menú/ }).tap();
  await p.locator('.co-cocina, [class*=co-]').first().waitFor();
  igual(await titulo(p).count(), 0);
  await p.reload();
  await tocar('Abrir Alimentación');
  await p.getByRole('button', { name: /^Lo que como cada día/ }).tap();
  await dice(titulo(p), 'Antes de empezar');
});

// Si se saltan, no queda nada guardado. En los que tienen algo importante, eso sí se lee.
for (const [id, nombre, importante] of [['finanzas', 'Finanzas', 'Antes de empezar'], ['habitos', 'Hábitos'], ['mercado', 'Mercado'], ['casa', 'Casa'], ['almanaque', 'Almanaque', 'Un aviso al día, si quieres'], ['estanteria', 'Estantería'], ['animo', 'Ánimo', 'Antes de empezar']]) {
  prueba(`${nombre}: «Saltar» ${importante ? 'pasa por lo importante' : 'entra de una vez'}, y no guarda nada`, { ...con(id), de: id }, async ({ p, tocar, atras }) => {
    await tocar(`Abrir ${nombre}`);
    await titulo(p).waitFor();
    igual(await guardado(p, id), undefined, 'ya había algo');
    await tocar('Saltar');
    if (importante) {
      await dice(titulo(p), importante);
      await seguir(p, 'Entendido, entrar');
    }
    await seAbrio(p, `Secciones de ${nombre}`);
    await p.locator('.ins-cuerpo').waitFor({ state: 'detached' });
    // Almanaque guarda cuál hoja está pegada apenas se abre.
    const d = await guardado(p, id);
    igual(id === 'almanaque' ? d?.notas ?? [] : d, id === 'almanaque' ? [] : undefined, 'quedó algo guardado');
    igual(await vistas(p), [id]);
    await atras();
    await tocar(`Abrir ${nombre}`);
    await p.locator('.contenido').first().waitFor();
    igual(await titulo(p).count(), 0, 'salieron otra vez');
  });
}

prueba('desde Ajustes se vuelven a ver las de cada módulo, y no cambian nada', { ...con('habitos', 'estanteria', 'mercado'), ajustes: { ...con('habitos', 'estanteria', 'mercado').ajustes, instrucciones: ['habitos', 'estanteria', 'mercado'] } }, async ({ p, tocar, atras, sinHoja }) => {
  for (const [nombre, primero] of [['Hábitos', 'Siembra un hábito'], ['Estantería', '¿Qué estás leyendo o viendo?'], ['Mercado', '¿Qué falta hoy en la casa?']]) {
    await tocar('Ajustes');
    await tocar(`Cómo funciona ${nombre}`);
    await tocar('Ver las instrucciones');
    await sinHoja();
    await dice(titulo(p), primero);
    await tocar('Saltar');
    await p.locator('.ins-cuerpo').waitFor({ state: 'detached' });
    await atras();
  }
  for (const id of ['habitos', 'estanteria', 'mercado']) igual(await guardado(p, id), undefined, id);
});

await correr({ aLaVez: 6 });
