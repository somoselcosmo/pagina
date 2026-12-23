import { CATEGORIAS, CREADOS_POR_TI } from '../datos/alimentos';
import type { Alimento, Perfil, Pesos, Registro, Suplemento, Tema, Tomas } from './tipos';
import { localStorage } from '../../puente';

// Los datos se guardan en el almacenamiento del navegador del celular (localStorage).
// Alcanza para años de registros de una persona; si algún día no alcanza, se pasa a IndexedDB.
const CLAVE_PERFIL = 'avocado.perfil';
const CLAVE_TEMA = 'avocado.tema';
const CLAVE_REGISTROS = 'avocado.registros';
const CLAVE_PROPIOS = 'avocado.alimentosPropios';
const CLAVE_AGUA = 'avocado.agua';
const CLAVE_PESOS = 'avocado.pesos';
const CLAVE_SUPLEMENTOS = 'avocado.suplementos';
const CLAVE_TOMAS = 'avocado.tomas';

function leer<T>(clave: string, porDefecto: T): T {
  try {
    const crudo = localStorage.getItem(clave);
    return crudo ? (JSON.parse(crudo) as T) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave: string, valor: unknown) {
  if (valor === null || valor === undefined) localStorage.removeItem(clave);
  else localStorage.setItem(clave, JSON.stringify(valor));
}

export const leerPerfil = () => leer<Perfil | null>(CLAVE_PERFIL, null);
export const guardarPerfil = (p: Perfil | null) => escribir(CLAVE_PERFIL, p);

export const leerRegistros = () => leer<Registro[]>(CLAVE_REGISTROS, []);
export const guardarRegistros = (r: Registro[]) => escribir(CLAVE_REGISTROS, r);

/** Los alimentos propios, con una categoría que exista. Los que no tienen (o es de otra versión) quedan en «Creados por ti». */
const limpiarPropios = (lista: unknown): Alimento[] =>
  (Array.isArray(lista) ? lista : [])
    .filter((a: Alimento | null) => a && typeof a === 'object')
    .map((a: Alimento) => ({ ...a, categoria: CATEGORIAS.includes(a.categoria) ? a.categoria : CREADOS_POR_TI, propio: true }));

export const leerPropios = () => limpiarPropios(leer<unknown>(CLAVE_PROPIOS, []));
export const guardarPropios = (a: Alimento[]) => escribir(CLAVE_PROPIOS, a);

/** Agua tomada cada día, en ml: { "2026-12-22": 1500 }. Los días sin agua no aparecen. */
export type Agua = Record<string, number>;

/**
 * Deja solo los días (AAAA-MM-DD) con un dato válido, por si el dato viene dañado o de otra versión.
 * `limpiar` devuelve el dato arreglado, o undefined para descartarlo.
 */
function porDia<T>(valor: unknown, limpiar: (v: unknown) => T | undefined): Record<string, T> {
  const dias: Record<string, T> = {};
  if (valor && typeof valor === 'object' && !Array.isArray(valor)) {
    for (const [fecha, v] of Object.entries(valor)) {
      const limpio = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? limpiar(v) : undefined;
      if (limpio !== undefined) dias[fecha] = limpio;
    }
  }
  return dias;
}

const limpiarAgua = (valor: unknown): Agua =>
  porDia(valor, (ml) => (typeof ml === 'number' && Number.isFinite(ml) && ml > 0 ? ml : undefined));

/** Pesos entre 20 y 400 kg, con un decimal. */
const limpiarPesos = (valor: unknown): Pesos =>
  porDia(valor, (kg) => (typeof kg === 'number' && kg >= 20 && kg <= 400 ? Math.round(kg * 10) / 10 : undefined));

const limpiarTomas = (valor: unknown): Tomas =>
  porDia(valor, (ids) => {
    if (!Array.isArray(ids)) return undefined;
    const unicos = [...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))];
    return unicos.length > 0 ? unicos : undefined;
  });

function limpiarSuplementos(valor: unknown): Suplemento[] {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set<string>();
  const lista: Suplemento[] = [];
  for (const s of valor) {
    if (!s || typeof s !== 'object') continue;
    const { id, nombre, cantidad } = s as Record<string, unknown>;
    if (typeof id !== 'string' || !id || vistos.has(id) || typeof nombre !== 'string' || !nombre.trim()) continue;
    vistos.add(id);
    lista.push({ id, nombre: nombre.trim(), ...(typeof cantidad === 'string' && cantidad.trim() && { cantidad: cantidad.trim() }) });
  }
  return lista;
}

export const leerAgua = () => limpiarAgua(leer<unknown>(CLAVE_AGUA, {}));
export const guardarAgua = (a: Agua) => escribir(CLAVE_AGUA, Object.keys(a).length > 0 ? a : null);

export const leerPesos = () => limpiarPesos(leer<unknown>(CLAVE_PESOS, {}));
export const guardarPesos = (p: Pesos) => escribir(CLAVE_PESOS, Object.keys(p).length > 0 ? p : null);

export const leerSuplementos = () => limpiarSuplementos(leer<unknown>(CLAVE_SUPLEMENTOS, []));
export const guardarSuplementos = (s: Suplemento[]) => escribir(CLAVE_SUPLEMENTOS, s.length > 0 ? s : null);

export const leerTomas = () => limpiarTomas(leer<unknown>(CLAVE_TOMAS, {}));
export const guardarTomas = (t: Tomas) => escribir(CLAVE_TOMAS, Object.keys(t).length > 0 ? t : null);

export function leerTema(): Tema {
  const t = localStorage.getItem(CLAVE_TEMA);
  return t === 'claro' || t === 'oscuro' ? t : 'sistema';
}
export const guardarTema = (t: Tema) => localStorage.setItem(CLAVE_TEMA, t);

/** Copia de seguridad: un archivo JSON con todos los datos. */
export interface Respaldo {
  app: 'avocado';
  version: 4;
  fecha: string;
  perfil: Perfil | null;
  registros: Registro[];
  alimentosPropios: Alimento[];
  agua: Agua;
  pesos: Pesos;
  suplementos: Suplemento[];
  tomas: Tomas;
}

export function crearRespaldo(): Respaldo {
  return {
    app: 'avocado', version: 4, fecha: new Date().toISOString(),
    perfil: leerPerfil(), registros: leerRegistros(), alimentosPropios: leerPropios(), agua: leerAgua(),
    pesos: leerPesos(), suplementos: leerSuplementos(), tomas: leerTomas(),
  };
}

export interface DatosRestaurados {
  perfil: Perfil | null;
  registros: Registro[];
  alimentosPropios: Alimento[];
  agua: Agua;
  pesos: Pesos;
  suplementos: Suplemento[];
  tomas: Tomas;
}

/**
 * Lee y revisa un archivo de copia. Acepta las copias de antes: la versión 1 (solo perfil),
 * la 2 (sin agua) y la 3 (sin pesos ni suplementos). Lo que no trae queda vacío.
 */
export function leerRespaldo(texto: string): DatosRestaurados {
  let datos: Partial<Respaldo>;
  try {
    datos = JSON.parse(texto) as Partial<Respaldo>;
  } catch {
    throw new Error('No se pudo leer el archivo. Elige el archivo .json que guardó Avocado.');
  }
  if (datos?.app !== 'avocado') throw new Error('Ese archivo no es una copia de Avocado.');
  return {
    perfil: datos.perfil ?? null,
    registros: Array.isArray(datos.registros) ? datos.registros : [],
    alimentosPropios: limpiarPropios(datos.alimentosPropios),
    agua: limpiarAgua(datos.agua),
    pesos: limpiarPesos(datos.pesos),
    suplementos: limpiarSuplementos(datos.suplementos),
    tomas: limpiarTomas(datos.tomas),
  };
}

/** Qué trae una copia: "12 alimentos anotados, 2 creados por ti, el agua de 5 días, 3 registros de peso y 1 suplemento". */
export function contenidoCopia(d: DatosRestaurados): string {
  const n = d.registros.length;
  const m = d.alimentosPropios.length;
  const dias = Object.keys(d.agua).length;
  const pesos = Object.keys(d.pesos).length;
  const suplementos = d.suplementos.length;
  const partes = [`${n} ${n === 1 ? 'alimento anotado' : 'alimentos anotados'}`, `${m} ${m === 1 ? 'creado' : 'creados'} por ti`];
  if (dias > 0) partes.push(`el agua de ${dias} ${dias === 1 ? 'día' : 'días'}`);
  if (pesos > 0) partes.push(`${pesos} ${pesos === 1 ? 'registro' : 'registros'} de peso`);
  if (suplementos > 0) partes.push(`${suplementos} ${suplementos === 1 ? 'suplemento' : 'suplementos'}`);
  return `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`;
}

/** Reemplaza los datos guardados por los de una copia. */
export function aplicarRespaldo(d: DatosRestaurados) {
  guardarPerfil(d.perfil);
  guardarRegistros(d.registros);
  guardarPropios(d.alimentosPropios);
  guardarAgua(d.agua);
  guardarPesos(d.pesos);
  guardarSuplementos(d.suplementos);
  guardarTomas(d.tomas);
}

const CLAVE_ULTIMA_COPIA = 'avocado.ultimaCopia';
export const leerUltimaCopia = () => localStorage.getItem(CLAVE_ULTIMA_COPIA);
export const guardarUltimaCopia = (iso: string) => localStorage.setItem(CLAVE_ULTIMA_COPIA, iso);
