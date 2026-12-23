/*
 * Los mismos datos en Avocado y en esta app tienen que dar los mismos números, en todas las
 * pantallas y en los últimos 21 días. Necesita una copia de fitness- al lado:
 *   node pruebas/navegador/igual-a-avocado.mjs
 * (o AVOCADO=/ruta/a/fitness-). A esa carpeta no le cambia nada: la arma en una copia temporal.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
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
const vieja = await servir(join(temporal, 'dist'));

/** Lo que sigue corre dentro de la página: recorre 21 días y lee lo que se ve en cada uno. */
async function leerDias({ cual, hoy }) {
  const texto = (s, donde = document) => donde.querySelector(s)?.innerText.replace(/\s+/g, ' ').trim() ?? '';
  const todos = (s, donde = document) => [...donde.querySelectorAll(s)];
  const numeros = (t) => (t.match(/\d[\d.]*(,\d+)?/g) ?? []).map((n) => Number(n.replace(/\./g, '').replace(',', '.')));
  const pintar = () => new Promise((listo) => requestAnimationFrame(() => setTimeout(listo)));
  const leer = {
    avocado: () => ({
      comido: numeros(texto('.resumen-valor')),
      meta: numeros(todos('.resumen-valor')[1].innerText),
      macros: todos('.resumen .macro-valor').map((m) => numeros(m.innerText)),
      agua: [/cumplida/.test(texto('.agua p')), ...numeros(texto('.agua p'))],
      comidas: todos('.comidas .comida').map((c) => ({
        cual: texto('h2', c).replace('Snacks', 'Entre comidas'),
        total: numeros(texto('.comida-titulo p', c)),
        registros: todos('.registros li', c).map((r) => [texto('.registro-nombre', r), ...numeros(texto('.registro-kcal', r))]),
        macros: numeros(texto('.comida-macros', c)),
      })),
      suplementos: todos('.suplemento').map((s) => [texto('strong', s), s.querySelector('input').checked, numeros(texto('.suplemento-racha', s))[0] ?? 0]),
    }),
    nueva: () => ({
      comido: numeros(texto('.resumen-lado strong')),
      meta: numeros(todos('.resumen-lado strong')[1].innerText),
      macros: todos('.tres-macros dd').map((m) => numeros(m.innerText)),
      agua: [/cumplida/.test(texto('[aria-labelledby="t-agua"] p')), ...numeros(texto('[aria-labelledby="t-agua"] p'))],
      comidas: ['desayuno', 'almuerzo', 'cena', 'snacks'].map((id) => {
        const c = document.querySelector(`[aria-labelledby="t-${id}"]`);
        return {
          cual: texto('h2', c),
          total: numeros(texto('.tarjeta-titulo p', c)),
          registros: todos('.registros li', c).map((r) => [texto('.registro-texto strong', r), ...numeros(texto('.registro-kcal', r))]),
          macros: todos('.comida-macros [aria-hidden]', c).flatMap((m) => numeros(m.innerText)),
        };
      }),
      suplementos: todos('.marcar label').map((s) => [texto('strong', s), s.querySelector('input').checked, numeros(texto('.racha', s))[0] ?? 0]),
    }),
  }[cual];
  const hoyMismo = new Date(`${hoy}T12:00:00`);
  const puesto = (hoyMismo.getDay() + 6) % 7;
  const dias = [];
  const boton = () => todos('.semana-dias button');
  for (let semana = 0; semana < 4; semana++) {
    for (let i = 6; i >= 0 && dias.length < 21; i--) {
      if (semana === 0 && i > puesto) continue;
      boton()[i].click();
      await pintar();
      dias.push({ dia: numeros(boton()[i].innerText)[0], anotado: /con registros/.test(boton()[i].getAttribute('aria-label')), ...leer() });
    }
    document.querySelector('[aria-label="Semana anterior"]').click();
    await pintar();
  }
  return dias;
}

const textos = (l) => l.evaluateAll((lista) => lista.map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
const numeros = (t) => (t.match(/\d[\d.]*(,\d+)?/g) ?? []).map((n) => Number(n.replace(/\./g, '').replace(',', '.')));
/** «−0,4 kg» o «0,4 kg menos» → −0,4 */
const cambio = (t) => (/[−-]|menos/.test(t) ? -1 : 1) * (numeros(t)[0] ?? 0) || 0;

async function anotarEnAvocado(p, meta) {
  const d = comoAvocado({ ...ejemploComida(HOY, ALIMENTOS), ...meta }, new Date().toISOString());
  // Avocado siempre guarda una porción.
  for (const a of d.alimentosPropios) if (!a.porciones.length) a.porciones.push({ nombre: 'porción', gramos: 100 });
  // Datos con mañas: letras raras, una porción que ya no existe y un alimento que no está en ninguna lista.
  d.registros.push(
    { id: 'x-1', fecha: HOY, comida: 'cena', alimentoId: 'ya-no-esta', nombre: '<b>Letras raras</b> & "comillas"', porcion: 'g', cantidad: 137.5, gramos: 137.5, kcal: 211.37, proteinas: 9.63, carbohidratos: 20.49, grasas: 10.01 },
    { id: 'x-2', fecha: HOY, comida: 'cena', alimentoId: 'pr-9', nombre: 'Uno que borré', porcion: 'tajada', cantidad: 0.333, gramos: 33.3, kcal: 0.5, proteinas: 0, carbohidratos: 0.1, grasas: 0.05 },
  );
  await p.goto(vieja.url);
  await p.evaluate((d) => {
    for (const k of ['perfil', 'registros', 'alimentosPropios', 'agua', 'pesos', 'suplementos', 'tomas']) localStorage.setItem(`avocado.${k}`, JSON.stringify(d[k]));
  }, d);
  await p.reload();
  // Y varios anotados con sus propios botones, con los valores de su propia lista.
  await p.getByRole('button', { name: 'Agregar a la cena' }).tap();
  for (const que of ['arepa', 'arroz', 'pollo', 'aguacate', 'jugo']) {
    await p.getByLabel('Buscar alimento').fill(que);
    await p.locator('.boton-rapido').first().tap();
    await p.locator('.boton-rapido').last().tap();
  }
  await p.getByRole('button', { name: 'Volver' }).tap();
}

async function restoDeAvocado(p) {
  await p.locator('nav button', { hasText: 'Progreso' }).tap();
  const [promedio, anotados, racha] = await textos(p.locator('.cifra-valor'));
  await p.locator('details summary').tap();
  const progreso = {
    promedio: numeros(promedio), anotados: numeros(anotados)[0], racha: numeros(racha)[0],
    dias: (await textos(p.locator('table tbody tr'))).map((t) => numeros(t.replace(/^.*? de \S+/, ''))),
    macros: (await textos(p.locator('.macro-valor'))).map(numeros),
  };
  await p.getByRole('button', { name: /^Ver todos/ }).tap();
  const [kg] = numeros((await textos(p.locator('.peso-actual strong')))[0]);
  const peso = {
    kg, cambio: cambio((await textos(p.locator('.peso-detalle')))[0]),
    lista: (await textos(p.locator('.peso-registro-kg'))).map((t) => numeros(t)[0]),
    cambios: (await textos(p.locator('.peso-registro-cambio'))).map(cambio),
  };
  await p.locator('nav button', { hasText: 'Ajustes' }).tap();
  const [bajada] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /^Guardar una copia/ }).tap()]);
  return { progreso, peso, nombre: bajada.suggestedFilename(), archivo: await bajada.path() };
}

async function restoDeLaNueva(p) {
  const ir = (n) => p.locator('nav').getByRole('button', { name: n, exact: true }).tap();
  await ir('Progreso');
  const [frase] = await textos(p.locator('.franja p').last());
  await p.locator('details summary').tap();
  const progreso = {
    promedio: numeros((await textos(p.locator('.franja .cifra')))[0]), anotados: numeros(frase)[0], racha: numeros(frase)[2] ?? 0,
    dias: await p.locator('table tbody tr').evaluateAll((l) => l.map((f) => [...f.querySelectorAll('td')].map((c) => c.innerText).join(' '))).then((l) => l.map(numeros)),
    macros: (await textos(p.locator('.macros dd'))).map(numeros),
  };
  await p.getByRole('button', { name: 'Ver mi peso' }).tap();
  await p.getByRole('button', { name: /^Ver los/ }).tap();
  const filas = p.locator('.filas');
  const peso = {
    kg: numeros((await textos(p.locator('.franja .cifra')))[0])[0], cambio: cambio((await textos(p.locator('.franja p').last()))[0]),
    lista: (await textos(filas.locator('.fila-monto'))).map((t) => numeros(t)[0]),
    cambios: (await textos(filas.locator('.fila-nota'))).map(cambio),
  };
  return { progreso, peso };
}

const base = { sexo: 'hombre', nacimiento: '1994-05-17', alturaCm: 172, pesoKg: 77 };
for (const [quien, meta] of Object.entries({
  'bajar de peso': { cuerpo: { ...base, actividad: 'ligero', objetivo: 'bajar', ritmo: 'despacio' } },
  'subir de peso': { cuerpo: { ...base, sexo: 'mujer', nacimiento: '2001-12-23', alturaCm: 158, actividad: 'muy_activo', objetivo: 'subir', ritmo: 'rapido' } },
  'metas puestas a mano': { cuerpo: { ...base, actividad: 'sedentario', objetivo: 'mantener', ritmo: 'despacio' }, metaKcal: 2150, metaAguaMl: 1500 },
})) {
  prueba(`los mismos datos dan los mismos números que en Avocado: ${quien}`, {}, async ({ p, contexto, tocar }) => {
    const q = await contexto.newPage();
    q.setDefaultTimeout(5000);
    await anotarEnAvocado(q, meta);
    const [saludo] = await textos(q.locator('h1'));
    const antes = { dias: await q.evaluate(leerDias, { cual: 'avocado', hoy: HOY }), ...(await restoDeAvocado(q)) };
    await q.close();

    await tocar('Tienda');
    await tocar('Agregar Alimentación');
    await tocar('Abrir Alimentación');
    await tocar('Ya uso Avocado: traer mis datos');
    const [selector] = await Promise.all([p.waitForEvent('filechooser'), tocar('Escoger el archivo')]);
    await selector.setFiles({ name: antes.nombre, mimeType: 'application/json', buffer: await readFile(antes.archivo) });
    for (const permiso of ['first', 'last']) await p.locator('.casilla')[permiso]().tap();
    await tocar('Traer estos datos');
    await tocar('Ver mi diario');
    igual(await textos(p.locator('h1')), [saludo]);
    const ahora = { dias: await p.evaluate(leerDias, { cual: 'nueva', hoy: HOY }), ...(await restoDeLaNueva(p)) };

    igual(ahora.dias.length, 21);
    antes.dias.forEach((d, i) => {
      for (const clave of Object.keys(d)) igual(ahora.dias[i][clave], d[clave], `día ${d.dia}, ${clave}`);
    });
    igual(ahora.progreso, antes.progreso, 'progreso');
    igual(ahora.peso, antes.peso, 'peso');
    const registros = antes.dias.reduce((t, d) => t + d.comidas.reduce((n, c) => n + c.registros.length, 0), 0);
    cierto(registros > 150 && antes.peso.lista.length > 10, 'la prueba tiene que comparar muchos datos');
    console.log(`        comparados: 21 días, ${registros} alimentos anotados, ${antes.peso.lista.length} pesos; meta ${antes.dias[0].meta[0]} kcal`);
  });
}

await correr();
await vieja.cerrar();
