import { conLimites } from './cuentas';
import { PRINCIPAL, type Abono, type DatosFinanzas, type TipoMovimiento } from './tipos';
import type { ConId } from '../../base/listas';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se anotó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosFinanzas;
  /** Lo que el archivo agrega */
  nuevos: Record<'movimientos' | 'metas' | 'deudas' | 'abonos' | 'presupuestos' | 'categorias' | 'cuentas' | 'traslados' | 'fijos', number>;
  /** Cosas que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

/**
 * Lo del archivo dice lo mismo que lo de aquí. Lo que el archivo no dice no es una diferencia: el de Mis Finanzas
 * no sabe en qué cuenta está cada cosa, ni cuál es la cuota de una deuda.
 */
const coincide = (mio: object | undefined, suyo: object | undefined) =>
  !!mio && !!suyo && Object.entries(suyo).every(([k, v]) => JSON.stringify((mio as Record<string, unknown>)[k]) === JSON.stringify(v));

export function juntar(aqui: DatosFinanzas, archivo: DatosFinanzas): Junta {
  const nuevos = { movimientos: 0, metas: 0, deudas: 0, abonos: 0, presupuestos: 0, categorias: 0, cuentas: 0, traslados: 0, fijos: 0 };
  let distintos = 0;

  /** Si el archivo tiene cuentas, lo que no dice en cuál está es de la principal. */
  const enSuCuenta = <T extends object>(x: T | undefined) => (x && archivo.cuentas.length ? { cuenta: PRINCIPAL, ...x } : x);

  /** Agrega a una lista de aquí lo del archivo que no está. */
  const sumar = <T extends ConId>(cual: 'movimientos' | 'traslados' | 'cuentas', mios: T[], suyos: T[]): T[] => {
    const porId = new Map(mios.map((x) => [x.id, x]));
    const faltan = suyos.filter((x) => !porId.has(x.id));
    nuevos[cual] = faltan.length;
    distintos += suyos.filter((x) => porId.has(x.id) && !coincide(enSuCuenta(porId.get(x.id)), enSuCuenta(x))).length;
    return [...mios, ...faltan];
  };
  const movimientos = sumar('movimientos', aqui.movimientos, archivo.movimientos);
  const traslados = sumar('traslados', aqui.traslados, archivo.traslados);
  // Si aquí la plata no está por cuentas, las del archivo entran completas.
  const cuentas = sumar('cuentas', aqui.cuentas, archivo.cuentas);

  // Los abonos no tienen id: son el mismo si dicen el mismo día y el mismo monto.
  const elMismo = (a: Abono | undefined, b: Abono) => a?.fecha === b.fecha && a.monto === b.monto;
  /** Si el archivo trae los mismos abonos y algunos más, se agregan los que faltan. */
  const juntarAbonos = (mios: Abono[], suyos: Abono[]): Abono[] => {
    if (suyos.length > mios.length && mios.every((a, i) => elMismo(a, suyos[i]))) {
      nuevos.abonos += suyos.length - mios.length;
      return [...mios, ...suyos.slice(mios.length)];
    }
    if (!suyos.every((a, i) => elMismo(mios[i], a))) distintos++;
    return mios;
  };

  const metas = [...aqui.metas];
  for (const m of archivo.metas) {
    const i = metas.findIndex((x) => x.id === m.id);
    if (i === -1) {
      metas.push(m);
      nuevos.metas++;
      continue;
    }
    if (!coincide({ ...metas[i], aportes: 0 }, { ...m, aportes: 0 })) distintos++;
    metas[i] = { ...metas[i], aportes: juntarAbonos(metas[i].aportes, m.aportes) };
  }

  const deudas = [...aqui.deudas];
  for (const d of archivo.deudas) {
    const i = deudas.findIndex((x) => x.id === d.id);
    if (i === -1) {
      deudas.push(d);
      nuevos.deudas++;
      continue;
    }
    if (!coincide({ ...deudas[i], abonos: 0 }, { ...d, abonos: 0 })) distintos++;
    deudas[i] = { ...deudas[i], abonos: juntarAbonos(deudas[i].abonos, d.abonos) };
  }

  const fijos = [...aqui.fijos];
  for (const f of archivo.fijos) {
    const i = fijos.findIndex((x) => x.id === f.id);
    if (i === -1) {
      fijos.push(f);
      nuevos.fijos++;
      continue;
    }
    if (!coincide(enSuCuenta({ ...fijos[i], saltos: 0 }), enSuCuenta({ ...f, saltos: 0 }))) distintos++;
    // Lo que se dejó pasar en cualquiera de los dos lados no se vuelve a recordar.
    fijos[i] = { ...fijos[i], saltos: [...new Set([...fijos[i].saltos, ...f.saltos])].sort() };
  }

  const categorias = (tipo: TipoMovimiento) => {
    const faltan = archivo.categorias[tipo].filter((c) => !aqui.categorias[tipo].includes(c));
    nuevos.categorias += faltan.length;
    return [...aqui.categorias[tipo], ...faltan];
  };
  const limites = Object.entries(archivo.presupuestos).filter(([c]) => !Object.hasOwn(aqui.presupuestos, c));
  nuevos.presupuestos = limites.length;
  distintos += Object.entries(archivo.presupuestos).filter(([c, v]) => Object.hasOwn(aqui.presupuestos, c) && aqui.presupuestos[c] !== v).length;
  if (archivo.tope && !aqui.tope) nuevos.presupuestos++;
  else if (archivo.tope && archivo.tope !== aqui.tope) distintos++;

  return {
    datos: {
      version: 2,
      movimientos,
      categorias: { gasto: categorias('gasto'), ingreso: categorias('ingreso') },
      presupuestos: Object.fromEntries([...Object.entries(aqui.presupuestos), ...limites]),
      metas,
      deudas,
      cuentas,
      traslados,
      fijos,
      tope: aqui.tope ? conLimites(aqui, { ...aqui.presupuestos, ...Object.fromEntries(limites) }).tope : archivo.tope,
      // Cómo se ven las categorías no se cuenta como un cambio: aquí manda lo de aquí.
      apariencia: {
        gasto: { ...archivo.apariencia.gasto, ...aqui.apariencia.gasto },
        ingreso: { ...archivo.apariencia.ingreso, ...aqui.apariencia.ingreso },
      },
    },
    nuevos,
    distintos,
  };
}

export const hayNuevo = (j: Junta) => Object.values(j.nuevos).some((n) => n > 0);
