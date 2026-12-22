import type { Abono, DatosFinanzas } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se anotó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosFinanzas;
  /** Lo que el archivo agrega */
  nuevos: { movimientos: number; metas: number; deudas: number; abonos: number; presupuestos: number; categorias: number };
  /** Cosas que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const empiezaPor = (larga: Abono[], corta: Abono[]) => corta.every((a, i) => igual(a, larga[i]));

export function juntar(aqui: DatosFinanzas, archivo: DatosFinanzas): Junta {
  const nuevos = { movimientos: 0, metas: 0, deudas: 0, abonos: 0, presupuestos: 0, categorias: 0 };
  let distintos = 0;

  const movimientos = [...aqui.movimientos];
  const movAqui = new Map(aqui.movimientos.map((m) => [m.id, m]));
  for (const m of archivo.movimientos) {
    const mio = movAqui.get(m.id);
    if (!mio) {
      movimientos.push(m);
      nuevos.movimientos++;
    } else if (!igual(mio, m)) distintos++;
  }

  /** Si el archivo trae los mismos abonos y algunos más, se agregan los que faltan. */
  const juntarAbonos = (mios: Abono[], suyos: Abono[]): Abono[] => {
    if (suyos.length > mios.length && empiezaPor(suyos, mios)) {
      nuevos.abonos += suyos.length - mios.length;
      return suyos;
    }
    if (!empiezaPor(mios, suyos)) distintos++;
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
    if (!igual({ ...metas[i], aportes: 0 }, { ...m, aportes: 0 })) distintos++;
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
    if (!igual({ ...deudas[i], abonos: 0 }, { ...d, abonos: 0 })) distintos++;
    deudas[i] = { ...deudas[i], abonos: juntarAbonos(deudas[i].abonos, d.abonos) };
  }

  const categorias = (tipo: 'gasto' | 'ingreso') => {
    const faltan = archivo.categorias[tipo].filter((c) => !aqui.categorias[tipo].includes(c));
    nuevos.categorias += faltan.length;
    return [...aqui.categorias[tipo], ...faltan];
  };
  const limites = Object.entries(archivo.presupuestos).filter(([c]) => !Object.hasOwn(aqui.presupuestos, c));
  nuevos.presupuestos = limites.length;
  distintos += Object.entries(archivo.presupuestos).filter(([c, v]) => Object.hasOwn(aqui.presupuestos, c) && aqui.presupuestos[c] !== v).length;

  return {
    datos: {
      version: 1,
      movimientos,
      categorias: { gasto: categorias('gasto'), ingreso: categorias('ingreso') },
      presupuestos: Object.fromEntries([...Object.entries(aqui.presupuestos), ...limites]),
      metas,
      deudas,
    },
    nuevos,
    distintos,
  };
}

export const hayNuevo = (j: Junta) => Object.values(j.nuevos).some((n) => n > 0);
