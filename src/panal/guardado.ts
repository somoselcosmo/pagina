import { crearCajon, DatosMasNuevos } from '../base/cajon';
import { objeto } from '../base/crudo';
import { esModulo, type IdModulo } from '../modulos/catalogo';
import { DIAS_DE_USO, esCelda, seVe, type IdCelda } from './celdas';

/** Lo que Mi panal guarda en el celular. Casi todo sale de lo que ya está anotado: aquí va lo que de otra forma se perdería. */
export interface DatosPanal {
  version: 1;
  /** Las llenas, y el día en que se llenaron. De aquí no sale ninguna: lo ganado no se pierde */
  llenas: Partial<Record<IdCelda, string>>;
  /** Las que se llenaron y todavía no se han visto */
  nuevas: IdCelda[];
  /** Los días en que se abrió cada módulo, mientras su celda se llena */
  dias: Partial<Record<IdModulo, string[]>>;
  /** Lo que se cocinó, «2026-12-28 ajiaco»: el menú solo se acuerda de un mes. También lo usa la cosecha */
  platos: string[];
}

const esDia = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
const textos = (x: unknown) => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []);
/** Alcanza para años cocinando todos los días. */
const TOPE = 5000;

export function leerPanal(crudo: unknown): DatosPanal {
  const d = objeto(crudo);
  if (Number(d.version) > 1) throw new DatosMasNuevos();
  const llenas = Object.fromEntries(Object.entries(objeto(d.llenas)).filter(([id, dia]) => esCelda(id) && esDia(dia))) as DatosPanal['llenas'];
  return {
    version: 1,
    llenas,
    nuevas: [...new Set(textos(d.nuevas))].filter((id): id is IdCelda => seVe(id) && !!llenas[id]),
    dias: Object.fromEntries(Object.entries(objeto(d.dias)).flatMap(([id, l]) => (esModulo(id) && !llenas[id] ? [[id, [...new Set(textos(l).filter(esDia))].sort().slice(0, DIAS_DE_USO)]] : []))),
    platos: [...new Set(textos(d.platos).filter((x) => esDia(x.slice(0, 10)) && x.length > 11 && x.length < 120))].sort().slice(-TOPE),
  };
}

export const panal = crearCajon('panal', leerPanal);
export const panalVacio = (d: DatosPanal) => !Object.keys(d.llenas).length && !Object.keys(d.dias).length && !d.platos.length;

/** Lo de aquí con lo de una copia: nada de lo ganado se pierde, y de cada celda queda el día más viejo. */
export function juntarPanal(a: DatosPanal, b: DatosPanal): DatosPanal {
  const llenas = { ...b.llenas, ...a.llenas };
  for (const id of Object.keys(llenas) as IdCelda[]) if (a.llenas[id] && b.llenas[id]) llenas[id] = [a.llenas[id], b.llenas[id]].sort()[0];
  const dias = { ...b.dias };
  for (const [id, l] of Object.entries(a.dias) as [IdModulo, string[]][]) dias[id] = [...(dias[id] ?? []), ...l];
  // Leerlo otra vez quita lo repetido y lo que ya no hace falta.
  return leerPanal({ version: 1, llenas, nuevas: a.nuevas, dias, platos: [...b.platos, ...a.platos] });
}

/** Al borrar los datos de un módulo se va también cuándo se usó y qué se cocinó. La celda, si ya estaba llena, se queda. */
export function sinLoDelModulo(d: DatosPanal, id: IdModulo): DatosPanal {
  const { [id]: _, ...dias } = d.dias;
  return { ...d, dias, platos: id === 'alimentacion' ? [] : d.platos };
}
