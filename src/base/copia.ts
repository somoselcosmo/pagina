import { leerAjustes, leerNombre, ponerModulo, type Ajustes } from './ajustes';
import { cambiarVarios, crearCajon, DatosMasNuevos, useCajon } from './cajon';
import { objeto } from './crudo';
import { diasEntre, isoDe } from './fechas';
import { esModulo, type IdModulo } from '../modulos/catalogo';
import { sinPeso } from '../modulos/alimentacion/cambios';
import * as cuentasA from '../modulos/alimentacion/cuentas';
import { alimentacion } from '../modulos/alimentacion/datos';
import * as juntarA from '../modulos/alimentacion/juntar';
import * as leerA from '../modulos/alimentacion/leer';
import type { DatosAlimentacion } from '../modulos/alimentacion/tipos';
import * as cuentasF from '../modulos/finanzas/cuentas';
import { finanzas } from '../modulos/finanzas/datos';
import * as juntarF from '../modulos/finanzas/juntar';
import * as leerF from '../modulos/finanzas/leer';
import type { DatosFinanzas } from '../modulos/finanzas/tipos';

/*
 * La copia de seguridad: un solo archivo con los datos de todos los módulos. Es también el
 * puente para traer lo que hay en Mis Finanzas y en Avocado, porque cada página guarda sus
 * datos aparte y la única forma de pasarlos es con un archivo.
 */

/** Marca del archivo. No lleva el nombre de la app, porque ese va a cambiar. */
const FORMATO = 'copia-de-modulos';
/** La 1 solo traía Finanzas. Se siguen abriendo las dos. */
const VERSION = 2;

/** Los datos de cada módulo. */
export interface DatosModulos {
  finanzas: DatosFinanzas;
  alimentacion: DatosAlimentacion;
}

export interface ArchivoCopia {
  formato: typeof FORMATO;
  version: typeof VERSION;
  creada: string;
  /** El de la persona, o '' */
  nombre: string;
  modulos: IdModulo[];
  /** null: no tenía nada anotado */
  datos: { [M in IdModulo]: DatosModulos[M] | null };
}

export const datosDeAqui = (): DatosModulos => ({ finanzas: finanzas.valor(), alimentacion: alimentacion.valor() });
/** Lo mismo, al día en la pantalla. */
export const useDatosDeAqui = (): DatosModulos => ({ finanzas: useCajon(finanzas), alimentacion: useCajon(alimentacion) });

export function armarCopia(a: Ajustes, d: DatosModulos, ahora: string): ArchivoCopia {
  return {
    formato: FORMATO,
    version: VERSION,
    creada: ahora,
    nombre: a.nombre,
    modulos: a.modulos,
    datos: { finanzas: leerF.sinTocar(d.finanzas) ? null : d.finanzas, alimentacion: leerA.estaVacio(d.alimentacion) ? null : d.alimentacion },
  };
}

export const nombreCopia = (fecha: string, extension: 'json' | 'txt') => `copia-modulos-${fecha}.${extension}`;

// ---------- Leer un archivo ----------

export interface Leido {
  de: 'copia' | 'mis-finanzas' | 'avocado';
  /** Cuándo se hizo, si el archivo lo dice */
  creada: string;
  /** El de la persona, o '' si no lo trae */
  nombre: string;
  modulos: IdModulo[];
  /** Lo que trae de cada módulo. null: no trae nada de ese, y al traer el archivo no se toca. */
  finanzas: ReturnType<typeof leerF.leerFinanzas> | null;
  alimentacion: leerA.Leido | null;
}

/** El archivo no sirve; el mensaje le dice a la persona qué hacer. */
export class ArchivoNoSirve extends Error {}

export const MAX_ARCHIVO = 40 * 1024 * 1024;

const fechaTexto = (x: unknown) => (typeof x === 'string' ? x : '');

export function leerArchivo(texto: string): Leido {
  if (!texto.trim()) throw new ArchivoNoSirve('El archivo está vacío. Saca la copia otra vez y vuelve a escogerla.');
  let x: Record<string, unknown>;
  try {
    x = JSON.parse(texto.replace(/^\ufeff/, ''));
  } catch {
    throw new ArchivoNoSirve('Ese archivo no es una copia, o quedó incompleto. Busca uno que termine en .json.');
  }
  if (!x || typeof x !== 'object') throw new ArchivoNoSirve('Ese archivo no es una copia. Busca uno que termine en .json.');
  try {
    if (x.app === 'avocado') {
      if (Number(x.version) > leerA.VERSION_AVOCADO) {
        throw new ArchivoNoSirve('Esa copia es de una versión de Avocado más nueva que esta app. Actualiza la app y vuelve a intentarlo.');
      }
      const a = leerA.leerAvocado(x);
      const danada = Object.values(a.descartados).some((n) => n > 0);
      if (leerA.estaVacio(a.datos) && !danada) throw new ArchivoNoSirve('Esa copia de Avocado no tiene nada anotado.');
      return { de: 'avocado', creada: fechaTexto(x.fecha), nombre: leerNombre(objeto(x.perfil).nombre), modulos: ['alimentacion'], finanzas: null, alimentacion: a };
    }
    if (x.formato === FORMATO) {
      if (Number(x.version) > VERSION) throw new DatosMasNuevos();
      const datos = (x.datos ?? {}) as Record<string, unknown>;
      const leido: Leido = {
        de: 'copia',
        creada: fechaTexto(x.creada),
        nombre: leerNombre(x.nombre),
        modulos: Array.isArray(x.modulos) ? x.modulos.filter(esModulo) : [],
        finanzas: datos.finanzas ? leerF.leerFinanzas(datos.finanzas) : null,
        alimentacion: datos.alimentacion ? leerA.leerAlimentacion(datos.alimentacion) : null,
      };
      if (!leido.finanzas && !leido.alimentacion) throw new ArchivoNoSirve('Esa copia no tiene nada anotado: se guardó antes de empezar.');
      return leido;
    }
    if (Array.isArray(x.movimientos)) {
      return { de: 'mis-finanzas', creada: '', nombre: '', modulos: ['finanzas'], finanzas: leerF.leerFinanzas(x), alimentacion: null };
    }
  } catch (e) {
    if (e instanceof DatosMasNuevos) throw new ArchivoNoSirve('Esa copia la hizo una versión más nueva de la app. Actualiza la app y vuelve a intentarlo.');
    throw e;
  }
  throw new ArchivoNoSirve('Ese archivo no parece una copia de esta app, de Mis Finanzas ni de Avocado.');
}

// ---------- El permiso para los datos de salud ----------

/** Lo que hay que preguntar antes de guardar lo que trae el archivo. */
export const faltaPermiso = (aqui: DatosAlimentacion, { alimentacion: a }: Leido) => ({
  comida: !!a && !a.datos.permiso && !aqui.permiso,
  peso: !!a && leerA.tienePeso(a.datos) && !a.datos.permisoPeso && !aqui.permisoPeso,
});

/** El archivo con el permiso puesto. Si la persona no dio el del peso, esos datos no se traen. */
export function conPermiso(leido: Leido, peso: boolean, ahora: string, hoy: string): Leido {
  if (!leido.alimentacion) return leido;
  const { datos, descartados } = leido.alimentacion;
  const d = { ...datos, permiso: datos.permiso || ahora };
  const conPeso = leerA.tienePeso(d) ? { ...d, permisoPeso: d.permisoPeso || ahora } : d;
  return { ...leido, alimentacion: { descartados, datos: peso ? conPeso : sinPeso(d, hoy) } };
}

// ---------- Traer lo que tiene ----------

export type Modo = 'juntar' | 'reemplazar';

/** Lo que la copia necesita saber de cada módulo. */
interface Piezas<D, J extends { datos: D; distintos: number }, T> {
  vacio: (d: D) => boolean;
  juntar: (aqui: D, archivo: D) => J;
  hayNuevo: (j: J) => boolean;
  reemplazar: (aqui: D, archivo: D) => D;
  totales: (d: D) => T;
}

const FINANZAS: Piezas<DatosFinanzas, juntarF.Junta, cuentasF.Totales> = {
  vacio: leerF.sinTocar,
  juntar: juntarF.juntar,
  hayNuevo: juntarF.hayNuevo,
  reemplazar: (_, archivo) => archivo,
  totales: cuentasF.totales,
};
const ALIMENTACION: Piezas<DatosAlimentacion, juntarA.Junta, cuentasA.Totales> = {
  vacio: leerA.estaVacio,
  juntar: juntarA.juntar,
  hayNuevo: juntarA.hayNuevo,
  // El permiso que ya se dio aquí sigue valiendo.
  reemplazar: (aqui, archivo) => ({ ...archivo, permiso: archivo.permiso || aqui.permiso, permisoPeso: archivo.permisoPeso || aqui.permisoPeso }),
  totales: cuentasA.totales,
};

/** Cómo quedaría un módulo con cada opción, para mostrarlo antes de guardar. */
interface PlanModulo<J, T> {
  /** Aquí no hay nada todavía: se trae tal cual, sin preguntar cómo */
  deUna: boolean;
  junta: J;
  /** El archivo no agrega nada que no esté ya */
  yaEstaTodo: boolean;
  aqui: T;
  archivo: T;
  juntos: T;
}

export interface Plan {
  finanzas: PlanModulo<juntarF.Junta, cuentasF.Totales> | null;
  alimentacion: PlanModulo<juntarA.Junta, cuentasA.Totales> | null;
  /** Ningún módulo de los del archivo tiene datos aquí */
  deUna: boolean;
  yaEstaTodo: boolean;
}

function planearModulo<D, J extends { datos: D; distintos: number }, T>(m: Piezas<D, J, T>, aqui: D, archivo: D): PlanModulo<J, T> {
  const junta = m.juntar(aqui, archivo);
  const deUna = m.vacio(aqui);
  return {
    deUna,
    junta,
    yaEstaTodo: !deUna && !m.hayNuevo(junta) && junta.distintos === 0,
    aqui: m.totales(aqui),
    archivo: m.totales(archivo),
    juntos: m.totales(junta.datos),
  };
}

export function planear(aqui: DatosModulos, leido: Leido): Plan {
  const f = leido.finanzas && planearModulo(FINANZAS, aqui.finanzas, leido.finanzas.datos);
  const a = leido.alimentacion && planearModulo(ALIMENTACION, aqui.alimentacion, leido.alimentacion.datos);
  const partes = [f, a].filter((p) => p !== null);
  return { finanzas: f, alimentacion: a, deUna: partes.every((p) => p.deUna), yaEstaTodo: partes.every((p) => p.yaEstaTodo) };
}

const quedaria = <D, J extends { datos: D; distintos: number }, T>(m: Piezas<D, J, T>, aqui: D, archivo: D, modo: Modo): D =>
  modo === 'reemplazar' || m.vacio(aqui) ? m.reemplazar(aqui, archivo) : m.juntar(aqui, archivo).datos;

/** Cómo estaba todo antes de traer un archivo, para poder devolverse. */
export interface Antes {
  version: 1;
  fecha: string;
  /** No está en las fotos que tomó una versión que no lo pedía: ahí se deja el de ahora. */
  nombre?: string;
  modulos: IdModulo[];
  /** Solo están los módulos que traía el archivo. null: no tenía nada anotado. */
  finanzas?: DatosFinanzas | null;
  alimentacion?: DatosAlimentacion | null;
}

export const antes = crearCajon<Antes | null>('antes', (crudo) => {
  const a = crudo as Partial<Antes> | undefined;
  if (!a || typeof a !== 'object' || typeof a.fecha !== 'string') return null;
  return {
    version: 1,
    fecha: a.fecha,
    ...('nombre' in a && { nombre: leerNombre(a.nombre) }),
    modulos: Array.isArray(a.modulos) ? a.modulos.filter(esModulo) : [],
    ...('finanzas' in a && { finanzas: a.finanzas ? leerF.leerFinanzas(a.finanzas).datos : null }),
    ...('alimentacion' in a && { alimentacion: a.alimentacion ? leerA.leerAlimentacion(a.alimentacion).datos : null }),
  };
});

export async function traer(leido: Leido, modo: Modo): Promise<void> {
  await cambiarVarios(['finanzas', 'alimentacion', 'ajustes', 'antes'], (guardado) => {
    const a = leerAjustes(guardado.ajustes);
    const foto: Antes = { version: 1, fecha: new Date().toISOString(), nombre: a.nombre, modulos: a.modulos };
    const queda: Record<string, unknown> = {};
    if (leido.finanzas) {
      const f = finanzas.leer(guardado.finanzas);
      foto.finanzas = FINANZAS.vacio(f) ? null : f;
      queda.finanzas = quedaria(FINANZAS, f, leido.finanzas.datos, modo);
    }
    if (leido.alimentacion) {
      const d = alimentacion.leer(guardado.alimentacion);
      foto.alimentacion = ALIMENTACION.vacio(d) && !d.permiso ? null : d;
      queda.alimentacion = quedaria(ALIMENTACION, d, leido.alimentacion.datos, modo);
    }
    // Si se juntan, el nombre que ya se escribió aquí manda, como todo lo demás.
    const nombre = modo === 'juntar' ? a.nombre || leido.nombre : leido.nombre || a.nombre;
    return { ...queda, ajustes: leido.modulos.reduce(ponerModulo, { ...a, nombre }), antes: foto };
  });
}

/** Vuelve a como estaba antes de traer el último archivo. */
export async function devolver(): Promise<void> {
  await cambiarVarios(['finanzas', 'alimentacion', 'ajustes', 'antes'], (guardado) => {
    const foto = antes.leer(guardado.antes);
    if (!foto) return {};
    const a = leerAjustes(guardado.ajustes);
    return {
      ...(foto.finanzas !== undefined && { finanzas: foto.finanzas ?? undefined }),
      ...(foto.alimentacion !== undefined && { alimentacion: foto.alimentacion ?? undefined }),
      ajustes: { ...a, nombre: foto.nombre ?? a.nombre, modulos: foto.modulos },
      antes: undefined,
    };
  });
}

// ---------- Borrar ----------

/** Borra de verdad los datos de un módulo, también los que estén en la foto de «antes de traer». */
export async function borrarDatos(id: IdModulo): Promise<void> {
  await cambiarVarios([id, 'antes', 'ajustes'], (guardado) => {
    // El nombre se escribe en Alimentación: se va con lo demás.
    const sinNombre = id === 'alimentacion' && { nombre: '' };
    const queda = { [id]: undefined, ...(sinNombre && { ajustes: { ...leerAjustes(guardado.ajustes), ...sinNombre } }) };
    const foto = antes.leer(guardado.antes);
    if (!foto) return queda;
    const { [id]: _, ...resto } = foto;
    return { ...queda, antes: 'finanzas' in resto || 'alimentacion' in resto ? { ...resto, ...sinNombre } : undefined };
  });
}

/** Borra el peso y lo demás del cuerpo, sin tocar el diario. También de la foto. */
export async function borrarPeso(hoy: string): Promise<void> {
  await cambiarVarios(['alimentacion', 'antes'], (guardado) => {
    const foto = antes.leer(guardado.antes);
    return {
      alimentacion: sinPeso(alimentacion.leer(guardado.alimentacion), hoy),
      ...(foto?.alimentacion && { antes: { ...foto, alimentacion: sinPeso(foto.alimentacion, hoy) } }),
    };
  });
}

// ---------- Recordatorio ----------

/** Cuándo cambió por última vez algo que valga la pena guardar, o ''. */
export const ultimoCambio = (): string => {
  const [f, a] = [finanzas.cambio(), leerA.estaVacio(alimentacion.valor()) ? '' : alimentacion.cambio()];
  return f > a ? f : a;
};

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
