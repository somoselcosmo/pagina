import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha, sumarDias } from '../../base/fechas';
import { enOrden } from './orden';
import { CADA_MAXIMO, COSA_IDS, OFICIO_IDS, type Contacto, type DatosCasa, type Garantia, type Tarea, type Vez } from './tipos';

export type Descartados = Record<'tareas' | 'veces' | 'contactos' | 'garantias', number>;

/** Un día que existe: «2026-02-31» no. */
const esDia = (f: unknown): f is string => esFecha(f) && sumarDias(f, 0) === f;
const una = <T extends string>(x: unknown, de: readonly T[], si_no: T): T => (de.includes(x as T) ? (x as T) : si_no);

export function leerCasa(crudo: unknown): { datos: DatosCasa; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { tareas: 0, veces: 0, contactos: 0, garantias: 0 };

  const contactos: Contacto[] = [];
  const deContacto = repartidorDeIds();
  for (const x of lista(d.contactos)) {
    const c = objeto(x);
    const nombre = texto(c.nombre).trim();
    if (nombre) contactos.push({ id: deContacto(c.id, `sin-id-${nombre}`), oficio: una(c.oficio, OFICIO_IDS, 'otro'), nombre, telefono: texto(c.telefono).trim() });
    else descartados.contactos++;
  }
  const estan = new Set(['yo', ...contactos.map((c) => c.id)]);

  const [deTarea, deVez] = [repartidorDeIds(), repartidorDeIds()];
  const tareas: Tarea[] = [];
  for (const x of lista(d.tareas)) {
    const t = objeto(x);
    const nombre = texto(t.nombre).trim();
    const cada = Math.round(numero(t.cada));
    if (!nombre || cada < 1 || cada > CADA_MAXIMO) {
      descartados.tareas++;
      continue;
    }
    const id = deTarea(t.id, `sin-id-${nombre}`);
    const veces: Vez[] = [];
    for (const y of lista(t.veces)) {
      const v = objeto(y);
      if (!esDia(v.fecha)) {
        descartados.veces++;
        continue;
      }
      const [quien, era] = [texto(v.quien), texto(v.era).trim()];
      veces.push({
        id: deVez(v.id, `${id}-${v.fecha}`),
        fecha: v.fecha,
        ...(v.aprox === true && { aprox: true }),
        quien: estan.has(quien) ? quien : '',
        ...(era && { era }),
        costo: Math.max(0, numero(v.costo)),
        ...(texto(v.gasto) && { gasto: texto(v.gasto) }),
      });
    }
    // Sin el día en que se agregó, sirve el de la primera vez. Sin ninguno de los dos no se sabe cuándo le toca.
    const orden = enOrden(veces);
    const desde = esDia(t.desde) ? t.desde : orden[0]?.fecha;
    if (desde) tareas.push({ id, cosa: una(t.cosa, COSA_IDS, 'otros'), nombre, cada, desde, veces: orden });
    else descartados.tareas++;
  }

  const garantias: Garantia[] = [];
  const deGarantia = repartidorDeIds();
  for (const x of lista(d.garantias)) {
    const g = objeto(x);
    const nombre = texto(g.nombre).trim();
    if (nombre && esDia(g.hasta)) garantias.push({ id: deGarantia(g.id, `sin-id-${nombre}-${g.hasta}`), nombre, compra: esDia(g.compra) ? g.compra : '', hasta: g.hasta, nota: texto(g.nota).trim() });
    else descartados.garantias++;
  }
  return { datos: { version: 1, tareas, contactos, garantias }, descartados };
}

export const estaVacio = (d: DatosCasa) => !d.tareas.length && !d.contactos.length && !d.garantias.length;
