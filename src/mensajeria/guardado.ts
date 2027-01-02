/*
 * Lo que Mensajería guarda en el celular: lo que la persona le enseñó y lo que quedó escrito sin repartir. Va aparte de lo
 * demás de esta carpeta porque la copia de seguridad lo necesita al abrir la app, y lo demás se carga después.
 */
import { crearCajon, DatosMasNuevos } from '../base/cajon';
import { objeto } from '../base/crudo';
import { esModulo, seUsa, type IdModulo } from '../modulos/catalogo';
import type { Cambio } from './corregir';
import type { Clase, Ensenado } from './tipos';

/** Lo que quedó sin repartir, con lo que ya se le corrigió: al volver a abrir, ahí sigue. */
export interface Borrador {
  texto: string;
  /** Lo que se quitó, por las palabras de cada pedazo */
  fuera: readonly string[];
  /** Lo que se corrigió, igual */
  cambios: Readonly<Record<string, Cambio>>;
  /** Los módulos que no tenía y quiere */
  agregar: readonly IdModulo[];
  /** Lo que no se entendió va cada cosa aparte, y no como un solo cuento */
  separar: boolean;
  /** El día que se empezó a escribir, para avisar si «hoy» ya es otro */
  dia: string;
  /** Con qué versión de la app se corrigió: en otra, lo corregido puede ser distinto por dentro */
  con: string;
}
export const enBlanco = (): Borrador => ({ texto: '', fuera: [], cambios: {}, agregar: [], separar: false, dia: '', con: __VERSION_APP__ });

export interface DatosMensajeria {
  version: 1;
  /** Cuántas veces ha repartido. Después de unas pocas, la explicación sobra. */
  veces: number;
  /** De lo más viejo a lo más nuevo */
  aprendido: readonly Ensenado[];
  borrador: Borrador;
}

/** Lo que cabe en el campo. */
export const LARGO = 1200;
/** Más cosas enseñadas que estas ya no se recuerdan: se olvidan las más viejas. */
const TOPE = 400;
const texto = (x: unknown) => (typeof x === 'string' ? x : '');
const textos = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);

/** Lo enseñado, guardado aquí o en una copia. Si después no cuadra con los datos de la persona, no se usa. */
export const leerAprendido = (x: unknown): Ensenado[] =>
  (Array.isArray(x) ? x : [])
    .flatMap((y): Ensenado[] => {
      const { dicho, a, clase, pone } = objeto(y);
      return typeof dicho === 'string' && dicho.trim() && dicho.length <= LARGO && esModulo(a) && typeof clase === 'string' ? [{ dicho, a, clase: clase as Clase, pone: { ...objeto(pone) } }] : [];
    })
    .slice(-TOPE);

function leerBorrador(crudo: unknown): Borrador {
  const b = objeto(crudo);
  const suyo = { ...enBlanco(), texto: texto(b.texto).slice(0, LARGO), dia: texto(b.dia) };
  if (!suyo.texto.trim()) return enBlanco();
  if (b.con !== __VERSION_APP__) return suyo;
  const cambios = Object.fromEntries(Object.entries(objeto(b.cambios) as Borrador['cambios']).filter(([, k]) => !k.a || seUsa(k.a)));
  return { ...suyo, fuera: textos(b.fuera), cambios, agregar: textos(b.agregar).filter(seUsa), separar: b.separar === true };
}

export function leerMensajeria(crudo: unknown): DatosMensajeria {
  const d = objeto(crudo);
  if (Number(d.version) > 1) throw new DatosMasNuevos();
  return { version: 1, veces: Math.max(0, Math.round(Number(d.veces)) || 0), aprendido: leerAprendido(d.aprendido), borrador: leerBorrador(d.borrador) };
}

export const mensajeria = crearCajon('mensajeria', leerMensajeria);

/** Lo de aquí manda: va de último, y de dos iguales queda el último. */
export const juntarAprendido = (d: DatosMensajeria, otros: readonly Ensenado[]): DatosMensajeria => {
  const suyos = new Set(d.aprendido.map((x) => x.dicho));
  return { ...d, aprendido: [...otros.filter((x) => !suyos.has(x.dicho)), ...d.aprendido].slice(-TOPE) };
};
/** Lo que se le enseñó sobre un módulo se va con los datos de ese módulo. */
export const sinLoDe = (l: readonly Ensenado[], id: IdModulo) => l.filter((x) => x.a !== id);
