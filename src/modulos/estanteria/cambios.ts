import { limpiar } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { enOrden } from './orden';
import type { Cosa, DatosEstanteria, Final } from './tipos';

/*
 * Todo lo que se puede cambiar en La estantería. Devuelven otros datos y dejan intacto lo que no tocan: así se sabe qué
 * deshacer (deshacer.ts).
 */

const con = (d: DatosEstanteria, id: string, hacer: (x: Cosa) => Cosa): DatosEstanteria => ({ ...d, cosas: d.cosas.map((x) => (x.id === id ? hacer(x) : x)) });
/** Sin lo que era de otro momento. */
const sin = <K extends 'ajeno' | 'devuelto' | 'prestado'>(x: Cosa, ...que: K[]): Cosa => {
  const y = { ...x };
  for (const k of que) delete y[k];
  return y;
};

/** La corrige o, si es nueva, la pone de primera. */
export function ponerCosa(d: DatosEstanteria, x: Cosa): DatosEstanteria {
  const limpia: Cosa = {
    ...x,
    titulo: limpiar(x.titulo),
    de: limpiar(x.de),
    reco: limpiar(x.reco),
    finales: enOrden(x.finales.map((f) => ({ ...f, dejo: limpiar(f.dejo) }))),
    ...(x.ajeno && { ajeno: { ...x.ajeno, de: limpiar(x.ajeno.de) } }),
  };
  return { ...d, cosas: poner(d.cosas, limpia, 0) };
}
export const quitarCosa = (d: DatosEstanteria, id: string): DatosEstanteria => ({ ...d, cosas: quitar(d.cosas, id) });

/** Baja o sube la cinta. */
export const mover = (d: DatosEstanteria, id: string, va: number, hoy: string): DatosEstanteria => con(d, id, (x) => ({ ...x, va: Math.min(x.largo, Math.max(0, va)), movida: hoy }));

/** Pasa a la repisa de arriba. Si se había dejado a medias, sigue donde iba la cinta. */
export function empezar(d: DatosEstanteria, id: string, hoy: string): DatosEstanteria {
  const x = d.cosas.find((y) => y.id === id);
  if (!x) return d;
  const va = x.en === 'caja' ? x.va : 0;
  return { ...d, cosas: [{ ...x, en: 'voy', va, desde: hoy, desdeVa: va, movida: hoy }, ...quitar(d.cosas, id)] };
}

const quieta = { desde: '', desdeVa: 0, movida: '' };

/** Se acabó: va a su repisa. */
export const terminar = (d: DatosEstanteria, id: string, f: Final): DatosEstanteria =>
  con(d, id, (x) => ({ ...x, ...quieta, en: 'repisa', va: x.largo, finales: enOrden([...x.finales, { ...f, dejo: limpiar(f.dejo) }]) }));

/** Se deja por ahora: espera en la caja, con su cinta. Si ya se había acabado antes, vuelve a su repisa. */
export const dejar = (d: DatosEstanteria, id: string): DatosEstanteria => con(d, id, (x) => ({ ...x, ...quieta, ...(x.finales.length ? { en: 'repisa' as const, va: x.largo } : { en: 'caja' as const }) }));

export const prestar = (d: DatosEstanteria, id: string, a: string, hoy: string): DatosEstanteria => con(d, id, (x) => ({ ...x, prestado: { a: limpiar(a), desde: hoy } }));
/** Me la devolvieron. */
export const volvio = (d: DatosEstanteria, id: string): DatosEstanteria => con(d, id, (x) => sin(x, 'prestado'));
/** Era de otra persona, y se la devolví. */
export const devolver = (d: DatosEstanteria, id: string, hoy: string): DatosEstanteria => con(d, id, (x) => (x.ajeno ? { ...sin(x, 'ajeno'), devuelto: { de: x.ajeno.de, fecha: hoy } } : x));
