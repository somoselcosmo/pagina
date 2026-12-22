import { DatosMasNuevos } from '../../base/cajon';
import { esFecha } from '../../base/fechas';
import { CATEGORIAS_BASE, type Abono, type DatosFinanzas, type Deuda, type Meta, type Movimiento } from './tipos';

/*
 * Convierte lo guardado, o un archivo de Mis Finanzas, en datos seguros de usar.
 * Las reglas son las de Mis Finanzas, para que los totales den lo mismo. La diferencia:
 * aquí se cuenta lo que no se pudo leer, para decirlo en vez de callarlo.
 */

/** Cuántas cosas del archivo venían dañadas y se dejaron por fuera. */
export interface Descartados {
  movimientos: number;
  metas: number;
  deudas: number;
  abonos: number;
}

type Suelto = Record<string, unknown>;

const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const objeto = (x: unknown): Suelto => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Suelto) : {});
const numero = (x: unknown): number => (Number.isFinite(Number(x)) ? Number(x) : 0);
const texto = (x: unknown): string => (x === undefined || x === null ? '' : String(x));

/**
 * Da a cada cosa un id propio. Si falta o se repite se arma con lo que ya trae, sin azar:
 * así, el mismo archivo da siempre los mismos ids y traerlo dos veces no duplica nada.
 */
function repartidorDeIds() {
  const usados = new Set<string>();
  return (id: unknown, deRepuesto: string): string => {
    const base = texto(id) || deRepuesto;
    let final = base;
    for (let n = 2; usados.has(final); n++) final = `${base}~${n}`;
    usados.add(final);
    return final;
  };
}

function leerAbonos(crudo: unknown, malos: Descartados): Abono[] {
  const buenos: Abono[] = [];
  for (const a of lista(crudo)) {
    const { fecha, monto } = objeto(a);
    if (esFecha(fecha) && Number.isFinite(Number(monto))) buenos.push({ fecha, monto: Number(monto) });
    else malos.abonos++;
  }
  return buenos;
}

export function leerFinanzas(crudo: unknown): { datos: DatosFinanzas; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > 1) throw new DatosMasNuevos();
  const descartados: Descartados = { movimientos: 0, metas: 0, deudas: 0, abonos: 0 };

  const idMovimiento = repartidorDeIds();
  const movimientos: Movimiento[] = [];
  for (const x of lista(d.movimientos)) {
    const m = objeto(x);
    const monto = numero(m.monto);
    if ((m.tipo !== 'gasto' && m.tipo !== 'ingreso') || !(monto > 0) || !esFecha(m.fecha)) {
      descartados.movimientos++;
      continue;
    }
    const categoria = texto(m.categoria) || 'Otros';
    movimientos.push({
      id: idMovimiento(m.id, `sin-id-${m.tipo}-${m.fecha}-${monto}-${categoria}`),
      tipo: m.tipo,
      monto,
      categoria,
      fecha: m.fecha,
      nota: texto(m.nota),
    });
  }

  const idMeta = repartidorDeIds();
  const metas: Meta[] = [];
  for (const x of lista(d.metas)) {
    const m = objeto(x);
    if (!m.nombre) {
      descartados.metas++;
      continue;
    }
    metas.push({
      id: idMeta(m.id, `sin-id-${texto(m.nombre)}`),
      nombre: texto(m.nombre),
      objetivo: numero(m.objetivo),
      fechaLimite: esFecha(m.fechaLimite) ? m.fechaLimite : '',
      aportes: leerAbonos(m.aportes, descartados),
    });
  }

  const idDeuda = repartidorDeIds();
  const deudas: Deuda[] = [];
  for (const x of lista(d.deudas)) {
    const m = objeto(x);
    if (!m.nombre) {
      descartados.deudas++;
      continue;
    }
    deudas.push({
      id: idDeuda(m.id, `sin-id-${texto(m.nombre)}`),
      nombre: texto(m.nombre),
      tipo: m.tipo === 'medeben' ? 'medeben' : 'debo',
      monto: numero(m.monto),
      nota: texto(m.nota),
      abonos: leerAbonos(m.abonos, descartados),
    });
  }

  const cats = objeto(d.categorias);
  const categorias = (tipo: 'gasto' | 'ingreso') => {
    const propias = [...new Set(lista(cats[tipo]).map(texto).filter(Boolean))];
    return propias.length ? propias : [...CATEGORIAS_BASE[tipo]];
  };

  return {
    datos: {
      version: 1,
      movimientos,
      categorias: { gasto: categorias('gasto'), ingreso: categorias('ingreso') },
      presupuestos: Object.fromEntries(
        Object.entries(objeto(d.presupuestos)).map(([c, v]) => [c, numero(v)] as const).filter(([, v]) => v > 0),
      ),
      metas,
      deudas,
    },
    descartados,
  };
}

/** No hay nada anotado (aunque ya se hayan cambiado las categorías). */
export const estaVacio = (d: DatosFinanzas) =>
  d.movimientos.length === 0 && d.metas.length === 0 && d.deudas.length === 0 && Object.keys(d.presupuestos).length === 0;

/** Está como recién agregado: nada anotado y las categorías de siempre. */
export const sinTocar = (d: DatosFinanzas) =>
  estaVacio(d) &&
  (['gasto', 'ingreso'] as const).every((t) => d.categorias[t].join('\n') === CATEGORIAS_BASE[t].join('\n'));
