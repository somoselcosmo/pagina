import {
  FUERA, PRINCIPAL, type Abono, type Apariencia, type Cuenta, type DatosFinanzas, type Deuda, type Fijo, type Meta, type Movimiento, type TipoMovimiento,
  type Traslado,
} from './tipos';
import { limpiar, nuevoId, sinTildes } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { saldo } from './cuentas';

/*
 * Los cambios que se pueden hacer. Cada función recibe los datos y devuelve otros nuevos, sin tocar los de antes y
 * dejando intacto lo que no cambia: con eso, src/base/deshacer.ts sabe qué devolver.
 */

// ---------- Movimientos ----------

/** Cambia solo los abonos que se anotaron junto con un movimiento: los pagos de una deuda que también son gastos. */
const enSusAbonos = (d: DatosFinanzas, mov: string, hacer: (a: Abono) => Abono[]): DatosFinanzas => ({
  ...d,
  deudas: d.deudas.map((x) => (x.abonos.some((a) => a.mov === mov) ? { ...x, abonos: x.abonos.flatMap((a) => (a.mov === mov ? hacer(a) : [a])) } : x)),
});

export const ponerMovimiento = (d: DatosFinanzas, m: Movimiento, lugar?: number): DatosFinanzas => ({
  ...enSusAbonos(d, m.id, (a) => [{ ...a, fecha: m.fecha, monto: m.monto }]),
  movimientos: poner(d.movimientos, m, lugar),
});
export const quitarMovimiento = (d: DatosFinanzas, id: string): DatosFinanzas => ({
  ...enSusAbonos(d, id, () => []),
  movimientos: quitar(d.movimientos, id),
});

// ---------- Metas y deudas ----------

export const ponerMeta = (d: DatosFinanzas, m: Meta): DatosFinanzas => ({ ...d, metas: poner(d.metas, m) });
export const quitarMeta = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, metas: quitar(d.metas, id) });

export const ponerDeuda = (d: DatosFinanzas, x: Deuda): DatosFinanzas => ({ ...d, deudas: poner(d.deudas, x) });
/** Los gastos que se anotaron con sus pagos se quedan: esa plata sí salió. */
export const quitarDeuda = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, deudas: quitar(d.deudas, id) });

/** Agrega un abono al final o, si se dice cuál, lo cambia. Con null lo quita. */
const enLaLista = (l: Abono[], a: Abono | null, cual = l.length) => l.toSpliced(cual, 1, ...(a ? [a] : []));

export const aportar = (d: DatosFinanzas, id: string, a: Abono | null, cual?: number): DatosFinanzas => ({
  ...d, metas: d.metas.map((m) => (m.id === id ? { ...m, aportes: enLaLista(m.aportes, a, cual) } : m)),
});

/** Con `mov`, el pago queda anotado también como gasto (o como ingreso, si es plata que me debían). */
export function abonar(d: DatosFinanzas, id: string, a: Abono | null, cual?: number, mov?: Movimiento): DatosFinanzas {
  const era = d.deudas.find((x) => x.id === id)?.abonos[cual ?? -1];
  const con = { ...d, deudas: d.deudas.map((x) => (x.id === id ? { ...x, abonos: enLaLista(x.abonos, a, cual) } : x)) };
  if (mov) return { ...con, movimientos: poner(con.movimientos, mov) };
  if (!era?.mov) return con;
  // El movimiento que se anotó con ese pago cambia, o se va, con él.
  const suyo = con.movimientos.find((m) => m.id === era.mov);
  if (!suyo) return con;
  return { ...con, movimientos: a?.mov ? poner(con.movimientos, { ...suyo, fecha: a.fecha, monto: a.monto }) : quitar(con.movimientos, suyo.id) };
}

// ---------- Presupuesto ----------

/** Pone el límite de una categoría, o lo quita si es 0. */
export function ponerLimite(d: DatosFinanzas, categoria: string, limite: number): DatosFinanzas {
  const otros = Object.entries(d.presupuestos).filter(([c]) => c !== categoria);
  if (!(limite > 0)) return { ...d, presupuestos: Object.fromEntries(otros) };
  // Si ya tenía límite, se queda en su lugar.
  const entradas = Object.hasOwn(d.presupuestos, categoria)
    ? Object.entries(d.presupuestos).map(([c, v]) => [c, c === categoria ? limite : v] as const)
    : [...otros, [categoria, limite] as const];
  return { ...d, presupuestos: Object.fromEntries(entradas) };
}
export const ponerTope = (d: DatosFinanzas, tope: number): DatosFinanzas => ({ ...d, tope });

// ---------- Pagos fijos ----------

export const ponerFijo = (d: DatosFinanzas, f: Fijo): DatosFinanzas => ({ ...d, fijos: poner(d.fijos, f) });
/** Lo que ya se anotó con él se queda. */
export const quitarFijo = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, fijos: quitar(d.fijos, id) });
/** Deja pasar unas fechas sin anotarlas. */
export const saltar = (d: DatosFinanzas, id: string, fechas: string[]): DatosFinanzas => ({
  ...d, fijos: d.fijos.map((f) => (f.id === id ? { ...f, saltos: [...new Set([...f.saltos, ...fechas])].sort() } : f)),
});

// ---------- Cuentas ----------

/** Con la primera cuenta nueva, la plata que ya estaba queda en una que se llama Principal. */
export const ponerCuenta = (d: DatosFinanzas, c: Cuenta): DatosFinanzas => ({
  ...d,
  cuentas: poner(d.cuentas.length || c.id === PRINCIPAL ? d.cuentas : [{ id: PRINCIPAL, nombre: 'Principal', clase: 'efectivo' }], c),
});

export const existeCuenta = (d: DatosFinanzas, nombre: string, menos = '') =>
  d.cuentas.some((c) => c.id !== menos && sinTildes(c.nombre) === sinTildes(nombre));

/** Quita una cuenta y pasa todo lo suyo a otra: la plata no se pierde. */
export function unirCuentas(d: DatosFinanzas, id: string, destino: string): DatosFinanzas {
  // La principal no se puede ir, porque es la de todo lo que no dice cuenta: se queda con el nombre de la otra.
  const [sale, queda] = id === PRINCIPAL ? [destino, PRINCIPAL] : [id, destino];
  const nueva = d.cuentas.find((c) => c.id === destino)!;
  const mover = <T extends { cuenta?: string }>(x: T): T => {
    if (x.cuenta !== sale) return x;
    const { cuenta: _, ...resto } = x;
    return (queda === PRINCIPAL ? resto : { ...x, cuenta: queda }) as T;
  };
  const lado = (c: string) => (c === sale ? queda : c);
  return {
    ...d,
    cuentas: d.cuentas.filter((c) => c.id !== sale).map((c) => (c.id === queda && id === PRINCIPAL ? { ...nueva, id: queda } : c)),
    movimientos: d.movimientos.map(mover),
    fijos: d.fijos.map(mover),
    // Lo que iba de una a la otra ya no se movió de lugar.
    traslados: d.traslados
      .map((t) => (t.de === sale || t.a === sale ? { ...t, de: lado(t.de), a: lado(t.a) } : t))
      .filter((t) => t.de !== t.a),
  };
}

export const ponerTraslado = (d: DatosFinanzas, t: Traslado): DatosFinanzas => ({ ...d, traslados: poner(d.traslados, t) });
export const quitarTraslado = (d: DatosFinanzas, id: string): DatosFinanzas => ({ ...d, traslados: quitar(d.traslados, id) });

/**
 * Hace que el saldo de hoy sea el de verdad. La diferencia queda anotada como un ajuste, que no es gasto ni ingreso.
 * Si esa plata ya estaba contada en otra cuenta, sale de ella, y entre todas suman lo mismo.
 */
export function ajustarSaldo(d: DatosFinanzas, cuenta: string, real: number, hoy: string, otra = FUERA): DatosFinanzas {
  const falta = real - saldo(d, hoy, cuenta);
  if (!falta) return d;
  const [de, a] = falta > 0 ? [otra, cuenta] : [cuenta, otra];
  return ponerTraslado(d, { id: nuevoId(), fecha: hoy, monto: Math.abs(falta), de, a, nota: '' });
}

// ---------- Categorías ----------

/** La que ya se llama así, sin fijarse en tildes ni mayúsculas. */
export const categoriaIgual = (d: DatosFinanzas, tipo: TipoMovimiento, nombre: string, menos = '') =>
  d.categorias[tipo].find((c) => c !== menos && sinTildes(c) === sinTildes(nombre));

export const ponerApariencia = (d: DatosFinanzas, tipo: TipoMovimiento, nombre: string, a: Apariencia): DatosFinanzas => ({
  ...d, apariencia: { ...d.apariencia, [tipo]: { ...d.apariencia[tipo], [nombre]: a } },
});

export function ponerCategoria(d: DatosFinanzas, tipo: TipoMovimiento, nombre: string): DatosFinanzas {
  if (d.categorias[tipo].includes(nombre)) return d;
  return { ...d, categorias: { ...d.categorias, [tipo]: [...d.categorias[tipo], nombre] } };
}

/** Quita la categoría y su límite. Los movimientos que la usan se quedan como están. */
export function quitarCategoria(d: DatosFinanzas, tipo: TipoMovimiento, nombre: string): DatosFinanzas {
  if (d.categorias[tipo].length <= 1) return d;
  const sin = { ...d, categorias: { ...d.categorias, [tipo]: d.categorias[tipo].filter((c) => c !== nombre) } };
  return tipo === 'gasto' ? ponerLimite(sin, nombre, 0) : sin;
}

/** Le cambia el nombre en todas partes. Si ya hay una con ese nombre, quedan unidas en ella, y sus límites se suman. */
export function renombrarCategoria(d: DatosFinanzas, tipo: TipoMovimiento, vieja: string, nombre: string): DatosFinanzas {
  const nueva = categoriaIgual(d, tipo, nombre, vieja) ?? limpiar(nombre);
  if (nueva === vieja) return d;
  const cambiar = <T extends { tipo: TipoMovimiento; categoria: string }>(x: T): T =>
    x.tipo === tipo && x.categoria === vieja ? { ...x, categoria: nueva } : x;
  const { [vieja]: suya, ...apariencias } = d.apariencia[tipo];
  const quedan = {
    ...d,
    movimientos: d.movimientos.map(cambiar),
    fijos: d.fijos.map(cambiar),
    categorias: { ...d.categorias, [tipo]: [...new Set(d.categorias[tipo].map((c) => (c === vieja ? nueva : c)))] },
    apariencia: { ...d.apariencia, [tipo]: { ...(suya && { [nueva]: suya }), ...apariencias } },
  };
  if (tipo === 'ingreso' || !Object.hasOwn(d.presupuestos, vieja)) return quedan;
  const limites = new Map<string, number>();
  for (const [c, v] of Object.entries(d.presupuestos)) {
    const cual = c === vieja ? nueva : c;
    limites.set(cual, (limites.get(cual) ?? 0) + v);
  }
  return { ...quedan, presupuestos: Object.fromEntries(limites) };
}
