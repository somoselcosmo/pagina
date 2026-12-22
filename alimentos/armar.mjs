// Arma la base de alimentos de la app.   npm run alimentos
//
// Lee sencillos.txt, ingredientes.txt, recetas.txt y usda.csv, hace las cuentas, revisa que todo cuadre y escribe:
//   src/modulos/alimentacion/alimentos.json   lo que usa la app
//   alimentos/tabla-para-revisar.csv          lo mismo con la fuente de cada dato, para abrir en Excel

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcular, llevaEnPalabras } from './calcular.mjs';
import { leerIngredientes, leerRecetas, leerSencillos, leerUsda } from './leer.mjs';

const AQUI = import.meta.dirname;
const texto = (archivo) => readFileSync(join(AQUI, archivo), 'utf8');
const redondo = (n, d = 1) => Number(n.toFixed(d));

export function leerTodo() {
  return {
    sencillos: leerSencillos(texto('sencillos.txt')),
    ingredientes: leerIngredientes(texto('ingredientes.txt')),
    recetas: leerRecetas(texto('recetas.txt')),
    usda: leerUsda(texto('usda.csv')),
  };
}

/** El orden en que salen las categorías en la app. */
const CATEGORIAS = [
  'Platos',
  'Sopas',
  'Arepas, amasijos y fritos',
  'Arroz, pan y cereales',
  'Papa, yuca y plátano',
  'Fríjoles y granos',
  'Carnes y huevos',
  'Pescados y mariscos',
  'Leche y quesos',
  'Frutas',
  'Verduras',
  'Jugos y bebidas',
  'Proteína y batidos',
  'Comida rápida',
  'Mecato',
  'Dulces y postres',
  'Maní y semillas',
  'Aceites y salsas',
];

/** El archivo de la app: solo lo que ella necesita, con un alimento por renglón. */
export function paraLaApp(alimentos) {
  const lista = alimentos.map((a) => ({
    id: a.id,
    nombre: a.nombre,
    categoria: a.categoria,
    kcal: redondo(a.valores.kcal, 0),
    proteinas: redondo(a.valores.proteinas),
    carbohidratos: redondo(a.valores.carbohidratos),
    grasas: redondo(a.valores.grasas),
    porciones: a.porciones.map((p) => ({ nombre: p.nombre, gramos: p.gramos })),
    ...(a.buscar.length ? { buscar: a.buscar } : {}),
    ...(a.fuente === 'receta' ? { lleva: llevaEnPalabras(a) } : { usda: a.usda }),
    ...(a.parecidoA ? { parecidoA: a.parecidoA } : {}),
  }));
  lista.sort((a, b) => CATEGORIAS.indexOf(a.categoria) - CATEGORIAS.indexOf(b.categoria) || a.nombre.localeCompare(b.nombre, 'es'));
  return `{\n"categorias": ${JSON.stringify(CATEGORIAS)},\n"alimentos": [\n${lista.map((a) => JSON.stringify(a)).join(',\n')}\n]\n}\n`;
}

/** La tabla para revisar: con punto y coma y coma decimal, como la espera Excel en español. */
export function paraRevisar(alimentos, usda) {
  const numero = (n, d = 1) => (n === null ? '' : String(redondo(n, d)).replace('.', ','));
  const celda = (x) => (/[;"\n]/.test(x) ? `"${x.replaceAll('"', '""')}"` : x);
  const titulos = [
    'Categoría', 'Alimento', 'De dónde sale', 'Detalle', 'kcal en 100 g', 'Proteínas (g)', 'Carbohidratos (g)', 'Grasas (g)',
    'Fibra (g)', 'Azúcares (g)', 'Sodio (mg)', 'Porciones con peso del USDA', 'Porciones por pesar', 'Visto bueno', 'Observaciones',
  ];
  const de = { usda: 'USDA', parecido: 'USDA, un parecido', receta: 'Receta propia' };
  const detalle = (a) =>
    a.fuente === 'receta'
      ? `${a.lleva.map((x) => `${numero(x.gramos)} g ${x.nombre[0].toLowerCase()}${x.nombre.slice(1)}`).join(', ')}. Quedan ${a.queda} g`
      : `${a.parecidoA ? `Se usó ${a.parecidoA}. ` : ''}${usda.get(a.usda)?.nombre} (${a.usda})`;
  const porciones = (a, delUsda) => a.porciones.filter((p) => p.delUsda === delUsda).map((p) => `${p.nombre} ${numero(p.gramos)} g`).join(', ');
  const filas = [...alimentos]
    .sort((a, b) => CATEGORIAS.indexOf(a.categoria) - CATEGORIAS.indexOf(b.categoria) || a.nombre.localeCompare(b.nombre, 'es'))
    .map((a) => {
      const v = a.valores;
      return [
        a.categoria, a.nombre, de[a.fuente], detalle(a), numero(v.kcal, 0), numero(v.proteinas), numero(v.carbohidratos), numero(v.grasas),
        numero(v.fibra), numero(v.azucares), numero(v.sodio, 0), porciones(a, true), porciones(a, false), '', '',
      ].map(celda).join(';');
    });
  return `\uFEFF${[titulos.join(';'), ...filas].join('\r\n')}\r\n`;
}

export function armar() {
  const todo = leerTodo();
  const { alimentos, problemas } = calcular(todo);
  for (const a of alimentos) if (!CATEGORIAS.includes(a.categoria)) problemas.push(`${a.id}: no conozco la categoría «${a.categoria}»`);
  return { alimentos, problemas, app: paraLaApp(alimentos), tabla: paraRevisar(alimentos, todo.usda) };
}

if (process.argv[1] === import.meta.filename) {
  const { alimentos, problemas, app, tabla } = armar();
  const cuantos = (f) => alimentos.filter((a) => a.fuente === f).length;
  console.log(`${alimentos.length} alimentos: ${cuantos('usda')} del USDA, ${cuantos('parecido')} con un parecido y ${cuantos('receta')} recetas propias.`);
  if (problemas.length) {
    console.error(`\nHay ${problemas.length} cosas que no cuadran y no se escribió nada:\n- ${problemas.join('\n- ')}`);
    process.exit(1);
  }
  writeFileSync(join(AQUI, '../src/modulos/alimentacion/alimentos.json'), app);
  writeFileSync(join(AQUI, 'tabla-para-revisar.csv'), tabla);
  console.log('Listo: se actualizaron alimentos.json y tabla-para-revisar.csv.');
}
