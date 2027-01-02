import { ficha as alimentacion } from './alimentacion/ficha';
import { ficha as almanaque } from './almanaque/ficha';
import { ficha as animo } from './animo/ficha';
import { ficha as casa } from './casa/ficha';
import { ficha as estanteria } from './estanteria/ficha';
import type { Ficha } from './ficha';
import { ficha as finanzas } from './finanzas/ficha';
import { ficha as habitos } from './habitos/ficha';
import { ficha as mercado } from './mercado/ficha';
import { ficha as salud } from './salud/ficha';

/*
 * Los módulos que hay, en el orden en que salen en Inicio. Para agregar uno se hace su carpeta y se pone aquí: es el único
 * sitio donde se conecta. El nombre que lleva en esta lista queda en los datos de la gente: después no se cambia.
 */
const FICHAS = { finanzas, alimentacion, mercado, habitos, animo, casa, almanaque, estanteria, salud };

export type IdModulo = keyof typeof FICHAS;
export type DatosDe<M extends IdModulo> = ReturnType<(typeof FICHAS)[M]['cajon']['valor']>;
export type LeidoDe<M extends IdModulo> = ReturnType<(typeof FICHAS)[M]['leer']>;

export interface Modulo extends Ficha {
  id: IdModulo;
}

export const MODULOS: readonly Modulo[] = (Object.keys(FICHAS) as IdModulo[]).map((id) => ({ ...(FICHAS[id] as Ficha), id }));

/** Los que se pueden usar. En MODULOS también van los apagados, porque ahí puede haber cosas anotadas: es para los datos y las copias. */
export const A_LA_VISTA: readonly Modulo[] = MODULOS.filter((m) => m.estado !== 'apagado');

export const modulo = (id: IdModulo): Modulo => MODULOS.find((m) => m.id === id)!;
export const esModulo = (x: unknown): x is IdModulo => MODULOS.some((m) => m.id === x);
/** Es un módulo, y no está apagado. */
export const seUsa = (x: unknown): x is IdModulo => MODULOS.some((m) => m.id === x && m.estado !== 'apagado');
/** De ese módulo no hay nada que borrar. */
export const sinNada = (m: Modulo, d: unknown) => (m.sinNada ? m.sinNada(d) : m.vacio(d));
