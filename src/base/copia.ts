import { leerAjustes, ponerModulo, type Ajustes } from './ajustes';
import { cambiarVarios, crearCajon, DatosMasNuevos } from './cajon';
import { diasEntre, isoDe } from './fechas';
import { esModulo, type IdModulo } from '../modulos/catalogo';
import { totales } from '../modulos/finanzas/cuentas';
import { finanzas } from '../modulos/finanzas/datos';
import { hayNuevo, juntar, type Junta } from '../modulos/finanzas/juntar';
import { leerFinanzas, sinTocar, type Descartados } from '../modulos/finanzas/leer';
import type { DatosFinanzas } from '../modulos/finanzas/tipos';

/*
 * La copia de seguridad: un solo archivo con los datos de todos los módulos. Es también el
 * puente para traer lo que hay en Mis Finanzas, porque cada página guarda sus datos aparte
 * y la única forma de pasarlos es con un archivo.
 */

/** Marca del archivo. No lleva el nombre de la app, porque ese va a cambiar. */
const FORMATO = 'copia-de-modulos';

export interface ArchivoCopia {
  formato: typeof FORMATO;
  version: 1;
  creada: string;
  modulos: IdModulo[];
  datos: { finanzas: DatosFinanzas | null };
}

export function armarCopia(a: Ajustes, f: DatosFinanzas, ahora: string): ArchivoCopia {
  return { formato: FORMATO, version: 1, creada: ahora, modulos: a.modulos, datos: { finanzas: sinTocar(f) ? null : f } };
}

export const nombreCopia = (fecha: string, extension: 'json' | 'txt') => `copia-modulos-${fecha}.${extension}`;

// ---------- Leer un archivo ----------

export interface Leido {
  de: 'copia' | 'mis-finanzas';
  /** Cuándo se hizo, si el archivo lo dice */
  creada: string;
  modulos: IdModulo[];
  finanzas: DatosFinanzas;
  descartados: Descartados;
}

/** El archivo no sirve; el mensaje le dice a la persona qué hacer. */
export class ArchivoNoSirve extends Error {}

export const MAX_ARCHIVO = 40 * 1024 * 1024;

export function leerArchivo(texto: string): Leido {
  if (!texto.trim()) throw new ArchivoNoSirve('El archivo está vacío. Saca la copia otra vez y vuelve a escogerla.');
  let x: Record<string, unknown>;
  try {
    x = JSON.parse(texto.replace(/^\ufeff/, ''));
  } catch {
    throw new ArchivoNoSirve('Ese archivo no es una copia, o quedó incompleto. Busca uno que termine en .json.');
  }
  if (!x || typeof x !== 'object') throw new ArchivoNoSirve('Ese archivo no es una copia. Busca uno que termine en .json.');
  if (x.app === 'avocado') {
    throw new ArchivoNoSirve('Esa copia es de Avocado. El módulo Alimentación todavía no está listo: guarda el archivo, que lo vas a poder traer cuando llegue.');
  }
  try {
    if (x.formato === FORMATO) {
      if (Number(x.version) > 1) throw new DatosMasNuevos();
      const datos = (x.datos ?? {}) as Record<string, unknown>;
      const { datos: f, descartados } = leerFinanzas(datos.finanzas);
      return {
        de: 'copia',
        creada: typeof x.creada === 'string' ? x.creada : '',
        modulos: Array.isArray(x.modulos) ? x.modulos.filter(esModulo) : [],
        finanzas: f,
        descartados,
      };
    }
    if (Array.isArray(x.movimientos)) {
      const { datos: f, descartados } = leerFinanzas(x);
      return { de: 'mis-finanzas', creada: '', modulos: ['finanzas'], finanzas: f, descartados };
    }
  } catch (e) {
    if (e instanceof DatosMasNuevos) throw new ArchivoNoSirve('Esa copia la hizo una versión más nueva de la app. Actualiza la app y vuelve a intentarlo.');
    throw e;
  }
  throw new ArchivoNoSirve('Ese archivo no parece una copia de Mis Finanzas ni de esta app.');
}

// ---------- Traer lo que tiene ----------

export type Modo = 'juntar' | 'reemplazar';

/** Cómo quedaría cada opción, para mostrarlo antes de guardar. */
export interface Plan {
  /** Aquí no hay nada todavía: se trae tal cual, sin preguntar cómo */
  deUna: boolean;
  junta: Junta;
  /** El archivo no agrega nada que no esté ya */
  yaEstaTodo: boolean;
  aqui: ReturnType<typeof totales>;
  archivo: ReturnType<typeof totales>;
  juntos: ReturnType<typeof totales>;
}

export function planear(aqui: DatosFinanzas, leido: Leido): Plan {
  const junta = juntar(aqui, leido.finanzas);
  return {
    deUna: sinTocar(aqui),
    junta,
    yaEstaTodo: !sinTocar(aqui) && !hayNuevo(junta) && junta.distintos === 0,
    aqui: totales(aqui),
    archivo: totales(leido.finanzas),
    juntos: totales(junta.datos),
  };
}

/** Cómo estaba todo antes de traer un archivo, para poder devolverse. */
export interface Antes {
  version: 1;
  fecha: string;
  modulos: IdModulo[];
  finanzas: DatosFinanzas | null;
}

export const antes = crearCajon<Antes | null>('antes', (crudo) => {
  const a = crudo as Partial<Antes> | undefined;
  if (!a || typeof a !== 'object' || typeof a.fecha !== 'string') return null;
  return {
    version: 1,
    fecha: a.fecha,
    modulos: Array.isArray(a.modulos) ? a.modulos.filter(esModulo) : [],
    finanzas: a.finanzas ? leerFinanzas(a.finanzas).datos : null,
  };
});

export async function traer(leido: Leido, modo: Modo): Promise<void> {
  await cambiarVarios(['finanzas', 'ajustes', 'antes'], (guardado) => {
    const f = finanzas.leer(guardado.finanzas);
    const a = leerAjustes(guardado.ajustes);
    const nada = sinTocar(f);
    const foto: Antes = { version: 1, fecha: new Date().toISOString(), modulos: a.modulos, finanzas: nada ? null : f };
    return {
      finanzas: modo === 'reemplazar' || nada ? leido.finanzas : juntar(f, leido.finanzas).datos,
      ajustes: leido.modulos.reduce(ponerModulo, a),
      antes: foto,
    };
  });
}

/** Vuelve a como estaba antes de traer el último archivo. */
export async function devolver(): Promise<void> {
  await cambiarVarios(['finanzas', 'ajustes', 'antes'], (guardado) => {
    const foto = antes.leer(guardado.antes);
    if (!foto) return {};
    return {
      finanzas: foto.finanzas ?? undefined,
      ajustes: { ...leerAjustes(guardado.ajustes), modulos: foto.modulos },
      antes: undefined,
    };
  });
}

/** Borra de verdad los datos de Finanzas, incluida la foto de «antes de traer». */
export async function borrarFinanzas(): Promise<void> {
  await cambiarVarios(['finanzas', 'antes'], () => ({ finanzas: undefined, antes: undefined }));
}

// ---------- Recordatorio ----------

/**
 * ¿Ya es hora de recordar la copia? Días que han pasado desde la última, 'nunca' si lleva
 * una semana sin hacer la primera, o null si todavía no hace falta.
 */
export function copiaAtrasada(a: Ajustes, cambio: string, hoy: string): number | 'nunca' | null {
  if (!cambio || cambio <= a.ultimaCopia) return null; // nada nuevo que perder
  const desde = a.ultimaCopia || a.desde;
  if (!desde) return null;
  const dias = diasEntre(isoDe(new Date(desde)), hoy);
  if (!a.ultimaCopia) return dias >= 7 ? 'nunca' : null;
  return dias >= 30 ? dias : null;
}
