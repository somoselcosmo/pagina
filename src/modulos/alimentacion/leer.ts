import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto, type Suelto } from '../../base/crudo';
import { esFecha } from '../../base/fechas';
import { limpiar } from '../../base/formato';
import { cocinaVacia, leerCocina } from './cocina/leer';
import {
  dentro, LIMITES, type Alimento, type Cuerpo, type DatosAlimentacion, type Nutrientes, type PorDia, type Registro, type Suplemento,
} from './tipos';

/*
 * Convierte lo guardado, o una copia de Avocado, en datos seguros de usar. Las reglas son
 * las de Avocado, para que las cuentas den lo mismo. La diferencia: aquí se cuenta lo que
 * no se pudo leer, para decirlo en vez de callarlo.
 */

/** Cuántas cosas del archivo venían dañadas y se dejaron por fuera. */
export type Descartados = Record<'registros' | 'propios' | 'agua' | 'pesos' | 'suplementos' | 'recetas', number>;

export interface Leido {
  datos: DatosAlimentacion;
  descartados: Descartados;
}

const COMIDAS = ['desayuno', 'almuerzo', 'cena', 'snacks'] as const;
const ACTIVIDADES = ['sedentario', 'ligero', 'moderado', 'activo', 'muy_activo'] as const;
const OBJETIVOS = ['bajar', 'mantener', 'subir'] as const;

/** El valor, si es uno de los que se conocen. */
const unoDe = <T extends string>(x: unknown, opciones: readonly T[]): T | null => opciones.find((o) => o === x) ?? null;

/** Un número que existe y no es negativo; si no, null. */
const positivo = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null);

const redondear = (kg: number) => Math.round(kg * 10) / 10;

function leerNutrientes(x: Suelto): Nutrientes | null {
  const kcal = positivo(x.kcal);
  if (kcal === null) return null;
  return { kcal, proteinas: positivo(x.proteinas) ?? 0, carbohidratos: positivo(x.carbohidratos) ?? 0, grasas: positivo(x.grasas) ?? 0 };
}

function leerRegistro(crudo: unknown, idDe: ReturnType<typeof repartidorDeIds>): Registro | null {
  const x = objeto(crudo);
  const comida = unoDe(x.comida, COMIDAS);
  const nombre = limpiar(texto(x.nombre));
  const n = leerNutrientes(x);
  const [cantidad, gramos] = [numero(x.cantidad), numero(x.gramos)];
  if (!esFecha(x.fecha) || !comida || !nombre || !n || !(cantidad > 0) || !(gramos > 0)) return null;
  const porcion = limpiar(texto(x.porcion)) || 'g';
  return {
    id: idDe(x.id, `sin-id-${x.fecha}-${comida}-${nombre}-${gramos}`),
    fecha: x.fecha, comida, alimentoId: texto(x.alimentoId), nombre, porcion, cantidad, gramos, ...n,
  };
}

/**
 * Entre la 0.2 y la 0.5 las categorías se llamaban de otra forma: aquí vuelven a su nombre en Avocado.
 * Las que no están ya son de Avocado, o quedan ahí en «Creados por ti».
 */
const CATEGORIA_DE_ANTES: Record<string, string> = {
  '': 'Creados por ti',
  Platos: 'Platos típicos',
  Sopas: 'Platos típicos',
  'Arepas, amasijos y fritos': 'Cereales y panes',
  'Arroz, pan y cereales': 'Cereales y panes',
  'Papa, yuca y plátano': 'Tubérculos y plátano',
  'Fríjoles y granos': 'Granos',
  'Carnes y huevos': 'Carnes, huevos y pescado',
  'Pescados y mariscos': 'Carnes, huevos y pescado',
  'Leche y quesos': 'Lácteos',
  'Jugos y bebidas': 'Bebidas',
  'Proteína y batidos': 'Suplementos',
  Mecato: 'Mecato y paquetes',
  'Dulces y postres': 'Grasas, salsas y dulces',
  'Maní y semillas': 'Maní y frutos secos',
  'Aceites y salsas': 'Grasas, salsas y dulces',
};

function leerPropio(crudo: unknown, idDe: ReturnType<typeof repartidorDeIds>): Alimento | null {
  const x = objeto(crudo);
  const nombre = limpiar(texto(x.nombre));
  const n = leerNutrientes(x);
  if (!nombre || !n) return null;
  const porciones = lista(x.porciones).flatMap((p) => {
    const { nombre: cual, gramos } = objeto(p);
    return numero(gramos) > 0 ? [{ nombre: limpiar(texto(cual)) || 'porción', gramos: numero(gramos) }] : [];
  });
  // Avocado cuenta con que haya al menos una.
  if (!porciones.length) porciones.push({ nombre: 'porción', gramos: 100 });
  const categoria = texto(x.categoria);
  return { id: idDe(x.id, `sin-id-${nombre}`), nombre, categoria: Object.hasOwn(CATEGORIA_DE_ANTES, categoria) ? CATEGORIA_DE_ANTES[categoria] : categoria, ...n, porciones, propio: true };
}

/** Deja los días que sirven. `leer` devuelve el dato arreglado, o null para dejarlo por fuera. */
function porDia<T>(crudo: unknown, leer: (v: unknown) => T | null, alDescartar: () => void = () => {}): PorDia<T> {
  const dias: PorDia<T> = {};
  for (const [fecha, v] of Object.entries(objeto(crudo))) {
    const x = esFecha(fecha) ? leer(v) : null;
    if (x === null) alDescartar();
    else dias[fecha] = x;
  }
  return dias;
}

const leerMl = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
const leerKg = (v: unknown) => (typeof v === 'number' && dentro(v, LIMITES.pesoKg) ? redondear(v) : null);
const leerIds = (v: unknown) => {
  const ids = [...new Set(lista(v).filter((id): id is string => typeof id === 'string' && id !== ''))];
  return ids.length ? ids : null;
};

function leerSuplementos(crudo: unknown, alDescartar: () => void): Suplemento[] {
  const vistos = new Set<string>();
  const buenos: Suplemento[] = [];
  for (const s of lista(crudo)) {
    const { id, nombre, cantidad } = objeto(s);
    const cual = limpiar(texto(nombre));
    // Sin id no se sabe qué marcas son suyas.
    if (typeof id !== 'string' || !id || vistos.has(id) || !cual) {
      alDescartar();
      continue;
    }
    vistos.add(id);
    buenos.push({ id, nombre: cual, cantidad: limpiar(texto(cantidad)) });
  }
  return buenos;
}

/** Lo que necesita la fórmula. Si falta algo, no hay cálculo posible: null. */
function leerCuerpo(crudo: unknown): Cuerpo | null {
  const x = objeto(crudo);
  const sexo = unoDe(x.sexo, ['hombre', 'mujer'] as const);
  const actividad = unoDe(x.actividad, ACTIVIDADES);
  const objetivo = unoDe(x.objetivo, OBJETIVOS);
  const [alturaCm, pesoKg] = [numero(x.alturaCm), numero(x.pesoKg)];
  if (!sexo || !actividad || !objetivo || !esFecha(x.nacimiento)) return null;
  if (!dentro(alturaCm, LIMITES.alturaCm) || !dentro(pesoKg, LIMITES.pesoKg)) return null;
  const ritmo = x.ritmo === 'rapido' ? 'rapido' : 'despacio';
  return { sexo, nacimiento: x.nacimiento, alturaCm, pesoKg: redondear(pesoKg), actividad, objetivo, ritmo };
}

const enLimites = (x: unknown, limites: readonly [number, number]) => (typeof x === 'number' && dentro(x, limites) ? Math.round(x) : null);

/** Lo que tienen igual los datos de esta app y las copias de Avocado. */
function leerDiario(d: Suelto, propios: unknown) {
  const descartados: Descartados = { registros: 0, propios: 0, agua: 0, pesos: 0, suplementos: 0, recetas: 0 };
  const contar = (cual: keyof Descartados) => () => void descartados[cual]++;
  /** Lee uno por uno; lo que no sirve se cuenta. */
  const cada = <T>(crudos: unknown, cual: keyof Descartados, leer: (x: unknown) => T | null): T[] =>
    lista(crudos).flatMap((x) => {
      const y = leer(x);
      if (y === null) descartados[cual]++;
      return y === null ? [] : [y];
    });

  const idRegistro = repartidorDeIds();
  const idPropio = repartidorDeIds();
  return {
    descartados,
    diario: {
      registros: cada(d.registros, 'registros', (x) => leerRegistro(x, idRegistro)),
      propios: cada(propios, 'propios', (x) => leerPropio(x, idPropio)),
      agua: porDia(d.agua, leerMl, contar('agua')),
      pesos: porDia(d.pesos, leerKg, contar('pesos')),
      suplementos: leerSuplementos(d.suplementos, contar('suplementos')),
      tomas: porDia(d.tomas, leerIds),
    },
  };
}

export function leerAlimentacion(crudo: unknown): Leido {
  const d = objeto(crudo);
  if (numero(d.version) > 2) throw new DatosMasNuevos();
  const { diario, descartados } = leerDiario(d, d.propios);
  return {
    datos: {
      version: 2,
      permiso: texto(d.permiso),
      permisoPeso: texto(d.permisoPeso),
      cuerpo: leerCuerpo(d.cuerpo),
      metaKcal: enLimites(d.metaKcal, LIMITES.metaKcal),
      nivelVisto: esFecha(d.nivelVisto) ? d.nivelVisto : '',
      planVisto: texto(d.planVisto).slice(0, 20),
      porSembrar: d.porSembrar === true,
      metaAguaMl: leerMl(d.metaAguaMl),
      ...diario,
      cocina: leerCocina(d.cocina, () => void descartados.recetas++),
    },
    descartados,
  };
}

// ---------- Copias de Avocado ----------

/** Las versiones de copia que hizo Avocado hasta hoy. */
export const VERSION_AVOCADO = 4;

/**
 * Lee una copia de Avocado. La versión 1 solo traía el perfil, la 2 no traía agua y la 3 no
 * traía pesos ni suplementos: lo que falta queda vacío. El nombre de la persona va aparte, en los ajustes de la app (src/base/copia.ts).
 */
export function leerAvocado(crudo: unknown): Leido {
  const d = objeto(crudo);
  const perfil = objeto(d.perfil);
  const { diario, descartados } = leerDiario(d, d.alimentosPropios);
  return {
    datos: {
      version: 2,
      permiso: '',
      permisoPeso: '',
      cuerpo: leerCuerpo(perfil),
      metaKcal: enLimites(perfil.metaManualKcal, LIMITES.metaKcal),
      nivelVisto: '',
      planVisto: '',
      porSembrar: false,
      metaAguaMl: leerMl(perfil.metaAguaMl),
      ...diario,
      cocina: leerCocina(undefined),
    },
    descartados,
  };
}

/** No hay nada en lo de Avocado (aunque ya haya aceptado guardar sus datos). */
export const sinDiario = (d: DatosAlimentacion) =>
  !d.registros.length && !d.propios.length && !d.suplementos.length && !d.cuerpo && !d.metaKcal && !d.metaAguaMl &&
  [d.agua, d.pesos, d.tomas].every((x) => Object.keys(x).length === 0);
/** Ni en Cocina. */
export const estaVacio = (d: DatosAlimentacion) => sinDiario(d) && cocinaVacia(d.cocina);

/** Hay algo de lo que pide el permiso aparte: el peso y lo demás del cuerpo. */
export const tienePeso = (d: DatosAlimentacion) => !!d.cuerpo || Object.keys(d.pesos).length > 0;
