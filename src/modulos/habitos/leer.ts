import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha } from '../../base/fechas';
import { esColorFlor, esForma } from '../dibujos/Flor';
import { META } from '../dormir';
import { esDibujo } from './iconos';
import { conHuecos, lugarLibre } from './losHuecos';
import { MAX_META, SOLOS, TODOS_LOS_DIAS, type DatosHabitos, type Habito, type Hueco, type Plan, type Rato } from './tipos';

export type Descartados = Record<'habitos' | 'dias' | 'huecos', number>;

const entre = (n: number, menor: number, mayor: number) => Math.min(mayor, Math.max(menor, Math.round(n)));

function unPlan(x: unknown): Plan[] {
  const p = objeto(x);
  if (!esFecha(p.desde)) return [];
  const dias = TODOS_LOS_DIAS.filter((n) => lista(p.dias).includes(n));
  const veces = dias.length ? 0 : entre(numero(p.veces), 0, 7);
  // Todas las de la semana son todos los días.
  const deSiempre = veces === 7 || !(dias.length || veces);
  return [{ desde: p.desde, dias: deSiempre ? [...TODOS_LOS_DIAS] : dias, veces: deSiempre ? 0 : veces, meta: entre(numero(p.meta), 1, MAX_META), ...loQuePedia(p.pide), ...(p.pausa === true && { pausa: true }) }];
}

function loQuePedia(x: unknown): Pick<Plan, 'pide'> {
  const p = objeto(x);
  return typeof p.min === 'number' ? { pide: { min: entre(p.min, ...META) } } : typeof p.antes === 'number' ? { pide: { antes: entre(p.antes, -720, 720) } } : {};
}

/** Los planes en orden, uno solo por día. */
const enOrden = (l: Plan[]) => [...new Map(l.map((p) => [p.desde, p])).values()].sort((a, b) => (a.desde < b.desde ? -1 : 1));

export function leerHabitos(crudo: unknown): { datos: DatosHabitos; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 2) throw new DatosMasNuevos();
  const descartados: Descartados = { habitos: 0, dias: 0, huecos: 0 };
  const unId = repartidorDeIds();
  /** Cuántas veces en cada día. Lo que no sea un día, o no tenga nada, no va. */
  const dias = (x: unknown): Record<string, number> => {
    const l = Object.entries(objeto(x));
    const buenos = l.filter(([fecha, n]) => esFecha(fecha) && numero(n) >= 1).map(([fecha, n]): [string, number] => [fecha, entre(numero(n), 1, 99)]);
    descartados.dias += l.length - buenos.length;
    return Object.fromEntries(buenos);
  };
  const habitos: Habito[] = [];
  for (const x of lista(d.habitos)) {
    const h = objeto(x);
    const nombre = texto(h.nombre);
    const [hechos, vistos] = [dias(h.hechos), dias(h.vistos)];
    const primero = Object.keys({ ...hechos, ...vistos }).sort()[0];
    const planes = enOrden(lista(h.planes).flatMap(unPlan));
    // Sin saber desde cuándo, se cuenta desde lo primero que se marcó.
    if (!planes.length && primero) planes.push(...unPlan({ desde: primero }));
    if (!nombre || !planes.length) {
      descartados.habitos++;
      continue;
    }
    habitos.push({
      id: unId(h.id, `sin-id-${nombre}`),
      nombre,
      rato: h.rato === 'manana' || h.rato === 'noche' ? (h.rato as Rato) : 'dia',
      forma: esForma(h.forma) ? h.forma : 'corazon',
      color: esColorFlor(h.color) ? h.color : 'rosado',
      ...(esDibujo(h.icono) && { icono: h.icono }),
      solo: SOLOS.find((s) => s === h.solo) ?? '',
      planes,
      hasta: esFecha(h.hasta) ? h.hasta : '',
      hechos,
      vistos,
    });
  }
  const huecos: Hueco[] = [];
  for (const x of lista(d.huecos)) {
    const h = objeto(x);
    const nombre = texto(h.nombre);
    const dichas = lista(h.caidas);
    const caidas = [...new Set(dichas.filter(esFecha))].sort();
    descartados.dias += dichas.length - caidas.length;
    const desde = esFecha(h.desde) ? h.desde : caidas[0];
    if (!nombre || !desde) {
      descartados.huecos++;
      continue;
    }
    const suTapa = objeto(h.tapa);
    huecos.push({
      id: unId(h.id, `sin-id-${nombre}`),
      nombre,
      desde,
      caidas,
      tapa: texto(suTapa.habito) ? { habito: texto(suTapa.habito) } : texto(suTapa.texto) ? { texto: texto(suTapa.texto) } : null,
      lugar: h.lugar === 0 || h.lugar === 1 || h.lugar === 2 || h.lugar === 3 ? h.lugar : lugarLibre(huecos),
      dejado: esFecha(h.dejado) ? h.dejado : '',
    });
  }
  return { datos: conHuecos({ habitos }, huecos), descartados };
}

export const estaVacio = (d: DatosHabitos) => !d.habitos.length && !d.huecos.length;
