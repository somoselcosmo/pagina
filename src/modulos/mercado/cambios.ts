import { nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import type { Entendido } from './entender';
import { enOtraUnidad, sinDecir } from './pasillos';
import { raiz } from '../../base/raiz';
import type { Compra, Cosa, DatosMercado } from './tipos';

/** Cada cambio devuelve otros datos: los de antes quedan iguales, para poder deshacer. */

const elMismo = (a: string, b: string) => raiz(a) === raiz(b);
export const conocida = (d: DatosMercado, nombre: string): Cosa | undefined => d.cosas.find((c) => elMismo(c.nombre, nombre));

/** Pone en la lista lo que se entendió. Si ya se conocía, se usa la misma: así guarda su precio y su pasillo. */
export function agregar(d: DatosMercado, l: readonly Entendido[]): DatosMercado {
  let { cosas } = d;
  for (const e of l) {
    const era = cosas.find((c) => c.id === e.id) ?? cosas.find((c) => elMismo(c.nombre, e.nombre));
    // Si no se dice cuánto ni a cómo, se sigue pidiendo como siempre; y si ya estaba en la lista, lo que se había dicho.
    const unidad = era && !e.cantidad && !e.precio ? era.unidad : e.unidad;
    const cosa: Cosa = {
      id: era?.id ?? nuevoId(),
      nombre: era?.nombre ?? e.nombre,
      pasillo: era?.pasillo ?? e.pasillo,
      cantidad: e.cantidad || (era?.lista ? era.cantidad : sinDecir(unidad, era?.cantidad)),
      unidad,
      precio: e.precio || (era ? enOtraUnidad(era.precio, era.unidad, unidad) : 0),
      nota: e.nota ?? (era?.lista ? era.nota : ''),
      lista: 'falta',
    };
    // Lo que vuelve a la lista va al final de su pasillo, como lo nuevo.
    cosas = era && !era.lista ? [...quitar(cosas, era.id), cosa] : poner(cosas, cosa);
  }
  return { ...d, cosas };
}

/** Cambia una cosa. Si el nombre nuevo es el de otra que ya se conocía, queda una sola: la que se está cambiando. */
export function cambiarCosa(d: DatosMercado, id: string, cambio: Partial<Omit<Cosa, 'id'>>): DatosMercado {
  const cosas = d.cosas.map((c) => (c.id === id ? { ...c, ...cambio } : c));
  const { nombre } = cambio;
  return { ...d, cosas: nombre === undefined ? cosas : cosas.filter((c) => c.id === id || !elMismo(c.nombre, nombre)) };
}

export const marcar = (d: DatosMercado, id: string, lleva: boolean) => cambiarCosa(d, id, { lista: lleva ? 'lleva' : 'falta' });

/** La quita de la lista. Si nunca se ha comprado ni se sabe a cómo es, se olvida: lo que se escribió mal no se vuelve a proponer. */
export function sacar(d: DatosMercado, id: string): DatosMercado {
  const c = d.cosas.find((x) => x.id === id);
  if (!c) return d;
  const sirve = c.precio > 0 || d.compras.some((x) => x.cosas.some((y) => elMismo(y.nombre, c.nombre)));
  return sirve ? cambiarCosa(d, id, { lista: '', nota: '' }) : { ...d, cosas: quitar(d.cosas, id) };
}

/** Guarda la compra y vacía la bolsa. Lo que no se consiguió se queda en la lista. */
export const terminar = (d: DatosMercado, compra: Compra): DatosMercado => ({
  ...d,
  compras: poner(d.compras, compra),
  cosas: d.cosas.map((c) => (c.lista === 'lleva' ? { ...c, lista: '', nota: '' } : c)),
});

/** Pone otra vez en la lista lo de una compra, con los precios de ahora. Lo que ya está en la lista se queda como está. */
export const repetir = (d: DatosMercado, compra: Compra): DatosMercado =>
  agregar(
    d,
    compra.cosas.flatMap((c): Entendido[] => {
      const suya = conocida(d, c.nombre);
      if (suya?.lista) return [];
      return [{ ...c, precio: (suya && enOtraUnidad(suya.precio, suya.unidad, c.unidad)) || c.precio }];
    }),
  );

export const quitarCompra = (d: DatosMercado, id: string): DatosMercado => ({ ...d, compras: quitar(d.compras, id) });
