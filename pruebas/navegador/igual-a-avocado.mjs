/*
 * Alimentación tiene que ser la misma app que Avocado. Aquí se abren las dos, se les ponen los mismos datos,
 * se les dan los mismos toques y se les toman fotos: tienen que salir iguales, pixel por pixel, con los mismos
 * movimientos y con la misma copia de seguridad al final. Necesita una copia de fitness- al lado:
 *   node pruebas/navegador/igual-a-avocado.mjs
 * (o AVOCADO=/ruta/a/fitness-). A esa carpeta no le cambia nada: la arma en una copia temporal.
 * Si Avocado cambió después de copiarla, primero hay que volver a copiarla con `npm run avocado`.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { comoAvocado, ejemploComida } from '../ejemplo.mjs';
import { servir } from '../servidor.mjs';
import { ALIMENTOS, cierto, correr, HOY, igual, prueba } from './ayuda.mjs';

const carpeta = process.env.AVOCADO ?? '../somoselcosmo/fitness-';
if (!existsSync(carpeta)) {
  console.log(`No está ${carpeta}: esta prueba se salta.`);
  process.exit(0);
}
const temporal = mkdtempSync(join(tmpdir(), 'avocado-'));
process.on('exit', () => rmSync(temporal, { recursive: true, force: true }));
cpSync(carpeta, temporal, { recursive: true, filter: (ruta) => !['.git', 'node_modules', 'dist'].includes(basename(ruta)) });
symlinkSync(resolve('node_modules'), join(temporal, 'node_modules'));
execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--base', './', '--logLevel', 'error'], { cwd: temporal, stdio: 'inherit' });
const avocado = await servir(join(temporal, 'dist'));

const COPIA = comoAvocado(ejemploComida(HOY, ALIMENTOS), `${HOY}T12:00:00.000Z`);
// Datos con mañas: letras raras, una porción que ya no existe y alimentos que no están en ninguna lista.
COPIA.registros.push(
  { id: 'x-1', fecha: HOY, comida: 'cena', alimentoId: 'ya-no-esta', nombre: '<b>Letras raras</b> & "comillas"', porcion: 'g', cantidad: 137.5, gramos: 137.5, kcal: 211.37, proteinas: 9.63, carbohidratos: 20.49, grasas: 10.01 },
  { id: 'x-2', fecha: HOY, comida: 'cena', alimentoId: 'pr-9', nombre: 'Uno que borré', porcion: 'tajada', cantidad: 0.333, gramos: 33.3, kcal: 0.5, proteinas: 0, carbohidratos: 0.1, grasas: 0.05 },
);

/**
 * Cuántos pixeles cambian de una foto a la otra. El navegador a veces redondea distinto una sombra o el borde de una curva: se
 * perdona hasta 3 de 255 en cada color, y hasta 10 si son menos de cinco pixeles. Nadie alcanza a verlo.
 */
const pixeles = (hoja, fotos) =>
  hoja.evaluate(async (fotos) => {
    const [a, b] = await Promise.all(fotos.map(async (f) => {
      const imagen = await createImageBitmap(await (await fetch(`data:image/png;base64,${f}`)).blob());
      const lienzo = new OffscreenCanvas(imagen.width, imagen.height).getContext('2d');
      lienzo.drawImage(imagen, 0, 0);
      return lienzo.getImageData(0, 0, imagen.width, imagen.height).data;
    }));
    if (a.length !== b.length) return 'todos los';
    let [cuantos, mayor] = [0, 0];
    for (let i = 0; i < a.length; i += 4) {
      const cambia = Math.max(...[0, 1, 2].map((color) => Math.abs(a[i + color] - b[i + color])));
      if (cambia > 3) cuantos++;
      mayor = Math.max(mayor, cambia);
    }
    return cuantos < 5 && mayor <= 10 ? 0 : cuantos;
  }, fotos.map((f) => f.toString('base64')));

/** En qué se diferencian dos datos, parte por parte. */
function cambios(a, b, donde = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return [];
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return [`${donde}: ${JSON.stringify(a)} allá, y ${JSON.stringify(b)} aquí`];
  // Que las partes vengan en otro orden no cambia nada.
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => cambios(a[k], b[k], `${donde}.${k}`));
}

/** Abre las dos, cada una en su página, y devuelve cómo tocarlas y mirarlas a la vez. */
async function abrirLasDos({ p, contexto, tocar }, { alto, letra }) {
  const q = await contexto.newPage();
  q.setDefaultTimeout(5000);
  const errores = [];
  q.on('pageerror', (e) => errores.push(String(e)));
  await q.goto(avocado.url);
  await tocar('Abrir Alimentación');
  const hoja = await contexto.newPage();
  const distintas = [];
  let fotos = 0;
  const lasDos = (hacer) => Promise.all([hacer(q), hacer(p)]);
  await lasDos(async (x) => {
    await x.locator('#root .bienvenida').waitFor();
    if (letra) await x.evaluate((l) => { document.documentElement.style.fontSize = `${l}px`; }, letra);
    // Cada animación que empieza, y lo que se llena o crece suave. Que un botón se hunda depende de cuánto dura el toque.
    await x.evaluate(() => {
      window.movido = new Set();
      document.addEventListener('animationstart', (e) => window.movido.add(e.animationName));
      document.addEventListener('transitionrun', (e) => /^(stroke-dasharray|width|height)$/.test(e.propertyName) && window.movido.add(e.propertyName));
    });
  });
  /** Que termine de moverse. Lo que se mueve sin parar queda quieto en su comienzo, y la rayita de escribir no se ve. */
  const quieta = async (x) => {
    await x.waitForTimeout(90);
    await x.evaluate(async () => {
      for (const a of document.getAnimations()) {
        if (a.effect.getComputedTiming().endTime !== Infinity) continue;
        a.pause();
        a.currentTime = 0;
      }
      await Promise.allSettled(document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.finished));
      if (document.activeElement) document.activeElement.style.caretColor = 'transparent';
    });
  };
  return {
    lasDos,
    tocar: (n, cual = 'first') => lasDos((x) => x.getByRole('button', { name: n, exact: typeof n === 'string' })[cual]().tap()),
    opcion: (n) => lasDos((x) => x.getByRole('radio', { name: n, exact: typeof n === 'string' }).tap()),
    escribir: (campo, que) => lasDos((x) => x.getByRole(/^Buscar/.test(campo) ? 'searchbox' : 'textbox', { name: campo }).first().fill(que)),
    ir: (n) => lasDos((x) => x.locator('nav').getByRole('button', { name: n, exact: true }).tap()),
    correr: (hasta) => lasDos((x) => x.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), hasta)),
    async cerrar() {
      await lasDos((x) => x.getByRole('button', { name: 'Cerrar', exact: true }).last().tap());
      await lasDos((x) => x.locator('.hoja').waitFor({ state: 'detached' }));
    },
    /** Se abre el teclado de Android mientras se hace algo: Chrome encoge la página y trae a la vista el campo donde se escribe. */
    async conTeclado(hacer) {
      const { width } = p.viewportSize();
      await lasDos(async (x) => {
        await quieta(x);
        await x.setViewportSize({ width, height: alto - 270 });
        await x.locator('html.teclado-abierto').waitFor();
        await quieta(x);
        await x.evaluate(() => document.activeElement.scrollIntoView({ block: 'center', behavior: 'instant' }));
      });
      await hacer();
      await lasDos((x) => x.evaluate(() => document.activeElement.blur()));
      await lasDos((x) => x.setViewportSize({ width, height: alto }));
    },
    /** Una foto de cada una. Si no salen iguales, las repite: alguna pudo quedar a medio pintar. */
    async mirar(donde) {
      let par;
      for (let i = 0; i < 3; i++) {
        await lasDos(quieta);
        par = await lasDos((x) => x.screenshot());
        if (par[0].equals(par[1])) break;
      }
      fotos++;
      if (!par[0].equals(par[1])) {
        const cuantos = await pixeles(hoja, par);
        const nombre = `/tmp/distinta-${donde.replace(/\W+/g, '-')}`;
        if (cuantos) distintas.push(`${donde}: cambian ${cuantos} pixeles (${nombre}-avocado.png y ${nombre}-aqui.png)`);
        await Promise.all(['avocado', 'aqui'].map((quien, i) => writeFile(`${nombre}-${quien}.png`, par[i])));
      }
      // Lo primero que se mueve es la entrada, que aquí es distinta: Avocado se abre desde Inicio.
      const [suyo, aqui] = await lasDos((x) => x.evaluate(() => {
        const nombres = [...window.movido].sort();
        window.movido.clear();
        return nombres;
      }));
      if (fotos > 1 && `${suyo}` !== `${aqui}`) distintas.push(`${donde}: allá se mueve ${suyo}, y aquí ${aqui}`);
    },
    terminar(menos) {
      cierto(fotos >= menos, `solo se compararon ${fotos} pantallas`);
      igual([distintas, errores], [[], []]);
      console.log(`        ${fotos} pantallas iguales, pixel por pixel`);
    },
  };
}

/** Dentro de la página: todo lo que dice Hoy en cada uno de los últimos 21 días. */
async function leerDias() {
  const pintar = () => new Promise((listo) => requestAnimationFrame(() => setTimeout(listo)));
  const dias = [];
  for (let semana = 0; semana < 4; semana++) {
    for (let i = 6; i >= 0 && dias.length < 21; i--) {
      const boton = document.querySelectorAll('.semana-dias button')[i];
      if (boton.disabled) continue;
      boton.click();
      await pintar();
      dias.push([boton.getAttribute('aria-label'), document.querySelector('.medidor svg').getAttribute('aria-label'), document.querySelector('#root main').innerText].join('\n'));
    }
    document.querySelector('[aria-label="Semana anterior"]').click();
    await pintar();
  }
  return dias;
}

/** El camino de quien ya tiene sus datos en Avocado: escoger su copia en la bienvenida. */
async function restaurar(x) {
  const [selector] = await Promise.all([x.waitForEvent('filechooser'), x.getByRole('button', { name: 'Restaurar una copia' }).tap()]);
  await selector.setFiles({ name: 'avocado-copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(COPIA)) });
  await x.locator('.hoja').waitFor();
}

async function diario(t, medidas) {
  const { lasDos, tocar, opcion, escribir, ir, correr, cerrar, conTeclado, mirar, terminar } = await abrirLasDos(t, medidas);
  await lasDos(restaurar);
  await mirar('restaurar');
  await tocar('Restaurar');
  await lasDos((x) => x.locator('.aviso').waitFor());
  await lasDos((x) => x.locator('.aviso').waitFor({ state: 'detached', timeout: 8000 }));

  await mirar('hoy');
  await correr(420);
  await mirar('hoy, más abajo');
  await correr(1e6);
  await mirar('hoy, abajo');
  await correr(0);
  await tocar('Agregar a la cena');
  await mirar('agregar');
  await lasDos((x) => x.locator('.filtro').nth(3).tap());
  await mirar('agregar, por categoría');
  await lasDos((x) => x.getByRole('searchbox').tap());
  await conTeclado(async () => {
    await escribir('Buscar alimento', 'pollo');
    await mirar('buscar, con el teclado');
  });
  await mirar('buscar');
  await lasDos((x) => x.locator('.fila-alimento-info').nth(1).tap());
  await mirar('un alimento');
  await opcion('En gramos');
  await mirar('un alimento, en gramos');
  await cerrar();
  await escribir('Buscar alimento', 'xyzw');
  await mirar('buscar sin resultados');
  await tocar(/^Crear/);
  await mirar('crear un alimento');
  await cerrar();
  await tocar('Volver');
  await lasDos((x) => x.locator('.registros button').first().tap());
  await mirar('cambiar lo anotado');
  await cerrar();

  await ir('Progreso');
  await mirar('progreso');
  await correr(1e6);
  await mirar('progreso, abajo');
  await lasDos((x) => x.locator('.grafica-columna').nth(3).tap());
  await mirar('progreso, un día');
  await lasDos((x) => x.locator('details summary').tap());
  await tocar(/^Ver todos/);
  await mirar('progreso, la tabla y los pesos');
  await correr(0);
  await tocar('Anotar');
  await mirar('anotar el peso');
  await tocar('Guardar');

  await ir('Ajustes');
  await mirar('ajustes');
  await correr(620);
  await mirar('ajustes, más abajo');
  await correr(1e6);
  await mirar('ajustes, abajo');
  await correr(0);
  for (const dato of ['Nombre', 'Sexo', 'Edad', 'Altura', 'Peso', 'Ejercicio', 'Objetivo']) {
    await tocar(new RegExp(`^${dato}`));
    await mirar(dato);
    await cerrar();
  }
  for (const [que, nombre] of [['Cambiar la meta', 'la meta'], [/^Meta de agua/, 'la meta de agua']]) {
    await tocar(que);
    await mirar(nombre);
    await opcion(/Poner mi propia/);
    await mirar(`${nombre}, a mano`);
    await cerrar();
  }
  await tocar('Agregar un suplemento');
  await mirar('suplemento');
  await cerrar();
  await tocar(/^Alimentos creados/);
  await mirar('alimentos creados');
  await cerrar();
  await tocar('Borrar todo y empezar de nuevo');
  await mirar('borrar todo');
  await cerrar();

  // Anotar de todo en las dos, y que quede lo mismo.
  await ir('Hoy');
  await tocar('Agregar un vaso de agua de 250 ml');
  await lasDos((x) => x.locator('.suplemento').last().tap());
  await tocar('Agregar a los snacks');
  await escribir('Buscar alimento', 'banano');
  await lasDos((x) => x.locator('.boton-rapido').first().tap());
  await mirar('un aviso');
  await escribir('Buscar alimento', 'Torta de la tía');
  await tocar(/^Crear «/);
  await escribir(/^Peso de la porción/, '80');
  await escribir(/^Calorías/, '320');
  await tocar('Guardar alimento');
  await mirar('el alimento creado');
  await tocar(/^Agregar a los snacks/, 'last');
  await tocar('Listo');
  await mirar('hoy, después de anotar');
  const [allá, aquí] = await lasDos((x) => x.evaluate(leerDias));
  igual(allá.length, 21);
  allá.forEach((dia, i) => igual(aquí[i], dia, `hace ${i} días`));
  await ir('Ajustes');
  const copias = await lasDos(async (x) => {
    const [bajada] = await Promise.all([x.waitForEvent('download'), x.getByRole('button', { name: /^Guardar una copia/ }).tap()]);
    const copia = JSON.parse(await readFile(await bajada.path(), 'utf8'));
    // Lo que se acaba de anotar tiene un código al azar: se cambia por su orden.
    const viejos = new Set([...COPIA.registros.map((r) => r.id), ...COPIA.alimentosPropios.map((a) => a.id), ...COPIA.suplementos.map((s) => s.id)]);
    const nuevos = [...copia.alimentosPropios, ...copia.registros].map((y) => y.id).filter((id) => !viejos.has(id));
    return [bajada.suggestedFilename(), JSON.parse(nuevos.reduce((t, id, i) => t.replaceAll(id, `nuevo-${i}`), JSON.stringify({ ...copia, fecha: '' })))];
  });
  igual(cambios(...copias).slice(0, 10), [], 'la copia de seguridad');
  cierto(copias[0][1].registros.length === COPIA.registros.length + 2, 'no se anotó nada');
  terminar(38);
}

/** Toca cada campo de cada hoja y lo mira con el teclado abierto. */
async function escribiendo(t, medidas) {
  const { lasDos, tocar, opcion, escribir, ir, cerrar, conTeclado, mirar, terminar } = await abrirLasDos(t, medidas);
  const campos = async (donde) => {
    const los = (x) => x.locator('.hoja').last().locator('input:not([type=radio]):not([type=checkbox]):not([type=file])');
    await lasDos((x) => los(x).first().waitFor());
    const [cuantos] = await lasDos((x) => los(x).count());
    for (let i = 0; i < cuantos; i++) {
      await lasDos((x) => los(x).nth(i).tap());
      await conTeclado(() => mirar(`${donde}, campo ${i + 1}`));
    }
  };
  await lasDos(restaurar);
  await mirar('restaurar'); // y espera a que la hoja acabe de subir
  await tocar('Restaurar');
  await lasDos((x) => x.locator('.aviso').waitFor());
  await lasDos((x) => x.locator('.aviso').waitFor({ state: 'detached', timeout: 8000 }));
  await tocar('Agregar al almuerzo');
  await escribir('Buscar alimento', 'arepa');
  await lasDos((x) => x.locator('.fila-alimento-info').first().tap());
  await campos('un alimento');
  await opcion('En gramos');
  await campos('un alimento, en gramos');
  await cerrar();
  await escribir('Buscar alimento', 'xyzw');
  await tocar(/^Crear/);
  await campos('crear un alimento');
  await cerrar();
  await tocar('Volver');
  await lasDos((x) => x.locator('.registros button').first().tap());
  await campos('cambiar lo anotado');
  await cerrar();
  await ir('Ajustes');
  await tocar(/^Nombre/);
  await campos('el nombre');
  await cerrar();
  await tocar('Cambiar la meta');
  await opcion(/Poner mi propia/);
  await campos('la meta');
  await cerrar();
  await tocar('Agregar un suplemento');
  await campos('un suplemento');
  terminar(14);
}

async function comienzo(t, medidas) {
  const { lasDos, tocar, opcion, escribir, ir, conTeclado, mirar, terminar } = await abrirLasDos(t, medidas);
  await mirar('bienvenida');
  await tocar('Crear mi perfil');
  await escribir('Tu nombre', 'Lucía');
  await conTeclado(() => mirar('el nombre, con el teclado'));
  await tocar('Siguiente');
  await mirar('sexo');
  await opcion('Mujer');
  for (const pregunta of ['¿Cuándo naciste?', '¿Cuánto mides?', '¿Cuánto pesas hoy?']) {
    await lasDos((x) => x.getByRole('heading', { name: pregunta }).waitFor());
    await mirar(pregunta);
    await tocar('Siguiente');
  }
  for (const [pregunta, respuesta] of [['¿Cuánto ejercicio vas a hacer?', /^3 a 5 días/], ['¿Qué quieres lograr?', /^Subir de peso/], ['¿Qué tan rápido quieres subir?', /^Más rápido/]]) {
    await lasDos((x) => x.getByRole('heading', { name: pregunta }).waitFor());
    await mirar(pregunta);
    await opcion(respuesta);
  }
  await lasDos((x) => x.getByRole('button', { name: 'Empezar a registrar' }).waitFor());
  await mirar('la meta, que sale sola');
  await tocar('Empezar a registrar');
  await lasDos((x) => x.locator('.resumen').waitFor());
  await mirar('el primer día');
  await tocar('Agregar al almuerzo');
  await escribir('Buscar alimento', 'arroz');
  await lasDos((x) => x.locator('.boton-rapido').first().tap());
  await tocar('Listo');
  await mirar('la primera comida, con el aguacate empezando a llenarse');
  await ir('Progreso');
  await mirar('progreso, el primer día');
  await ir('Ajustes');
  await mirar('ajustes, el primer día');
  terminar(14);
}

const VACIA = { ajustes: { version: 1, modulos: ['alimentacion'], desde: '', ultimaCopia: '' } };
for (const [como, medidas] of [
  ['claro, en 390×844', { ancho: 390, alto: 844, tema: 'light' }],
  ['oscuro, en 360×640', { ancho: 360, alto: 640, tema: 'dark' }],
  ['con letra grande, en 320×568', { ancho: 320, alto: 568, tema: 'dark', letra: 21 }],
]) {
  prueba(`el diario se ve igual que en Avocado: ${como}`, { ...medidas, ...VACIA }, (t) => diario(t, medidas));
  prueba(`la primera vez se ve igual que en Avocado: ${como}`, { ...medidas, ...VACIA }, (t) => comienzo(t, medidas));
  prueba(`al escribir se ve igual que en Avocado: ${como}`, { ...medidas, ...VACIA }, (t) => escribiendo(t, medidas));
}

await correr({ aLaVez: 3 });
await avocado.cerrar();
