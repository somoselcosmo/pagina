import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha, sumarDias } from '../../base/fechas';
import { porFecha } from './orden';
import { COMOS, IDS, META, NADA, QUES, TOPE, type DatosSalud, type Id, type Marcha, type Mov, type Toma, type Vacia } from './tipos';

export type Descartados = Record<'movs' | 'tomas', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
const entre = (x: unknown, [menos, mas]: readonly [number, number]) => Math.min(mas, Math.max(menos, numero(x)));
/** La cintura va de a medio centímetro; lo demás, en enteros. */
const redondo = (id: Id, n: number) => (id === 'cintura' ? Math.round(n * 2) / 2 : Math.round(n));

function laMarcha(x: unknown): Marcha | null {
  const m = objeto(x);
  const que = QUES.find((q) => q === m.que);
  const [empezo, desde] = [numero(m.empezo), numero(m.desde)];
  return que && empezo > 0 && desde > 0 ? { que, empezo, desde, lleva: Math.max(0, numero(m.lleva)), corre: m.corre === true } : null;
}

export function leerSalud(crudo: unknown): { datos: DatosSalud; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { movs: 0, tomas: 0 };

  const unId = repartidorDeIds();
  const movs: Mov[] = [];
  for (const y of lista(d.movs)) {
    const x = objeto(y);
    const min = Math.round(entre(x.min, TOPE.min));
    if (!esDia(x.fecha) || (!min && x.deHabito !== true)) {
      descartados.movs++;
      continue;
    }
    const que = QUES.find((q) => q === x.que) ?? 'otro';
    movs.push({ id: unId(x.id, `${x.fecha} ${que}`), fecha: x.fecha, que, min, como: COMOS.find((c) => c === x.como) ?? 'medio', ...(x.deHabito === true && { deHabito: true }) });
  }

  const tomas = new Map<string, Toma>();
  for (const y of lista(d.tomas)) {
    const x = objeto(y);
    const suyas = Object.fromEntries(IDS.flatMap((id) => (numero(x[id]) > 0 ? [[id, redondo(id, entre(x[id], TOPE[id]))]] : [])));
    // Dos del mismo día son una sola.
    if (esDia(x.fecha) && Object.keys(suyas).length) tomas.set(x.fecha, { id: x.fecha, fecha: x.fecha, ...tomas.get(x.fecha), ...suyas });
    else descartados.tomas++;
  }

  return {
    datos: {
      version: 1,
      movs: porFecha(movs),
      tomas: porFecha([...tomas.values()]),
      meta: d.meta === undefined ? META : Math.round(entre(d.meta, TOPE.meta)),
      marcha: laMarcha(d.marcha),
      vacias: Object.fromEntries(Object.entries(objeto(d.vacias)).filter((x): x is [string, Vacia] => esDia(x[0]) && ['quieto', 'olvido'].includes(texto(x[1])))),
    },
    descartados,
  };
}

export const estaVacio = (d: DatosSalud) => !d.movs.length && !d.tomas.length;
/** Ni siquiera hay un cronómetro andando, ni otra meta. */
export const sinNada = (d: DatosSalud) => estaVacio(d) && !d.marcha && d.meta === NADA.meta;
