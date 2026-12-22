import { crearCajon, DatosMasNuevos } from './cajon';
import { esModulo, type IdModulo } from '../modulos/catalogo';

/** Lo que es de la app y no de un módulo. */
export interface Ajustes {
  version: 1;
  /** Módulos agregados, en el orden en que se agregaron */
  modulos: IdModulo[];
  /** Cuándo se agregó el primer módulo ('' si ninguno) */
  desde: string;
  /** Cuándo se guardó la última copia de seguridad ('' si nunca) */
  ultimaCopia: string;
}

export function leerAjustes(crudo: unknown): Ajustes {
  const a = (crudo && typeof crudo === 'object' ? crudo : {}) as Record<string, unknown>;
  if (typeof a.version === 'number' && a.version > 1) throw new DatosMasNuevos();
  return {
    version: 1,
    modulos: [...new Set(Array.isArray(a.modulos) ? a.modulos.filter(esModulo) : [])],
    desde: typeof a.desde === 'string' ? a.desde : '',
    ultimaCopia: typeof a.ultimaCopia === 'string' ? a.ultimaCopia : '',
  };
}

export const ajustes = crearCajon('ajustes', leerAjustes);

export const ponerModulo = (a: Ajustes, id: IdModulo): Ajustes =>
  a.modulos.includes(id) ? a : { ...a, modulos: [...a.modulos, id], desde: a.desde || new Date().toISOString() };

/** Quitar un módulo solo lo esconde: sus datos se quedan en su cajón. */
export const quitarModulo = (a: Ajustes, id: IdModulo): Ajustes => ({ ...a, modulos: a.modulos.filter((m) => m !== id) });
