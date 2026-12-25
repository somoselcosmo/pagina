import { limpiar } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { enOrden } from './orden';
import type { Contacto, DatosCasa, Garantia, Tarea, Vez } from './tipos';

/*
 * Todo lo que se puede cambiar en La casa. Devuelven otros datos y dejan intacto lo que no tocan: así se sabe qué
 * deshacer (deshacer.ts).
 */

export const ponerTarea = (d: DatosCasa, t: Tarea): DatosCasa => ({ ...d, tareas: poner(d.tareas, { ...t, nombre: limpiar(t.nombre) }) });
export const quitarTarea = (d: DatosCasa, id: string): DatosCasa => ({ ...d, tareas: quitar(d.tareas, id) });

const conVeces = (d: DatosCasa, tarea: string, hacer: (l: Vez[]) => Vez[]): DatosCasa => ({ ...d, tareas: d.tareas.map((t) => (t.id === tarea ? { ...t, veces: enOrden(hacer(t.veces)) } : t)) });

/** Anota una vez que se hizo, o corrige una que ya estaba. */
export const ponerVez = (d: DatosCasa, tarea: string, v: Vez): DatosCasa => conVeces(d, tarea, (l) => poner(l, v));
export const quitarVez = (d: DatosCasa, tarea: string, id: string): DatosCasa => conVeces(d, tarea, (l) => quitar(l, id));

export const ponerContacto = (d: DatosCasa, c: Contacto): DatosCasa => ({ ...d, contactos: poner(d.contactos, { ...c, nombre: limpiar(c.nombre), telefono: limpiar(c.telefono) }) });

/** Sale de la nevera, pero se sigue sabiendo quién hizo cada cosa. */
export function quitarContacto(d: DatosCasa, id: string): DatosCasa {
  const era = d.contactos.find((c) => c.id === id)?.nombre;
  if (!era) return d;
  return {
    ...d,
    contactos: quitar(d.contactos, id),
    tareas: d.tareas.map((t) => (t.veces.some((v) => v.quien === id) ? { ...t, veces: t.veces.map((v) => (v.quien === id ? { ...v, quien: '', era } : v)) } : t)),
  };
}

export const ponerGarantia = (d: DatosCasa, g: Garantia): DatosCasa => ({ ...d, garantias: poner(d.garantias, { ...g, nombre: limpiar(g.nombre), nota: limpiar(g.nota) }) });
export const quitarGarantia = (d: DatosCasa, id: string): DatosCasa => ({ ...d, garantias: quitar(d.garantias, id) });
