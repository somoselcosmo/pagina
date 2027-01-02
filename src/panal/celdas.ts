import type { HechoDeModulo } from '../modulos/ficha';
import type { IdModulo } from '../modulos/catalogo';

/*
 * Las celdas de Mi panal, el lugar de los logros: una por módulo, unas de lo que se hace, dos secretas y, en el centro, la de
 * tener llenas todas las de los módulos. Los nombres que llevan aquí quedan en los datos de la gente: después no se cambian.
 */
export type IdHecho = HechoDeModulo | 'copia' | 'platos' | 'luna' | 'pez' | 'todo';
export type IdCelda = IdModulo | IdHecho;

/** Los días que hay que usar un módulo para llenar su celda. No tienen que ser seguidos. */
export const DIAS_DE_USO = 7;

interface Hecho {
  nombre: string;
  /** Qué hay que hacer. De las secretas, lo que se dice cuando ya se llenó */
  dice: string;
  /** Cuánto hay que llevar para llenarla */
  meta: number;
  /** «3 de 10 platos» */
  unidad: string;
  /** No se dice qué es hasta que se llena */
  secreta?: true;
}

export const HECHOS: Readonly<Record<Exclude<IdHecho, 'todo'>, Hecho>> = {
  lista: { nombre: 'La lista completa', dice: 'Compra todo lo de una lista de Mercado, sin que falte nada.', meta: 1, unidad: 'lista' },
  meta: { nombre: 'Meta cumplida', dice: 'Completa una meta de ahorro en Finanzas.', meta: 1, unidad: 'meta' },
  platos: { nombre: 'Diez platos', dice: 'Cocina diez platos de tu menú, en Alimentación.', meta: 10, unidad: 'platos' },
  mes: { nombre: 'Un mes de hábitos', dice: 'Cumple al menos un hábito 30 días. No tienen que ser seguidos.', meta: 30, unidad: 'días' },
  libro: { nombre: 'Hasta la última página', dice: 'Termina un libro de tu Estantería.', meta: 1, unidad: 'libro' },
  oficios: { nombre: 'Casa al día', dice: 'Haz diez cosas de las que te recuerda Casa.', meta: 10, unidad: 'cosas' },
  copia: { nombre: 'Todo a salvo', dice: 'Guarda tu primera copia, en Ajustes.', meta: 1, unidad: 'copia' },
  luna: { nombre: '¿Tú también por aquí?', dice: 'Abriste la app de madrugada. Ve a dormir.', meta: 1, unidad: '', secreta: true },
  pez: { nombre: 'Especialista de la casa', dice: 'Cocinaste siete veces el mismo plato.', meta: 7, unidad: '', secreta: true },
};

/** Las de Casa, que está apagado: no se ven ni se llenan. Las que ya estaban llenas siguen guardadas. */
const APAGADAS = ['casa', 'oficios'] as const satisfies readonly IdCelda[];
type ALaVista = Exclude<IdCelda, (typeof APAGADAS)[number]>;

/** Dónde va cada una: el renglón, y la columna contando desde la izquierda. Los renglones de 4 van corridos media celda. */
export const SITIOS: Readonly<Record<ALaVista, readonly [number, number]>> = {
  lista: [0, 1], mercado: [0, 2], luna: [0, 3],
  meta: [1, 0.5], finanzas: [1, 1.5], alimentacion: [1, 2.5], platos: [1, 3.5],
  habitos: [2, 1], todo: [2, 2], estanteria: [2, 3],
  mes: [3, 0.5], animo: [3, 1.5], almanaque: [3, 2.5], libro: [3, 3.5],
  copia: [4, 1], salud: [4, 2], pez: [4, 3],
};
/** En el orden en que se leen. */
export const CELDAS = Object.keys(SITIOS) as ALaVista[];
export const seVe = (x: string): x is ALaVista => Object.hasOwn(SITIOS, x);
export const esCelda = (x: string): x is IdCelda => seVe(x) || (APAGADAS as readonly string[]).includes(x);
