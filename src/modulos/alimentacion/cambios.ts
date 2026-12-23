import { nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { aguaDe, listaPesos, metaDe, nutrientesDe, pesoDe, TOPE_AGUA } from './cuentas';
import type { Alimento, Comida, Cuerpo, DatosAlimentacion, PorDia, Registro, Suplemento } from './tipos';

/*
 * Los cambios que se pueden hacer. Cada función recibe los datos y devuelve otros nuevos,
 * sin tocar los de antes: así, deshacer es volver a poner la pieza que cambió.
 */

type D = DatosAlimentacion;

/** Pone el dato de un día, o lo quita si es null. */
function ponerDia<T>(dias: PorDia<T>, fecha: string, x: T | null): PorDia<T> {
  const { [fecha]: _, ...otros } = dias;
  return x === null ? otros : { ...otros, [fecha]: x };
}

// ---------- El diario ----------

/** Un alimento listo para anotar. `porcion` es el nombre de una de las suyas, o 'g'. */
export function nuevoRegistro(a: Alimento, fecha: string, comida: Comida, porcion: string, cantidad: number, id = nuevoId()): Registro {
  const gramos = (porcion === 'g' ? 1 : (a.porciones.find((p) => p.nombre === porcion)?.gramos ?? 100)) * cantidad;
  return { id, fecha, comida, alimentoId: a.id, nombre: a.nombre, porcion, cantidad, gramos, ...nutrientesDe(a, gramos) };
}

export const anotar = (d: D, nuevos: Registro[]): D => ({ ...d, registros: [...d.registros, ...nuevos] });
export const ponerRegistro = (d: D, r: Registro, lugar?: number): D => ({ ...d, registros: poner(d.registros, r, lugar) });
export const quitarRegistros = (d: D, ids: string[]): D => ({ ...d, registros: d.registros.filter((r) => !ids.includes(r.id)) });

/** Los mismos registros, con otra fecha y ids nuevos. */
export const copiarA = (registros: Registro[], fecha: string): Registro[] => registros.map((r) => ({ ...r, id: nuevoId(), fecha }));

// ---------- Alimentos propios ----------

/** Uno nuevo queda de primero. Lo que ya se anotó en el diario no cambia. */
export const ponerPropio = (d: D, a: Alimento, lugar = 0): D => ({ ...d, propios: poner(d.propios, a, lugar) });
export const quitarPropio = (d: D, id: string): D => ({ ...d, propios: quitar(d.propios, id) });

// ---------- Agua ----------

export const ponerAgua = (d: D, fecha: string, ml: number): D => ({
  ...d, agua: ponerDia(d.agua, fecha, ml > 0 ? Math.min(TOPE_AGUA, ml) : null),
});
export const sumarAgua = (d: D, fecha: string, ml: number): D => ponerAgua(d, fecha, (d.agua[fecha] ?? 0) + ml);

// ---------- Peso ----------

export const ponerPeso = (d: D, fecha: string, kg: number): D => ({ ...d, pesos: ponerDia(d.pesos, fecha, Math.round(kg * 10) / 10) });

/** Si era el único, se queda en `cuerpo`: así la meta no cambia por borrar un registro. */
export function quitarPeso(d: D, fecha: string): D {
  const pesos = ponerDia(d.pesos, fecha, null);
  const [unico] = listaPesos(d.pesos);
  const cuerpo = d.cuerpo && unico && !Object.keys(pesos).length ? { ...d.cuerpo, pesoKg: unico.kg } : d.cuerpo;
  return { ...d, pesos, cuerpo };
}

// ---------- Metas ----------

/** La meta que sale de la fórmula. Su peso queda anotado hoy, si todavía no hay ninguno o si cambió. */
export function ponerCuerpo(d: D, cuerpo: Cuerpo, hoy: string): D {
  const con = { ...d, cuerpo, metaKcal: null };
  return pesoDe({ ...con, cuerpo: null }, hoy) === cuerpo.pesoKg ? con : ponerPeso(con, hoy, cuerpo.pesoKg);
}
export const ponerMetaAMano = (d: D, kcal: number): D => ({ ...d, metaKcal: Math.round(kcal) });
/** Vuelve a la que sale de los datos del cuerpo. */
export const usarMetaCalculada = (d: D): D => ({ ...d, metaKcal: null });
/** Cambia algo del cuerpo sin tocar una meta puesta a mano. Un peso nuevo queda anotado hoy. */
export function cambiarCuerpo(d: D, cambio: Partial<Cuerpo>, hoy: string): D {
  if (!d.cuerpo) return d;
  const con = { ...d, cuerpo: { ...d.cuerpo, ...cambio } };
  return cambio.pesoKg === undefined ? con : ponerPeso(con, hoy, cambio.pesoKg);
}
/** Se sigue anotando igual, pero sin comparar con nada. Los pesos anotados no se tocan. */
export const quitarMeta = (d: D): D => ({ ...d, cuerpo: null, metaKcal: null });
/** null para volver a la calculada */
export const ponerMetaAgua = (d: D, ml: number | null): D => ({ ...d, metaAguaMl: ml });

/** Lo que cambian las hojas de metas y de peso, para poder devolverlo todo junto. */
export const metasDe = ({ cuerpo, metaKcal, metaAguaMl, pesos, permisoPeso }: D) => ({ cuerpo, metaKcal, metaAguaMl, pesos, permisoPeso });

// ---------- Suplementos ----------

export const ponerSuplemento = (d: D, s: Suplemento, lugar?: number): D => ({ ...d, suplementos: poner(d.suplementos, s, lugar) });
/** Lo que ya se marcó se queda guardado: si se deshace, vuelve con su racha. */
export const quitarSuplemento = (d: D, id: string): D => ({ ...d, suplementos: quitar(d.suplementos, id) });

/** Marca o desmarca un suplemento en un día. */
export function marcarToma(d: D, fecha: string, id: string, si: boolean): D {
  const otros = (d.tomas[fecha] ?? []).filter((x) => x !== id);
  const ids = si ? [...otros, id] : otros;
  return { ...d, tomas: ponerDia(d.tomas, fecha, ids.length ? ids : null) };
}

// ---------- Permisos ----------

export const aceptar = (d: D, cuando: string): D => ({ ...d, permiso: cuando });
export const aceptarPeso = (d: D, cuando: string): D => ({ ...d, permisoPeso: d.permisoPeso || cuando });

/** Quita el peso y todo lo demás del cuerpo. Las metas quedan con el mismo número, como puestas a mano. */
export function sinPeso(d: D, hoy: string): D {
  const kg = pesoDe(d, hoy);
  return {
    ...d,
    permisoPeso: '',
    cuerpo: null,
    pesos: {},
    metaKcal: metaDe(d, hoy)?.kcal ?? null,
    metaAguaMl: d.metaAguaMl ?? (kg === null ? null : aguaDe(kg)),
  };
}
