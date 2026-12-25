import type { ConId } from '../../base/listas';
import type { Descartados } from './leer';
import { enOrden } from './orden';
import type { Contacto, DatosCasa, Garantia, Tarea, Vez } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo se
 * agrega lo que falta. A una tarea que está en los dos lados le llegan las veces que aquí no estaban.
 */

export interface Junta {
  datos: DatosCasa;
  /** Lo que el archivo agrega. `veces` son las de tareas que ya estaban aquí */
  nuevos: Descartados;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const deVez = (v: Vez) => JSON.stringify([v.fecha, !!v.aprox, v.quien, v.era ?? '', v.costo, v.gasto ?? '']);
const deTarea = (t: Tarea) => JSON.stringify([t.cosa, t.nombre, t.cada, t.desde]);
const deContacto = (c: Contacto) => JSON.stringify([c.oficio, c.nombre, c.telefono]);
const deGarantia = (g: Garantia) => JSON.stringify([g.nombre, g.compra, g.hasta, g.nota]);

function loQueFalta<T extends ConId>(aqui: readonly T[], archivo: readonly T[], loQueDice: (x: T) => string) {
  const mias = new Map(aqui.map((x) => [x.id, loQueDice(x)]));
  return {
    faltan: archivo.filter((x) => !mias.has(x.id)),
    distintas: archivo.filter((x) => mias.has(x.id) && mias.get(x.id) !== loQueDice(x)).length,
  };
}

export function juntar(aqui: DatosCasa, archivo: DatosCasa): Junta {
  const [tareas, contactos, garantias] = [loQueFalta(aqui.tareas, archivo.tareas, deTarea), loQueFalta(aqui.contactos, archivo.contactos, deContacto), loQueFalta(aqui.garantias, archivo.garantias, deGarantia)];
  const alla = new Map(archivo.tareas.map((t) => [t.id, t.veces]));
  const [veces, distintasVeces] = [{ n: 0 }, { n: 0 }];
  const conVeces = aqui.tareas.map((t) => {
    const { faltan, distintas } = loQueFalta(t.veces, alla.get(t.id) ?? [], deVez);
    veces.n += faltan.length;
    distintasVeces.n += distintas;
    return faltan.length ? { ...t, veces: enOrden([...t.veces, ...faltan]) } : t;
  });
  return {
    datos: { version: 1, tareas: [...conVeces, ...tareas.faltan], contactos: [...aqui.contactos, ...contactos.faltan], garantias: [...aqui.garantias, ...garantias.faltan] },
    nuevos: { tareas: tareas.faltan.length, veces: veces.n, contactos: contactos.faltan.length, garantias: garantias.faltan.length },
    distintos: tareas.distintas + distintasVeces.n + contactos.distintas + garantias.distintas,
  };
}
