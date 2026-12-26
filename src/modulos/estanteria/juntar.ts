import type { Descartados } from './leer';
import { enOrden } from './orden';
import type { Cosa, DatosEstanteria, Final } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo se
 * agrega lo que falta. A una cosa que está en los dos lados le llegan las veces que se acabó y aquí no estaban.
 */

export interface Junta {
  datos: DatosEstanteria;
  /** Lo que el archivo agrega. `finales` son los de cosas que ya estaban aquí */
  nuevos: Descartados;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const deFinal = (f: Final) => JSON.stringify([f.fecha, f.parecio, f.dejo]);
const deCosa = ({ ajeno: a, devuelto: v, prestado: p, tapa: t, ...x }: Cosa) =>
  JSON.stringify([x.clase, x.titulo, x.de, x.largo, !!x.aprox, x.temporadas, t.tela, t.letra, t.motivo, x.en, x.va, x.desde, x.desdeVa, x.movida, x.reco, a?.de, a?.para, v?.de, v?.fecha, p?.a, p?.desde]);

export function juntar(aqui: DatosEstanteria, archivo: DatosEstanteria): Junta {
  const alla = new Map(archivo.cosas.map((x) => [x.id, x]));
  const estan = new Set(aqui.cosas.map((x) => x.id));
  let [finales, distintos] = [0, 0];
  const cosas = aqui.cosas.map((x) => {
    const otra = alla.get(x.id);
    if (!otra) return x;
    const mios = new Map(x.finales.map((f) => [f.id, deFinal(f)]));
    const faltan = otra.finales.filter((f) => !mios.has(f.id));
    finales += faltan.length;
    distintos += Number(deCosa(x) !== deCosa(otra)) + otra.finales.filter((f) => mios.has(f.id) && mios.get(f.id) !== deFinal(f)).length;
    if (!faltan.length) return x;
    // Si aquí se había dejado, allá se acabó: va a su repisa.
    return { ...x, finales: enOrden([...x.finales, ...faltan]), ...(x.en === 'caja' && { en: 'repisa' as const, va: x.largo }) };
  });
  const nuevas = archivo.cosas.filter((x) => !estan.has(x.id));
  return { datos: { version: 1, cosas: [...cosas, ...nuevas] }, nuevos: { cosas: nuevas.length, finales }, distintos };
}
