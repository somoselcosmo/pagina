import { crearCajon, DatosMasNuevos } from '../base/cajon';
import { lista, numero, objeto, texto } from '../base/crudo';
import { esFecha, sumarMeses } from '../base/fechas';
import { limpiar } from '../base/formato';
import { esModulo, type IdModulo } from '../modulos/catalogo';

/*
 * Lo que la cosecha guarda en el celular. Mientras un mes no se guarde en su frasco, todo se calcula con lo que hay anotado.
 * Al guardarlo queda una foto: así, el frasco cuenta lo mismo aunque después se borre algo. La plata nunca entra en la foto.
 */

/** Cómo le fue a una semilla: dio flor, creció algo o no se dio */
export type Como = 'flor' | 'crece' | 'no';
export const SEMILLAS = ['cocinar', 'moverme', 'leer', 'habitos', 'casa', 'gastos'] as const;
export type IdSemilla = (typeof SEMILLAS)[number];

/** Lo que se siembra al guardar un mes, para el que sigue */
export interface Semilla {
  /** '' si es de la persona: esa no se puede contar, y ella dice cómo le fue */
  id: IdSemilla | '';
  texto: string;
  /** Cuántas veces en el mes. 0 si es de la persona */
  meta: number;
  /** Cuántas habían sido el mes en que se sembró */
  antes: number;
  /** '' mientras no se sepa */
  fue: Como | '';
}

export const PARES = ['mover-cielo', 'cocina-cielo', 'habitos-cielo', 'cocina-restaurantes', 'cocina-habitos'] as const;
export type Par = (typeof PARES)[number];
/** Días de un lado y, de esos, en cuántos pasó lo otro */
export type Lado = readonly [dias: number, si: number];
export interface Corazonada {
  par: Par;
  /** El primer mes es una pregunta. Si en el que sigue no se ve claro, espera uno más, y ahí se acaba */
  es: 'pregunta' | 'espera' | 'confirmada' | 'casualidad';
  con: Lado;
  sin: Lado;
}

/** De qué es cada cosa que hizo distinto al mes. Sirve para no contar lo mismo dos meses seguidos */
export interface Distinto {
  de: IdModulo;
  clase: string;
  /** Lo que se dibuja: «plato:ajiaco», «libro», «flor»… */
  dibujo: string;
  titulo: string;
  dato: string;
}
export interface Nombre {
  nombre: string;
  /** De qué módulo salió, o '' */
  de: IdModulo | '';
  porque: string;
}

export interface Foto {
  /** Los días anotados en cada módulo, del que más al que menos. Vacía, si después se borraron: queda la miel */
  capas: { id: IdModulo; dias: number }[];
  nombres: Nombre[];
  distinto: Distinto[];
  /** Lo que no cupo: «cocinaste 9 platos distintos» */
  tambien: { de: IdModulo; dice: string }[];
  cora: Corazonada | null;
}

export interface Frasco {
  /** '2026-12' */
  mes: string;
  /** El día en que se guardó, o '' si solo se le ha escrito algo */
  guardado: string;
  /** El que se escogió, o '' para el primero que propone la app */
  nombre: string;
  frase: string;
  semilla: Semilla | null;
  foto: Foto | null;
  /** Ya volvió, al año */
  revisto: boolean;
}

export interface DatosCosecha {
  version: 1;
  /** Si la corazonada mira el cielo de Ánimo. '' es que sí: solo deja de mirarlo si la persona lo apaga */
  cielo: '' | 'si' | 'no';
  /** Uno por mes, del más viejo al más nuevo */
  frascos: Frasco[];
}

export const LARGO = { nombre: 30, frase: 70, semilla: 34 };

const recortar = (x: unknown, largo: number) => (typeof x === 'string' ? limpiar(limpiar(x).slice(0, largo)) : '');
const uno = <T extends string>(x: unknown, de: readonly T[]): T | '' => (de.includes(x as T) ? (x as T) : '');
const entero = (x: unknown, max = 999) => Math.min(max, Math.max(0, Math.round(numero(x))));
export const esMes = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x);

function leerSemilla(crudo: unknown): Semilla | null {
  const s = objeto(crudo);
  const suyo = recortar(s.texto, LARGO.semilla);
  if (!suyo) return null;
  const id = uno(s.id, SEMILLAS);
  return { id, texto: suyo, meta: id ? Math.max(1, entero(s.meta)) : 0, antes: id ? entero(s.antes) : 0, fue: uno(s.fue, ['flor', 'crece', 'no']) };
}

/** Hasta dos meses: la última vez se miran juntos. */
const leerLado = (x: unknown): Lado => {
  const dias = entero(lista(x)[0], 62);
  return [dias, Math.min(dias, entero(lista(x)[1], 62))];
};
function leerCora(crudo: unknown): Corazonada | null {
  const c = objeto(crudo);
  const [par, es] = [uno(c.par, PARES), uno(c.es, ['pregunta', 'espera', 'confirmada', 'casualidad'] as const)];
  return par && es ? { par, es, con: leerLado(c.con), sin: leerLado(c.sin) } : null;
}

function leerFoto(crudo: unknown): Foto | null {
  const f = objeto(crudo);
  const capas = lista(f.capas).flatMap((x) => {
    const { id, dias } = objeto(x);
    return esModulo(id) && entero(dias, 31) ? [{ id, dias: entero(dias, 31) }] : [];
  });
  if (!Array.isArray(f.capas)) return null;
  return {
    capas,
    nombres: lista(f.nombres).flatMap((x) => {
      const nombre = recortar(objeto(x).nombre, 60);
      const de = objeto(x).de;
      return nombre ? [{ nombre, de: esModulo(de) ? de : ('' as const), porque: recortar(objeto(x).porque, 120) }] : [];
    }),
    distinto: lista(f.distinto).slice(0, 3).flatMap((x) => {
      const { de, clase, dibujo, titulo, dato } = objeto(x);
      return esModulo(de) ? [{ de, clase: texto(clase), dibujo: texto(dibujo), titulo: recortar(titulo, 60), dato: recortar(dato, 100) }] : [];
    }),
    tambien: lista(f.tambien).flatMap((x) => {
      const { de, dice } = objeto(x);
      return esModulo(de) && recortar(dice, 100) ? [{ de, dice: recortar(dice, 100) }] : [];
    }),
    cora: leerCora(f.cora),
  };
}

export function leerCosecha(crudo: unknown): DatosCosecha {
  const d = objeto(crudo);
  if (Number(d.version) > 1) throw new DatosMasNuevos();
  const frascos = new Map<string, Frasco>();
  for (const x of lista(d.frascos)) {
    const f = objeto(x);
    if (!esMes(f.mes) || frascos.has(f.mes)) continue;
    const foto = leerFoto(f.foto);
    frascos.set(f.mes, {
      mes: f.mes,
      // Sin la foto no hay frasco que mostrar: se vuelve a calcular.
      guardado: foto && esFecha(f.guardado) ? f.guardado : '',
      nombre: recortar(f.nombre, LARGO.nombre),
      frase: recortar(f.frase, LARGO.frase),
      semilla: leerSemilla(f.semilla),
      foto,
      revisto: f.revisto === true,
    });
  }
  return { version: 1, cielo: uno(d.cielo, ['si', 'no']), frascos: [...frascos.values()].sort((a, b) => a.mes.localeCompare(b.mes)) };
}

export const cosecha = crearCajon('cosecha', leerCosecha);
export const cosechaVacia = (d: DatosCosecha) => !d.frascos.length && !d.cielo;

export const frascoDe = (d: DatosCosecha, mes: string): Frasco | undefined => d.frascos.find((f) => f.mes === mes);
/** Lo que se sembró para ese mes: va en el frasco del anterior. */
export const semillaPara = (d: DatosCosecha, mes: string): Semilla | null => {
  const f = frascoDe(d, sumarMeses(mes, -1));
  return f?.guardado ? f.semilla : null;
};

/** Cambia el frasco de un mes. Si no estaba, lo pone. */
export function conFrasco(d: DatosCosecha, mes: string, cambio: Partial<Omit<Frasco, 'mes'>>): DatosCosecha {
  const f = { mes, guardado: '', nombre: '', frase: '', semilla: null, foto: null, revisto: false, ...frascoDe(d, mes), ...cambio };
  return { ...d, frascos: [...d.frascos.filter((x) => x.mes !== mes), f].sort((a, b) => a.mes.localeCompare(b.mes)) };
}

/** Lo de aquí con lo de una copia. De cada mes queda el que esté guardado y, si son los dos, el de aquí con lo que le falte. */
export function juntarCosecha(a: DatosCosecha, b: DatosCosecha): DatosCosecha {
  let queda: DatosCosecha = { ...a, cielo: a.cielo || b.cielo };
  for (const suyo of b.frascos) {
    const mio = frascoDe(a, suyo.mes);
    const [gana, otro] = mio && (mio.guardado || !suyo.guardado) ? [mio, suyo] : [suyo, mio];
    queda = conFrasco(queda, suyo.mes, { ...gana, nombre: gana.nombre || otro?.nombre || '', frase: gana.frase || otro?.frase || '', semilla: gana.semilla ?? otro?.semilla ?? null, revisto: gana.revisto || !!otro?.revisto });
  }
  return queda;
}

/** De qué módulos sale cada corazonada. */
export const DE_QUIEN: Record<Par, readonly IdModulo[]> = {
  'mover-cielo': ['salud', 'animo'],
  'cocina-cielo': ['alimentacion', 'animo'],
  'habitos-cielo': ['habitos', 'animo'],
  'cocina-restaurantes': ['alimentacion', 'finanzas'],
  'cocina-habitos': ['alimentacion', 'habitos'],
};
const sinCora = (d: DatosCosecha, id: IdModulo): Frasco[] => d.frascos.map((f) => (f.foto?.cora && DE_QUIEN[f.foto.cora.par].includes(id) ? { ...f, foto: { ...f.foto, cora: null } } : f));

/** Al borrar los datos de un módulo se va lo que los frascos contaban de él. Lo que la persona escribió se queda. */
export function sinLoDelModulo(d: DatosCosecha, id: IdModulo): DatosCosecha {
  const suyo = <T extends { de: IdModulo | '' }>(l: T[]) => l.filter((x) => x.de !== id);
  return {
    ...d,
    frascos: sinCora(d, id).map((f) => {
      if (!f.foto) return f;
      const { capas, nombres, distinto, tambien } = f.foto;
      return {
        ...f,
        // El nombre que había salido de ahí también se va: puede ser el de un libro o el de una receta.
        nombre: nombres.some((n) => n.de === id && n.nombre === f.nombre) ? '' : f.nombre,
        foto: { ...f.foto, capas: capas.filter((c) => c.id !== id), nombres: suyo(nombres), distinto: suyo(distinto), tambien: suyo(tambien) },
      };
    }),
  };
}

/** Si la corazonada mira el cielo de Ánimo. */
export const miraElCielo = (d: DatosCosecha) => d.cielo !== 'no';
/** Si se deja de mirar el cielo, también se olvida lo que se había visto con él. */
export const ponerCielo = (d: DatosCosecha, si: boolean): DatosCosecha => (si ? { ...d, cielo: 'si' } : { ...d, cielo: 'no', frascos: sinCora(d, 'animo') });

/** Cuando no hay otro */
export const NOMBRE_DE_REPUESTO = 'El mes de la colmena';
