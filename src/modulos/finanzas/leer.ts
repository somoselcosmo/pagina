import { DatosMasNuevos } from '../../base/cajon';
import { lista, numero, objeto, repartidorDeIds, texto } from '../../base/crudo';
import { esFecha } from '../../base/fechas';
import {
  CATEGORIAS_BASE, FUERA, PRINCIPAL, type Abono, type Apariencia, type Cada, type ClaseCuenta, type Cuenta, type DatosFinanzas, type Deuda, type Fijo,
  type Meta, type Movimiento, type TipoMovimiento, type Traslado,
} from './tipos';

/*
 * Convierte lo guardado, o un archivo de Mis Finanzas, en datos seguros de usar.
 * Las reglas son las de Mis Finanzas, para que los totales den lo mismo. La diferencia:
 * aquí se cuenta lo que no se pudo leer, para decirlo en vez de callarlo.
 */

/** La de los datos que esta versión guarda. Una más nueva no se toca. */
const VERSION = 2;

/** Cuántas cosas del archivo venían dañadas y se dejaron por fuera. */
export type Descartados = Record<'movimientos' | 'metas' | 'deudas' | 'abonos' | 'traslados' | 'fijos', number>;

const CADA: readonly string[] = ['semana', 'catorcena', 'quincena', 'mes', 'bimestre', 'trimestre', 'semestre', 'anio'] satisfies Cada[];
const CLASES: readonly string[] = ['efectivo', 'banco', 'ahorro', 'tarjeta'] satisfies ClaseCuenta[];

/** El nombre de un dibujo o de un color. Si esta versión no lo conoce, se ve el de siempre. */
const palabra = (x: unknown) => (typeof x === 'string' && /^[a-z]{1,20}$/.test(x) ? x : '');
function leerApariencia(crudo: unknown): Apariencia {
  const { icono, color } = objeto(crudo);
  return { ...(palabra(icono) && { icono: palabra(icono) }), ...(palabra(color) && { color: palabra(color) }) };
}

function leerAbonos(crudo: unknown, malos: Descartados): Abono[] {
  const buenos: Abono[] = [];
  for (const a of lista(crudo)) {
    const { fecha, monto, mov, inicial, previo } = objeto(a);
    if (!esFecha(fecha) || !Number.isFinite(Number(monto))) malos.abonos++;
    else buenos.push({ fecha, monto: Number(monto), ...(texto(mov) && { mov: texto(mov) }), ...(inicial === true && { inicial }), ...(previo === true && { previo }) });
  }
  return buenos;
}

export function leerFinanzas(crudo: unknown): { datos: DatosFinanzas; descartados: Descartados } {
  const d = objeto(crudo);
  if (numero(d.version) > VERSION) throw new DatosMasNuevos();
  const descartados: Descartados = { movimientos: 0, metas: 0, deudas: 0, abonos: 0, traslados: 0, fijos: 0 };

  const idCuenta = repartidorDeIds();
  const cuentas: Cuenta[] = [];
  for (const x of lista(d.cuentas)) {
    const c = objeto(x);
    if (texto(c.nombre)) {
      cuentas.push({
        id: idCuenta(c.id, `sin-id-${texto(c.nombre)}`),
        nombre: texto(c.nombre),
        clase: CLASES.includes(texto(c.clase)) ? (c.clase as ClaseCuenta) : 'banco',
      });
    }
  }
  if (cuentas.length && !cuentas.some((c) => c.id === PRINCIPAL)) cuentas.unshift({ id: PRINCIPAL, nombre: 'Principal', clase: 'efectivo' });
  /** Si la cuenta ya no está, su plata pasa a la principal: así el saldo no cambia. */
  const deCuenta = (x: unknown) => (cuentas.some((c) => c.id === x) ? (x as string) : PRINCIPAL);
  const enCuenta = (x: unknown) => (deCuenta(x) === PRINCIPAL ? {} : { cuenta: x as string });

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
      ...enCuenta(m.cuenta),
      ...(texto(objeto(m.fijo).id) && esFecha(objeto(m.fijo).fecha) && { fijo: { id: texto(objeto(m.fijo).id), fecha: texto(objeto(m.fijo).fecha) } }),
    });
  }

  const idTraslado = repartidorDeIds();
  const traslados: Traslado[] = [];
  for (const x of lista(d.traslados)) {
    const t = objeto(x);
    const monto = numero(t.monto);
    const [de, a] = [t.de, t.a].map((c) => (c === FUERA ? FUERA : deCuenta(c)));
    if (!(monto > 0) || !esFecha(t.fecha) || de === a) {
      descartados.traslados++;
      continue;
    }
    traslados.push({ id: idTraslado(t.id, `sin-id-${t.fecha}-${monto}-${de}-${a}`), fecha: t.fecha, monto, de, a, nota: texto(t.nota) });
  }

  const idFijo = repartidorDeIds();
  const fijos: Fijo[] = [];
  for (const x of lista(d.fijos)) {
    const f = objeto(x);
    const monto = numero(f.monto);
    if ((f.tipo !== 'gasto' && f.tipo !== 'ingreso') || !(monto > 0) || !esFecha(f.desde) || !CADA.includes(texto(f.cada))) {
      descartados.fijos++;
      continue;
    }
    const categoria = texto(f.categoria) || 'Otros';
    fijos.push({
      id: idFijo(f.id, `sin-id-${f.tipo}-${f.desde}-${monto}-${categoria}`),
      tipo: f.tipo,
      monto,
      categoria,
      nota: texto(f.nota),
      ...enCuenta(f.cuenta),
      cada: f.cada as Cada,
      desde: f.desde,
      hasta: esFecha(f.hasta) ? f.hasta : '',
      saltos: lista(f.saltos).filter(esFecha),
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
      ...leerApariencia(m),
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
      ...(numero(m.cuota) > 0 && { cuota: numero(m.cuota) }),
      ...(esFecha(m.pago) && { pago: m.pago }),
    });
  }

  const cats = objeto(d.categorias);
  const categorias = (tipo: 'gasto' | 'ingreso') => {
    const propias = [...new Set(lista(cats[tipo]).map(texto).filter(Boolean))];
    return propias.length ? propias : [...CATEGORIAS_BASE[tipo]];
  };
  const apariencia = (tipo: TipoMovimiento) =>
    Object.fromEntries(
      Object.entries(objeto(objeto(d.apariencia)[tipo]))
        .map(([c, x]) => [c, leerApariencia(x)] as const)
        .filter(([, x]) => x.icono || x.color),
    );

  return {
    datos: {
      version: VERSION,
      movimientos,
      categorias: { gasto: categorias('gasto'), ingreso: categorias('ingreso') },
      presupuestos: Object.fromEntries(
        Object.entries(objeto(d.presupuestos)).map(([c, v]) => [c, numero(v)] as const).filter(([, v]) => v > 0),
      ),
      metas,
      deudas,
      cuentas,
      traslados,
      fijos,
      tope: Math.max(0, numero(d.tope)),
      apariencia: { gasto: apariencia('gasto'), ingreso: apariencia('ingreso') },
    },
    descartados,
  };
}

/** No hay nada anotado (aunque ya se hayan cambiado las categorías). */
export const estaVacio = (d: DatosFinanzas) =>
  [d.movimientos, d.metas, d.deudas, d.traslados, d.fijos, Object.keys(d.presupuestos)].every((l) => l.length === 0) && d.tope === 0;

/** Está como recién agregado: nada anotado y las categorías de siempre. */
export const sinTocar = (d: DatosFinanzas) =>
  estaVacio(d) &&
  d.cuentas.length === 0 &&
  (['gasto', 'ingreso'] as const).every(
    (t) => d.categorias[t].join('\n') === CATEGORIAS_BASE[t].join('\n') && Object.keys(d.apariencia[t]).length === 0,
  );
