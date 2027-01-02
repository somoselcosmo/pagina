import { ajustes, leerAjustes, leerNombre, ponerModulo, type Ajustes } from './ajustes';
import { cambiarVarios, crearCajon, DatosMasNuevos, useCajon } from './cajon';
import { objeto } from './crudo';
import { contestar } from './permiso';
import { diasEntre, isoDe } from './fechas';
import { esModulo, modulo, MODULOS, seUsa, sinNada, type DatosDe, type IdModulo, type LeidoDe, type Modulo } from '../modulos/catalogo';
import { sinPeso } from '../modulos/alimentacion/cuentas';
import { estaVacio, leerAvocado, tienePeso, VERSION_AVOCADO } from '../modulos/alimentacion/leer';
import type { DatosAlimentacion } from '../modulos/alimentacion/tipos';
import { enBlanco, juntarAprendido, leerAprendido, leerMensajeria, mensajeria, sinLoDe } from '../mensajeria/guardado';
import type { Ensenado } from '../mensajeria/tipos';
import { cosechaVacia, juntarCosecha, leerCosecha, sinLoDelModulo as cosechaSin, type DatosCosecha } from '../cosecha/guardado';
import { juntarPanal, leerPanal, panalVacio, sinLoDelModulo, type DatosPanal } from '../panal/guardado';
import type { Junto } from '../modulos/ficha';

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
export type DatosModulos = { [M in IdModulo]: DatosDe<M> };

/** Algo de cada módulo que cumpla. */
const deCada = <T>(de: (m: Modulo) => T, cuales: readonly Modulo[] = MODULOS) => Object.fromEntries(cuales.map((m) => [m.id, de(m)]));

export interface ArchivoCopia {
  formato: typeof FORMATO;
  version: typeof VERSION;
  creada: string;
  /** El de la persona, o '' */
  nombre: string;
  modulos: IdModulo[];
  /** null: no tenía nada anotado */
  datos: { [M in IdModulo]: DatosModulos[M] | null };
  /** Lo que se le enseñó a Mensajería, si hay */
  aprendido?: readonly Ensenado[];
  /** Lo que lleva Mi panal, si hay */
  panal?: DatosPanal;
  /** Los frascos de cada mes, si hay */
  cosecha?: DatosCosecha;
}

export const datosDeAqui = () => deCada((m) => m.cajon.valor()) as DatosModulos;
/** Lo mismo, al día en la pantalla. */
export const useDatosDeAqui = () => deCada((m) => useCajon(m.cajon)) as DatosModulos;

export function armarCopia(a: Ajustes, d: DatosModulos, ahora: string, aprendido: readonly Ensenado[] = [], panal?: DatosPanal, cosecha?: DatosCosecha): ArchivoCopia {
  return {
    formato: FORMATO,
    version: VERSION,
    creada: ahora,
    nombre: a.nombre,
    modulos: a.modulos,
    datos: deCada((m) => (m.vacio(d[m.id]) ? null : d[m.id])) as ArchivoCopia['datos'],
    ...(aprendido.length > 0 && { aprendido }),
    ...(panal && !panalVacio(panal) && { panal }),
    ...(cosecha && !cosechaVacia(cosecha) && { cosecha }),
  };
}

export const nombreCopia = (fecha: string, extension: 'json' | 'txt') => `copia-modulos-${fecha}.${extension}`;

// ---------- Leer un archivo ----------

/** Lo que trae el archivo. De cada módulo, null: no trae nada de ese, y al traer el archivo no se toca. */
export type Leido = {
  de: 'copia' | 'mis-finanzas' | 'avocado';
  /** Cuándo se hizo, si el archivo lo dice */
  creada: string;
  /** El de la persona, o '' si no lo trae */
  nombre: string;
  modulos: IdModulo[];
  /** Lo que se le enseñó a Mensajería */
  aprendido?: Ensenado[];
  /** Mi panal. Las copias de antes de la 0.30.0 no lo traen */
  panal?: DatosPanal;
  /** Los frascos. Las de antes de la 0.31.0 no los traen */
  cosecha?: DatosCosecha;
} & { [M in IdModulo]: LeidoDe<M> | null };

/** Los módulos de los que el archivo trae algo. */
export const loQueTrae = (leido: Leido) => MODULOS.filter((m) => leido[m.id]);
const NADA = () => deCada(() => null) as Record<IdModulo, null>;

/** El archivo no sirve; el mensaje le dice a la persona qué hacer. */
export class ArchivoNoSirve extends Error {}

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
      if (Number(x.version) > VERSION_AVOCADO) {
        throw new ArchivoNoSirve('Esa copia es de una versión de Avocado más nueva que esta app. Actualiza la app y vuelve a intentarlo.');
      }
      const a = leerAvocado(x);
      const danada = Object.values(a.descartados).some((n) => n > 0);
      if (estaVacio(a.datos) && !danada) throw new ArchivoNoSirve('Esa copia de Avocado no tiene nada anotado.');
      return { de: 'avocado', creada: fechaTexto(x.fecha), nombre: leerNombre(objeto(x.perfil).nombre), modulos: ['alimentacion'], ...NADA(), alimentacion: a };
    }
    if (x.formato === FORMATO) {
      if (Number(x.version) > VERSION) throw new DatosMasNuevos();
      const datos = (x.datos ?? {}) as Record<string, unknown>;
      // Trae un módulo que esta versión no conoce: si se abriera así, eso se perdería sin que nadie lo note.
      if (Object.entries(datos).some(([id, d]) => d && !esModulo(id))) throw new DatosMasNuevos();
      const leido = {
        de: 'copia',
        creada: fechaTexto(x.creada),
        nombre: leerNombre(x.nombre),
        modulos: Array.isArray(x.modulos) ? x.modulos.filter(esModulo) : [],
        aprendido: leerAprendido(x.aprendido),
        ...(x.panal !== undefined && { panal: leerPanal(x.panal) }),
        ...(x.cosecha !== undefined && { cosecha: leerCosecha(x.cosecha) }),
        ...deCada((m) => (datos[m.id] ? m.leer(datos[m.id]) : null)),
      } as Leido;
      if (!loQueTrae(leido).length) throw new ArchivoNoSirve('Esa copia no tiene nada anotado: se guardó antes de empezar.');
      return leido;
    }
    if (Array.isArray(x.movimientos)) {
      return { de: 'mis-finanzas', creada: '', nombre: '', modulos: ['finanzas'], ...NADA(), finanzas: modulo('finanzas').leer(x) as LeidoDe<'finanzas'> };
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
  peso: !!a && tienePeso(a.datos) && !a.datos.permisoPeso && !aqui.permisoPeso,
});

/** El archivo con el permiso puesto. Si la persona no dio el del peso, esos datos no se traen. */
export function conPermiso(leido: Leido, peso: boolean, ahora: string): Leido {
  if (!leido.alimentacion) return leido;
  const { datos, descartados } = leido.alimentacion;
  const d = { ...datos, permiso: datos.permiso || ahora };
  const conPeso = tienePeso(d) ? { ...d, permisoPeso: d.permisoPeso || ahora } : d;
  return { ...leido, alimentacion: { descartados, datos: peso ? conPeso : sinPeso(d) } };
}

// ---------- Traer lo que tiene ----------

export type Modo = 'juntar' | 'reemplazar';

/** Cómo quedaría un módulo con cada opción, para mostrarlo antes de guardar. */
export interface PlanModulo {
  m: Modulo;
  /** Aquí no hay nada todavía: se trae tal cual, sin preguntar cómo */
  deUna: boolean;
  junta: Junto<unknown>;
  /** El archivo no agrega nada que no esté ya */
  yaEstaTodo: boolean;
  aqui: unknown;
  archivo: unknown;
}

export interface Plan {
  /** Los módulos que trae el archivo */
  partes: PlanModulo[];
  /** Ninguno de esos tiene datos aquí */
  deUna: boolean;
  yaEstaTodo: boolean;
}

function planearModulo(m: Modulo, aqui: unknown, archivo: unknown): PlanModulo {
  const junta = m.juntar(aqui, archivo);
  const deUna = m.vacio(aqui);
  const hayNuevo = Object.values(junta.nuevos).some((n) => n > 0);
  return { m, deUna, junta, yaEstaTodo: !deUna && !hayNuevo && junta.distintos === 0, aqui, archivo };
}

export function planear(aqui: DatosModulos, leido: Leido): Plan {
  const partes = loQueTrae(leido).map((m) => planearModulo(m, aqui[m.id], leido[m.id]!.datos));
  return { partes, deUna: partes.every((p) => p.deUna), yaEstaTodo: partes.every((p) => p.yaEstaTodo) };
}

const quedaria = (m: Modulo, aqui: unknown, archivo: unknown, modo: Modo) =>
  modo === 'reemplazar' || m.vacio(aqui) ? (m.reemplazar?.(aqui, archivo) ?? archivo) : m.juntar(aqui, archivo).datos;

/** Cómo estaba todo antes de traer un archivo, para poder devolverse. */
export type Antes = {
  version: 1;
  fecha: string;
  /** No está en las fotos que tomó una versión que no lo pedía: ahí se deja el de ahora. */
  nombre?: string;
  modulos: IdModulo[];
  /** Lo que Mensajería sabía. Igual que el nombre, si no está se deja lo de ahora. */
  aprendido?: Ensenado[];
  /** Mi panal y los frascos, igual */
  panal?: DatosPanal;
  cosecha?: DatosCosecha;
  // Solo están los módulos que traía el archivo. null: no tenía nada anotado.
} & { [M in IdModulo]?: DatosDe<M> | null };

export const antes = crearCajon<Antes | null>('antes', (crudo) => {
  const a = crudo as Partial<Antes> | undefined;
  if (!a || typeof a !== 'object' || typeof a.fecha !== 'string') return null;
  return {
    version: 1,
    fecha: a.fecha,
    ...('nombre' in a && { nombre: leerNombre(a.nombre) }),
    modulos: Array.isArray(a.modulos) ? a.modulos.filter(seUsa) : [],
    ...('aprendido' in a && { aprendido: leerAprendido(a.aprendido) }),
    ...('panal' in a && { panal: leerPanal(a.panal) }),
    ...('cosecha' in a && { cosecha: leerCosecha(a.cosecha) }),
    ...deCada((m) => (a[m.id] ? m.leer(a[m.id]).datos : null), MODULOS.filter((m) => m.id in a)),
  };
});
/** Los módulos que hay en la foto. */
export const enLaFoto = (foto: Partial<Antes>) => MODULOS.filter((m) => foto[m.id] !== undefined);

/** Todo lo que cambia al traer un archivo o al devolverse. */
const TODO = () => [...MODULOS.map((m) => m.id), 'ajustes', 'mensajeria', 'panal', 'cosecha', 'antes'];

export async function traer(leido: Leido, modo: Modo): Promise<void> {
  await cambiarVarios(TODO(), (guardado) => {
    const a = leerAjustes(guardado.ajustes);
    const trae = loQueTrae(leido);
    const sabia = leerMensajeria(guardado.mensajeria);
    const habia = deCada((m) => m.cajon.leer(guardado[m.id]), trae);
    const foto = {
      version: 1,
      fecha: new Date().toISOString(),
      nombre: a.nombre,
      modulos: a.modulos,
      aprendido: sabia.aprendido,
      panal: leerPanal(guardado.panal),
      cosecha: leerCosecha(guardado.cosecha),
      ...deCada((m) => (sinNada(m, habia[m.id]) ? null : habia[m.id]), trae),
    };
    const queda = deCada((m) => quedaria(m, habia[m.id], leido[m.id]!.datos, modo), trae);
    // Si se juntan, el nombre que ya se escribió aquí manda, como todo lo demás.
    const nombre = modo === 'juntar' ? a.nombre || leido.nombre : leido.nombre || a.nombre;
    const aprendido = leido.aprendido ?? [];
    return {
      ...queda,
      ajustes: leido.modulos.reduce(ponerModulo, { ...a, nombre }),
      ...(aprendido.length > 0 && { mensajeria: modo === 'juntar' ? juntarAprendido(sabia, aprendido) : { ...sabia, aprendido } }),
      // Lo ganado se junta siempre: aunque lo demás se reemplace, aquí no se pierde una celda ni un frasco.
      ...(leido.panal && { panal: juntarPanal(leerPanal(guardado.panal), leido.panal) }),
      ...(leido.cosecha && { cosecha: juntarCosecha(leerCosecha(guardado.cosecha), leido.cosecha) }),
      antes: foto,
    };
  });
}

/** Lo mismo, cuando un módulo restaura una copia por su cuenta y no desde Ajustes. */
export async function tomarFoto(id: IdModulo): Promise<void> {
  const [{ nombre, modulos }, m] = [ajustes.valor(), modulo(id)];
  const d = m.cajon.valor();
  await antes.cambiar(() => ({ version: 1, fecha: new Date().toISOString(), nombre, modulos, [id]: m.vacio(d) ? null : d }));
}

/** Vuelve a como estaba antes de traer el último archivo. */
export async function devolver(): Promise<void> {
  await cambiarVarios(TODO(), (guardado) => {
    const foto = antes.leer(guardado.antes);
    if (!foto) return {};
    const a = leerAjustes(guardado.ajustes);
    return {
      ...deCada((m) => foto[m.id] ?? undefined, enLaFoto(foto)),
      ajustes: { ...a, nombre: foto.nombre ?? a.nombre, modulos: foto.modulos },
      ...(foto.aprendido && { mensajeria: { ...leerMensajeria(guardado.mensajeria), aprendido: foto.aprendido } }),
      ...(foto.panal && { panal: foto.panal }),
      ...(foto.cosecha && { cosecha: foto.cosecha }),
      antes: undefined,
    };
  });
}

// ---------- Borrar ----------

/** Borra de verdad los datos de un módulo, también los que estén en la foto de «antes de traer». */
export async function borrarDatos(id: IdModulo, deja?: (d: unknown) => unknown): Promise<void> {
  await cambiarVarios([id, 'antes', 'ajustes', 'mensajeria', 'panal', 'cosecha'], (guardado) => {
    const sinNombre = modulo(id).conNombre && { nombre: '' };
    const sabia = leerMensajeria(guardado.mensajeria);
    const sinEso = sinLoDe(sabia.aprendido, id);
    const queda = { [id]: deja?.(modulo(id).cajon.leer(guardado[id])), panal: sinLoDelModulo(leerPanal(guardado.panal), id), cosecha: cosechaSin(leerCosecha(guardado.cosecha), id), ...(sinEso.length < sabia.aprendido.length && { mensajeria: { ...sabia, aprendido: sinEso } }), ...(sinNombre && { ajustes: { ...leerAjustes(guardado.ajustes), ...sinNombre } }) };
    const foto = antes.leer(guardado.antes);
    if (!foto) return queda;
    const { [id]: _, ...resto } = foto;
    return { ...queda, antes: enLaFoto(resto as Partial<Antes>).length ? { ...resto, ...sinNombre, ...(foto.aprendido && { aprendido: sinLoDe(foto.aprendido, id) }), ...(foto.panal && { panal: sinLoDelModulo(foto.panal, id) }), ...(foto.cosecha && { cosecha: cosechaSin(foto.cosecha, id) }) } : undefined };
  });
}

/** Quita el permiso y borra lo que se anotó en los módulos de salud. Lo que no es de salud, como las recetas, se queda. */
export async function quitarPermiso(): Promise<void> {
  // Primero el permiso: si algo se corta en la mitad, ya no se puede anotar nada más.
  await contestar(false);
  for (const m of MODULOS.filter((x) => x.sensible)) await borrarDatos(m.id, m.sinPermiso);
  // A medio escribir en Mensajería puede haber algo de eso.
  await mensajeria.cambiar((d) => ({ ...d, borrador: enBlanco() }));
}

// ---------- Recordatorio ----------

/** Cuándo cambió por última vez algo que valga la pena guardar, o ''. */
export const ultimoCambio = (): string => MODULOS.reduce((c, m) => (!m.vacio(m.cajon.valor()) && m.cajon.cambio() > c ? m.cajon.cambio() : c), '');

/** Cada cuántos días se recuerda la copia, si hay algo nuevo que perder. */
const CADA = 7;

/**
 * ¿Ya es hora de recordar la copia? Días que han pasado desde la última, 'nunca' si lleva
 * una semana sin hacer la primera, o null si todavía no hace falta.
 */
export function copiaAtrasada(a: Ajustes, cambio: string, hoy: string): number | 'nunca' | null {
  if (!cambio || cambio <= a.ultimaCopia) return null; // nada nuevo que perder
  const desde = a.ultimaCopia || a.desde;
  if (!desde) return null;
  const dias = diasEntre(isoDe(new Date(desde)), hoy);
  if (dias < CADA) return null;
  return a.ultimaCopia ? dias : 'nunca';
}
