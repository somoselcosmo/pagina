import { sinTildes } from '../../base/formato';
import { cocinaVacia } from './cocina/leer';
import type { Cuerpo, DatosAlimentacion, PorDia } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada.
 * Lo que se anotó aquí manda: del archivo solo se agrega lo que falta.
 */

export interface Junta {
  datos: DatosAlimentacion;
  /** Lo que el archivo agrega */
  nuevos: Record<'registros' | 'propios' | 'agua' | 'pesos' | 'suplementos' | 'tomas' | 'metas' | 'recetas' | 'menu', number>;
  /** Cosas que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** El peso de `cuerpo` no se compara: cambia solo con cada peso que se anota. */
const sinKilos = (c: Cuerpo | null) => c && { ...c, pesoKg: 0 };

export function juntar(aqui: DatosAlimentacion, archivo: DatosAlimentacion): Junta {
  const nuevos: Junta['nuevos'] = { registros: 0, propios: 0, agua: 0, pesos: 0, suplementos: 0, tomas: 0, metas: 0, recetas: 0, menu: 0 };
  let distintos = 0;

  /** Agrega al final los que no están aquí. */
  const juntarLista = <T extends { id: string }>(cual: keyof Junta['nuevos'], mios: T[], suyos: T[]): T[] => {
    const porId = new Map(mios.map((x) => [x.id, x]));
    const faltan = suyos.filter((x) => {
      const mio = porId.get(x.id);
      if (mio && !igual(mio, x)) distintos++;
      return !mio;
    });
    nuevos[cual] += faltan.length;
    return [...mios, ...faltan];
  };
  const juntarDias = <T>(cual: keyof Junta['nuevos'], mios: PorDia<T>, suyos: PorDia<T>): PorDia<T> => {
    const faltan = Object.entries(suyos).filter(([fecha, x]) => {
      const esta = Object.hasOwn(mios, fecha);
      if (esta && !igual(mios[fecha], x)) distintos++;
      return !esta;
    });
    nuevos[cual] += faltan.length;
    return { ...mios, ...Object.fromEntries(faltan) };
  };

  // El mismo suplemento creado en las dos apps tiene ids distintos: se reconoce por el nombre.
  const mismo = new Map(
    archivo.suplementos.flatMap((s) => {
      const mio = aqui.suplementos.some((x) => x.id === s.id) ? null : aqui.suplementos.find((x) => sinTildes(x.nombre) === sinTildes(s.nombre));
      return mio ? [[s.id, mio.id] as const] : [];
    }),
  );
  const tomas = { ...aqui.tomas };
  for (const [fecha, ids] of Object.entries(archivo.tomas)) {
    const mias = tomas[fecha] ?? [];
    const faltan = [...new Set(ids.map((id) => mismo.get(id) ?? id))].filter((id) => !mias.includes(id));
    nuevos.tomas += faltan.length;
    if (faltan.length) tomas[fecha] = [...mias, ...faltan];
  }

  // Las metas van juntas: las calorías, los datos con que se calculan y lo que contestó del ejercicio.
  const conMeta = aqui.cuerpo !== null || aqui.metaKcal !== null;
  const { cuerpo, metaKcal, nivelVisto, planVisto, porSembrar } = conMeta ? aqui : archivo;
  if (!conMeta && (cuerpo || metaKcal)) nuevos.metas++;
  const otraMeta = !igual([sinKilos(cuerpo), metaKcal], [sinKilos(archivo.cuerpo), archivo.metaKcal]);
  if (conMeta && (archivo.cuerpo || archivo.metaKcal) && otraMeta) distintos++;
  if (aqui.metaAguaMl === null && archivo.metaAguaMl !== null) nuevos.metas++;
  if (aqui.metaAguaMl !== null && archivo.metaAguaMl !== null && aqui.metaAguaMl !== archivo.metaAguaMl) distintos++;

  return {
    datos: {
      version: 2,
      permiso: aqui.permiso || archivo.permiso,
      permisoPeso: aqui.permisoPeso || archivo.permisoPeso,
      cuerpo,
      metaKcal,
      nivelVisto,
      planVisto,
      porSembrar,
      metaAguaMl: aqui.metaAguaMl ?? archivo.metaAguaMl,
      registros: juntarLista('registros', aqui.registros, archivo.registros),
      propios: juntarLista('propios', aqui.propios, archivo.propios),
      agua: juntarDias('agua', aqui.agua, archivo.agua),
      pesos: juntarDias('pesos', aqui.pesos, archivo.pesos),
      suplementos: juntarLista('suplementos', aqui.suplementos, archivo.suplementos.filter((s) => !mismo.has(s.id))),
      tomas,
      cocina: {
        menu: juntarDias('menu', aqui.cocina.menu, archivo.cocina.menu),
        recetas: juntarLista('recetas', aqui.cocina.recetas, archivo.cocina.recetas),
        casa: { ...archivo.cocina.casa, ...aqui.cocina.casa },
        acabado: { ...archivo.cocina.acabado, ...aqui.cocina.acabado },
        basico: aqui.cocina.basico || archivo.cocina.basico,
        personas: (cocinaVacia(aqui.cocina) ? archivo : aqui).cocina.personas,
      },
    },
    nuevos,
    distintos,
  };
}

export const hayNuevo = (j: Junta) => Object.values(j.nuevos).some((n) => n > 0);
