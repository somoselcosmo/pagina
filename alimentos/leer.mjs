// Lee las listas de esta carpeta. No calcula nada: solo pasa el texto a datos y avisa si una línea está mal escrita.

const quitarComentarios = (texto) =>
  texto
    .replace(/\r/g, '')
    .split('\n')
    .map((t, i) => ({ t, n: i + 1 }))
    .filter(({ t }) => t.trim() && !t.trimStart().startsWith('#'));

const falla = (archivo, n, que) => new Error(`${archivo}, línea ${n}: ${que}`);

/** «taza 158u; cucharada 15» → porciones. La «u» dice que el peso es del USDA. */
function leerPorciones(texto, archivo, n) {
  return texto
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => {
      const m = /^(.+?) (\d+(?:\.\d+)?)(u?)$/.exec(x);
      if (!m) throw falla(archivo, n, `no entiendo la porción «${x}»`);
      return { nombre: m[1], gramos: Number(m[2]), delUsda: m[3] === 'u' };
    });
}

/** «169757» o «~168833 azúcar morena» → de dónde salen los valores. */
function leerFuente(texto, archivo, n) {
  const m = /^(~?)(\d+)(?: (.+))?$/.exec(texto.trim());
  if (!m) throw falla(archivo, n, `no entiendo el número del USDA «${texto}»`);
  if (m[1] && !m[3]) throw falla(archivo, n, 'es un parecido y falta decir a qué se parece');
  if (!m[1] && m[3]) throw falla(archivo, n, `sobra «${m[3]}», o falta «~» si es un parecido`);
  return { usda: Number(m[2]), parecidoA: m[1] ? m[3] : null };
}

const leerBuscar = (texto = '') =>
  texto
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

/** sencillos.txt: alimentos que toman sus valores de uno solo del USDA. */
export function leerSencillos(texto, archivo = 'sencillos.txt') {
  const lista = [];
  let categoria = null;
  for (const { t, n } of quitarComentarios(texto)) {
    const titulo = /^\[(.+)\]$/.exec(t.trim());
    if (titulo) {
      categoria = titulo[1];
      continue;
    }
    const partes = t.split('|').map((x) => x.trim());
    if (partes.length !== 5) throw falla(archivo, n, `van 5 partes separadas por «|» y hay ${partes.length}`);
    const [id, nombre, fuente, porciones, buscar] = partes;
    lista.push({
      id,
      nombre,
      categoria,
      ...leerFuente(fuente, archivo, n),
      porciones: leerPorciones(porciones, archivo, n),
      buscar: leerBuscar(buscar),
    });
  }
  return lista;
}

/** ingredientes.txt: «tomate = 170457». */
export function leerIngredientes(texto, archivo = 'ingredientes.txt') {
  const mapa = new Map();
  for (const { t, n } of quitarComentarios(texto)) {
    const i = t.indexOf('=');
    if (i < 0) throw falla(archivo, n, 'falta «=»');
    const nombre = t.slice(0, i).trim();
    if (mapa.has(nombre)) throw falla(archivo, n, `«${nombre}» está repetido`);
    mapa.set(nombre, { nombre, ...leerFuente(t.slice(i + 1), archivo, n) });
  }
  return mapa;
}

/** recetas.txt: un plato, sus ingredientes en gramos y cuánto queda. */
export function leerRecetas(texto, archivo = 'recetas.txt') {
  const lista = [];
  let categoria = null;
  let receta = null;
  const cerrar = (n) => {
    if (!receta) return;
    if (receta.queda === null) throw falla(archivo, n, `a «${receta.nombre}» le falta el «queda»`);
    if (!receta.lleva.length) throw falla(archivo, n, `«${receta.nombre}» no tiene ingredientes`);
    lista.push(receta);
    receta = null;
  };
  let n = 0;
  for (const linea of quitarComentarios(texto)) {
    n = linea.n;
    const t = linea.t;
    const titulo = /^\[(.+)\]$/.exec(t.trim());
    if (titulo) {
      cerrar(n);
      categoria = titulo[1];
    } else if (!t.startsWith(' ')) {
      cerrar(n);
      const partes = t.split('|').map((x) => x.trim());
      if (partes.length !== 4) throw falla(archivo, n, `van 4 partes separadas por «|» y hay ${partes.length}`);
      const [id, nombre, porciones, buscar] = partes;
      receta = { id, nombre, categoria, porciones: leerPorciones(porciones, archivo, n), buscar: leerBuscar(buscar), lleva: [], queda: null };
    } else {
      if (!receta) throw falla(archivo, n, 'este ingrediente no tiene plato arriba');
      const queda = /^queda (\d+(?:\.\d+)?)$/.exec(t.trim());
      const parte = /^(\d+(?:\.\d+)?) (.+)$/.exec(t.trim());
      if (queda) receta.queda = Number(queda[1]);
      else if (parte && receta.queda === null) receta.lleva.push({ gramos: Number(parte[1]), que: parte[2] });
      else throw falla(archivo, n, `no entiendo «${t.trim()}»`);
    }
  }
  cerrar(n);
  return lista;
}

export const NUTRIENTES = ['kcal', 'proteinas', 'carbohidratos', 'grasas', 'fibra', 'azucares', 'sodio', 'agua', 'alcohol'];

/** usda.csv: lo que se sacó de los archivos oficiales. Una casilla vacía es un dato que el USDA no tiene. */
export function leerUsda(texto) {
  const [titulos, ...filas] = texto.trim().split('\n');
  const columnas = titulos.split(';');
  const mapa = new Map();
  for (const fila of filas) {
    const celdas = Object.fromEntries(fila.split(';').map((v, i) => [columnas[i], v]));
    const dato = { fdc: Number(celdas.fdc), archivo: celdas.archivo, nombre: celdas.nombre };
    for (const k of NUTRIENTES) dato[k] = celdas[k] === '' ? null : Number(celdas[k]);
    dato.porciones = celdas.porciones
      ? celdas.porciones.split('|').map((x) => {
          const i = x.lastIndexOf('=');
          const j = x.indexOf(' ');
          return { cantidad: Number(x.slice(0, j)), medida: x.slice(j + 1, i), gramos: Number(x.slice(i + 1)) };
        })
      : [];
    mapa.set(dato.fdc, dato);
  }
  return mapa;
}
