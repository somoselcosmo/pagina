import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha, sumarDias } from '../../base/fechas';
import { conEscritos, enOrden } from './orden';
import { QUE_IDS, type Cosa, type DatosAnimo, type Escrito, type Marca } from './tipos';

export type Descartados = Record<'marcas' | 'cosas' | 'escritos', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
/** De 0 a 1. Si no es un número, no se sabe dónde estaba la cometa. */
const parte = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? Math.round(Math.min(1, Math.max(0, x)) * 1000) / 1000 : null);
const hora = (x: unknown) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(texto(x)) ? texto(x) : '');

export function leerAnimo(crudo: unknown): { datos: DatosAnimo; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 2) throw new DatosMasNuevos();
  const descartados: Descartados = { marcas: 0, cosas: 0, escritos: 0 };
  const [deMarca, deCosa] = [repartidorDeIds(), repartidorDeIds()];
  const marcas: Marca[] = [];
  for (const x of lista(d.marcas)) {
    const m = objeto(x);
    const [viento, altura] = [parte(m.viento), parte(m.altura)];
    if (!esDia(m.fecha) || viento === null || altura === null) {
      descartados.marcas++;
      continue;
    }
    marcas.push({
      id: deMarca(m.id, `sin-id-${m.fecha}-${hora(m.hora)}`),
      fecha: m.fecha,
      hora: hora(m.hora),
      viento,
      altura,
      que: QUE_IDS.filter((q) => lista(m.que).includes(q)),
      texto: texto(m.texto).trim(),
      ...(m.fuera === true && { fuera: true }),
    });
  }
  const cosas: Cosa[] = [];
  for (const x of lista(d.cosas)) {
    const c = objeto(x);
    const dice = texto(c.texto).trim();
    if (dice && esDia(c.fecha)) cosas.push({ id: deCosa(c.id, `sin-id-${c.fecha}-${dice}`), fecha: c.fecha, texto: dice });
    else descartados.cosas++;
  }
  const escritos = new Map<string, Escrito>();
  for (const x of lista(d.escritos)) {
    const e = objeto(x);
    if (esDia(e.id) && !escritos.has(e.id) && texto(e.texto).trim()) escritos.set(e.id, { id: e.id, texto: texto(e.texto) });
    else descartados.escritos++;
  }
  return { datos: { ...conEscritos([...escritos.values()]), marcas: enOrden(marcas), cosas, cortina: d.cortina === true }, descartados };
}

/** Con la cortina cerrada y nada más, no hay nada anotado. */
export const estaVacio = (d: DatosAnimo) => !d.marcas.length && !d.cosas.length && !d.escritos.length;
