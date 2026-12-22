import { sinTildes } from '../../base/formato';
import archivo from './alimentos.json';
import { alimentoDe } from './cuentas';
import type { Alimento, DatosAlimentacion, Registro } from './tipos';

/*
 * La base de alimentos y cómo se busca en ella. El archivo lo arma `npm run alimentos`
 * con lo que hay en la carpeta alimentos/: no se cambia a mano.
 */

export const ALIMENTOS = archivo.alimentos as Alimento[];
export const CATEGORIAS: readonly string[] = archivo.categorias;

const porId = new Map(ALIMENTOS.map((a) => [a.id, a]));

/** El alimento, si todavía está en la base o entre los propios. */
export const buscarId = (d: DatosAlimentacion, id: string): Alimento | undefined => d.propios.find((a) => a.id === id) ?? porId.get(id);

const parecidos = (a: number, b: number) => Math.abs(a - b) <= 0.01 * Math.max(1, a, b);

/**
 * El alimento de un registro, para cambiarle la cantidad: con los valores que quedaron en el
 * diario, su porción y las que tenga hoy el alimento. Si los valores ya no son los mismos,
 * no dice de dónde salieron: sería la fuente de otros.
 */
export function deRegistro(d: DatosAlimentacion, r: Registro): Alimento {
  const suyo = alimentoDe(r);
  const actual = buscarId(d, r.alimentoId);
  if (!actual) return suyo;
  const porciones = [...suyo.porciones, ...actual.porciones.filter((p) => !suyo.porciones.some((x) => x.nombre === p.nombre))];
  const igual = (['kcal', 'proteinas', 'carbohidratos', 'grasas'] as const).every((n) => parecidos(suyo[n], actual[n]));
  return igual ? { ...actual, nombre: r.nombre, porciones } : { ...suyo, categoria: actual.categoria, porciones };
}

/** Los últimos que se anotaron, sin repetir. Los que ya no están en la lista salen con los valores del diario. */
export function recientes(d: DatosAlimentacion, cuantos = 15): Alimento[] {
  const vistos = new Map<string, Alimento>();
  for (let i = d.registros.length - 1; i >= 0 && vistos.size < cuantos; i--) {
    const r = d.registros[i];
    if (!vistos.has(r.alimentoId)) vistos.set(r.alimentoId, buscarId(d, r.alimentoId) ?? alimentoDe(r));
  }
  return [...vistos.values()];
}

export interface Grupo {
  /** '' es «Creados por ti» sin categoría */
  categoria: string;
  alimentos: Alimento[];
}

/** Los alimentos por categoría, en el orden de la base. Los propios van primero en la suya. */
export function porCategoria(propios: Alimento[], todos: readonly Alimento[] = ALIMENTOS): Grupo[] {
  const grupos = new Map<string, Alimento[]>([['', []], ...CATEGORIAS.map((c) => [c, []] as [string, Alimento[]])]);
  for (const a of [...propios, ...todos]) (grupos.get(a.categoria) ?? grupos.get('')!).push(a);
  return [...grupos].filter(([, l]) => l.length).map(([categoria, alimentos]) => ({ categoria, alimentos }));
}

// ---------- Buscar ----------

/** Sin tildes ni signos, y con un espacio antes de cada palabra: así se ve dónde empieza cada una. */
const aplanar = (t: string) => ` ${sinTildes(t).replace(/[^\p{L}\p{N}]+/gu, ' ')}`;

/** El nombre y las otras palabras, ya aplanados. Se guardan: buscar en 500 alimentos tiene que ser inmediato. */
const fichas = new WeakMap<Alimento, { nombre: string; otras: string }>();
function fichaDe(a: Alimento) {
  let f = fichas.get(a);
  if (!f) {
    f = { nombre: aplanar(a.nombre), otras: (a.buscar ?? []).map(aplanar).join('') };
    fichas.set(a, f);
  }
  return f;
}

/** La palabra como se escribió y, si termina en «s», también en singular: «arepas» encuentra «arepa». */
const formas = (palabra: string) => (palabra.length > 3 && palabra.endsWith('s') ? [palabra, palabra.slice(0, -1)] : [palabra]);
/** Con una o dos letras, solo cuenta donde empieza una palabra: «té» no es «aceite». */
const tiene = (t: string, palabra: string) => formas(palabra).some((f) => t.includes(palabra.length < 3 ? ` ${f}` : f));
const empieza = (t: string, palabra: string) => formas(palabra).some((f) => t.includes(` ${f}`));

/**
 * Los alimentos que tienen todas las palabras, sin fijarse en tildes. Primero los que
 * empiezan por lo que se escribió, luego los que lo tienen en el nombre, y al final los
 * que se encontraron por otra palabra.
 */
export function buscar(alimentos: readonly Alimento[], texto: string): Alimento[] {
  const palabras = aplanar(texto).split(' ').filter(Boolean);
  if (!palabras.length) return [...alimentos];
  const puesto = (a: Alimento): number | null => {
    const { nombre, otras } = fichaDe(a);
    if (!palabras.every((p) => tiene(nombre, p) || tiene(otras, p))) return null;
    if (!palabras.every((p) => tiene(nombre, p))) return 3;
    if (formas(palabras[0]).some((f) => nombre.startsWith(` ${f}`))) return 0;
    return empieza(nombre, palabras[0]) ? 1 : 2;
  };
  return alimentos
    .flatMap((a) => {
      const p = puesto(a);
      return p === null ? [] : [{ a, p }];
    })
    .sort((x, y) => x.p - y.p || x.a.nombre.localeCompare(y.a.nombre, 'es'))
    .map((x) => x.a);
}
