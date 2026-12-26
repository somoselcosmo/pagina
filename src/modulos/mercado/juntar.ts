import { raiz } from '../../base/raiz';
import type { Compra, Cosa, DatosMercado } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se anotó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosMercado;
  /** Lo que el archivo agrega */
  nuevos: Record<'cosas' | 'compras', number>;
  /** Cosas que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

/** Dicen lo mismo. El id no cuenta: la leche que se escribió en dos celulares es la misma leche. */
const dicenLoMismo = <T extends Cosa | Compra>(a: T, b: T) => JSON.stringify({ ...a, id: '' }) === JSON.stringify({ ...b, id: '' });

export function juntar(aqui: DatosMercado, archivo: DatosMercado): Junta {
  const nuevos = { cosas: 0, compras: 0 };
  let distintos = 0;
  /** Agrega a una lista de aquí lo del archivo que no está. */
  const sumar = <T extends Cosa | Compra>(cual: keyof typeof nuevos, mias: T[], suyas: T[], claves: (x: T) => string[]): T[] => {
    const estan = new Map(mias.flatMap((x) => claves(x).map((k) => [k, x] as const)));
    const l = [...mias];
    for (const x of suyas) {
      const mia = claves(x).map((k) => estan.get(k)).find(Boolean);
      if (mia) distintos += dicenLoMismo(mia, x) ? 0 : 1;
      else {
        l.push(x);
        nuevos[cual]++;
        for (const k of claves(x)) estan.set(k, x);
      }
    }
    return l;
  };
  return {
    datos: {
      version: 1,
      cosas: sumar('cosas', aqui.cosas, archivo.cosas, (c) => [`id ${c.id}`, `nombre ${raiz(c.nombre)}`]),
      // Las compras van en orden: con la última se sabe dónde se mercó y qué se debe estar acabando.
      compras: sumar('compras', aqui.compras, archivo.compras, (c) => [c.id]).toSorted((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0)),
    },
    nuevos,
    distintos,
  };
}
