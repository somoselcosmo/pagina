import { crearCajon, DatosMasNuevos } from './cajon';
import { limpiar } from './formato';
import { seUsa, type IdModulo } from '../modulos/catalogo';

/** Lo más largo que puede ser el nombre de la persona. */
export const LARGO_NOMBRE = 30;

/** Lo que la persona contestó cuando se le pidió permiso para sus datos de salud (src/pantallas/Permiso.tsx). */
export interface PermisoSalud {
  dado: boolean;
  /** Cuándo lo contestó */
  fecha: string;
  /** Cuál texto leyó: si cambia lo que se guarda o para qué, sube, y se pregunta otra vez */
  texto: number;
}

/** Lo que es de la app y no de un módulo. */
export interface Ajustes {
  version: 1;
  /** Cómo saludar a la persona ('' si no lo ha dicho: es opcional) */
  nombre: string;
  /** Módulos agregados, en el orden en que se ven en Inicio */
  modulos: IdModulo[];
  /** Los módulos que ya mostraron sus instrucciones */
  instrucciones: IdModulo[];
  /** null: todavía no se le ha preguntado */
  permiso: PermisoSalud | null;
  /** Cuándo se agregó el primer módulo ('' si ninguno) */
  desde: string;
  /** Cuándo se guardó la última copia de seguridad ('' si nunca) */
  ultimaCopia: string;
}

export const leerNombre = (x: unknown) => (typeof x === 'string' ? limpiar(limpiar(x).slice(0, LARGO_NOMBRE)) : '');

function leerPermiso(x: unknown): PermisoSalud | null {
  const { dado, fecha, texto } = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  return typeof dado === 'boolean' && typeof fecha === 'string' && fecha && typeof texto === 'number' ? { dado, fecha, texto } : null;
}

export function leerAjustes(crudo: unknown): Ajustes {
  const a = (crudo && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
  if (typeof a.version === 'number' && a.version > 1) throw new DatosMasNuevos();
  const modulos = (x: unknown) => [...new Set(Array.isArray(x) ? x.filter(seUsa) : [])];
  return {
    version: 1,
    nombre: leerNombre(a.nombre),
    modulos: modulos(a.modulos),
    instrucciones: modulos(a.instrucciones),
    permiso: leerPermiso(a.permiso),
    desde: typeof a.desde === 'string' ? a.desde : '',
    ultimaCopia: typeof a.ultimaCopia === 'string' ? a.ultimaCopia : '',
  };
}

export const ajustes = crearCajon('ajustes', leerAjustes);

export const ponerModulo = (a: Ajustes, id: IdModulo): Ajustes =>
  a.modulos.includes(id) || !seUsa(id) ? a : { ...a, modulos: [...a.modulos, id], desde: a.desde || new Date().toISOString() };

/** Quitar un módulo no borra sus datos: se quedan en su cajón. */
export const quitarModulo = (a: Ajustes, id: IdModulo): Ajustes => ({ ...a, modulos: a.modulos.filter((m) => m !== id) });

/** Ya vio las instrucciones de ese módulo: no vuelven a salir solas. */
export const conInstrucciones = (a: Ajustes, id: IdModulo): Ajustes => (a.instrucciones.includes(id) ? a : { ...a, instrucciones: [...a.instrucciones, id] });

/** Los mismos módulos en otro orden. Si entretanto se agregó o se quitó alguno en otra ventana, eso no se pierde. */
export const ordenarModulos = (a: Ajustes, orden: readonly IdModulo[]): Ajustes => ({
  ...a,
  modulos: [...new Set([...orden, ...a.modulos])].filter((m) => a.modulos.includes(m)),
});
