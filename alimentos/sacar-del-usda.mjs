// Saca de los archivos oficiales del USDA solo los alimentos que usamos y los deja en usda.csv.
//
//   node alimentos/sacar-del-usda.mjs CARPETA
//
// CARPETA tiene los tres .zip, tal como se bajan de https://fdc.nal.usda.gov/download-datasets/
// (los nombres están abajo). Solo hace falta volver a correrlo si se agrega un número nuevo a
// sencillos.txt o ingredientes.txt, o si el USDA publica una versión nueva.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { leerIngredientes, leerSencillos, NUTRIENTES } from './leer.mjs';

const AQUI = import.meta.dirname;
const carpeta = process.argv[2];
if (!carpeta) {
  console.error('Falta la carpeta con los .zip del USDA. Mira las instrucciones al comienzo de este archivo.');
  process.exit(1);
}

const ARCHIVOS = [
  {
    nombre: 'SR Legacy 2018-04',
    zip: 'FoodData_Central_sr_legacy_food_csv_2018-04.zip',
    huella: 'b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0',
  },
  {
    nombre: 'FNDDS 2024-10',
    zip: 'FoodData_Central_survey_food_csv_2024-10-31.zip',
    huella: '5ccc25ec2777a8982fbb61378a42f415316173eb11e48c9a8ba4cb19f5a4f29c',
  },
  {
    nombre: 'Foundation Foods 2026-10',
    zip: 'FoodData_Central_foundation_food_json_2026-10-29.zip',
    huella: 'dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579',
  },
];

// Número de cada nutriente. Hay dos numeraciones: la larga y la corta, que usa la encuesta (FNDDS).
const CUAL = {
  kcal: ['1008', '208', '2048', '2047'],
  proteinas: ['1003', '203'],
  carbohidratos: ['1005', '205', '1050'],
  grasas: ['1004', '204', '1085'],
  fibra: ['1079', '291', '2033'],
  azucares: ['2000', '269'],
  sodio: ['1093', '307'],
  agua: ['1051', '255'],
  alcohol: ['1018', '221'],
};

/** Parte un CSV con comillas en filas. */
function* filasCsv(texto) {
  let fila = [];
  let celda = '';
  let entre = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entre) {
      if (c !== '"') celda += c;
      else if (texto[i + 1] === '"') (celda += '"'), i++;
      else entre = false;
    } else if (c === '"') entre = true;
    else if (c === ',') fila.push(celda), (celda = '');
    else if (c === '\n') {
      fila.push(celda.replace(/\r$/, ''));
      yield fila;
      fila = [];
      celda = '';
    } else celda += c;
  }
  if (celda || fila.length) yield [...fila, celda];
}

function* registros(texto) {
  const filas = filasCsv(texto);
  const titulos = filas.next().value;
  for (const f of filas) if (f.length === titulos.length) yield Object.fromEntries(f.map((v, i) => [titulos[i], v]));
}

const abrir = (zip, dentro) => execFileSync('unzip', ['-p', zip, dentro], { maxBuffer: 2 ** 30, encoding: 'utf8' });

/** El primero que tenga dato. */
const primero = (valores, cuales) => {
  for (const n of cuales) if (valores[n] !== undefined) return valores[n];
  return null;
};

const texto = (archivo) => readFileSync(join(AQUI, archivo), 'utf8');
const pedidos = new Set([
  ...leerSencillos(texto('sencillos.txt')).map((a) => a.usda),
  ...[...leerIngredientes(texto('ingredientes.txt')).values()].map((a) => a.usda),
]);

const hallados = new Map();
const poner = (fdc, archivo, nombre, valores, porciones) =>
  hallados.set(fdc, {
    fdc,
    archivo,
    nombre,
    ...Object.fromEntries(NUTRIENTES.map((k) => [k, primero(valores, CUAL[k])])),
    porciones,
  });

for (const a of ARCHIVOS) {
  const zip = join(carpeta, a.zip);
  const huella = createHash('sha256').update(readFileSync(zip)).digest('hex');
  if (huella !== a.huella) throw new Error(`${a.zip} no es el mismo archivo con el que se hizo la base (${huella})`);
  console.log(a.zip, huella);

  if (a.zip.includes('_json_')) {
    const todo = JSON.parse(abrir(zip, '*.json'));
    const lista = Array.isArray(todo) ? todo : Object.values(todo)[0];
    for (const x of lista) {
      if (!pedidos.has(x.fdcId)) continue;
      const valores = {};
      for (const n of x.foodNutrients ?? []) if (n.amount != null) valores[n.nutrient.id] = n.amount;
      const porciones = (x.foodPortions ?? []).map((p) => ({
        cantidad: p.amount || 1,
        medida: [p.measureUnit?.name, p.modifier].filter(Boolean).join(' '),
        gramos: p.gramWeight,
      }));
      poner(x.fdcId, a.nombre, x.description, valores, porciones);
    }
    continue;
  }

  const medidas = new Map([...registros(abrir(zip, '*measure_unit.csv'))].map((m) => [m.id, m.name]));
  const nombres = new Map();
  for (const f of registros(abrir(zip, '*/food.csv'))) {
    const fdc = Number(f.fdc_id);
    if (pedidos.has(fdc)) nombres.set(fdc, f.description);
  }
  const valores = new Map();
  for (const v of registros(abrir(zip, '*food_nutrient.csv'))) {
    const fdc = Number(v.fdc_id);
    if (!nombres.has(fdc) || v.amount === '') continue;
    if (!valores.has(fdc)) valores.set(fdc, {});
    valores.get(fdc)[v.nutrient_id] = Number(v.amount);
  }
  const porciones = new Map();
  for (const p of registros(abrir(zip, '*food_portion.csv'))) {
    const fdc = Number(p.fdc_id);
    if (!nombres.has(fdc) || !p.gram_weight) continue;
    const unidad = medidas.get(p.measure_unit_id) ?? '';
    const medida = [p.portion_description, unidad === 'undetermined' ? '' : unidad, p.modifier]
      .filter((x) => x && !/^\d+$/.test(x) && x !== 'Quantity not specified')
      .join(' ');
    if (!medida) continue;
    if (!porciones.has(fdc)) porciones.set(fdc, []);
    porciones.get(fdc).push({ cantidad: Number(p.amount) || 1, medida, gramos: Number(p.gram_weight) });
  }
  for (const [fdc, nombre] of nombres) poner(fdc, a.nombre, nombre, valores.get(fdc) ?? {}, porciones.get(fdc) ?? []);
}

const faltan = [...pedidos].filter((n) => !hallados.has(n));
if (faltan.length) throw new Error(`El USDA no tiene estos números: ${faltan.join(', ')}`);

const limpio = (x) => String(x).replace(/[;|\n]/g, ',').trim();
const filas = [...hallados.values()]
  .sort((a, b) => a.fdc - b.fdc)
  .map((a) =>
    [
      a.fdc,
      a.archivo,
      limpio(a.nombre),
      ...NUTRIENTES.map((k) => a[k] ?? ''),
      a.porciones.map((p) => `${p.cantidad} ${limpio(p.medida)}=${p.gramos}`).join('|'),
    ].join(';'),
  );
writeFileSync(join(AQUI, 'usda.csv'), [['fdc', 'archivo', 'nombre', ...NUTRIENTES, 'porciones'].join(';'), ...filas].join('\n') + '\n');
console.log(`usda.csv: ${filas.length} alimentos`);
