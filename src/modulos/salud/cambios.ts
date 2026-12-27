import { isoDe } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { loQueVa } from './cuentas';
import { porFecha } from './orden';
import { comoSuele } from './ques';
import type { DatosSalud, Id, Mov, Que, Toma, Vacia } from './tipos';

/** Cada cambio devuelve otros datos: los de antes quedan iguales, para poder deshacer. */

/** Lo que se escoge al anotar. */
export type LoSuyo = Omit<Mov, 'id' | 'deHabito'>;

const conMovs = (d: DatosSalud, movs: Mov[]): DatosSalud => ({ ...d, movs: porFecha(movs) });
export const anotar = (d: DatosSalud, suyo: LoSuyo): DatosSalud => conMovs(d, [...d.movs, { id: nuevoId(), ...suyo }]);
export const borrar = (d: DatosSalud, id: string): DatosSalud => ({ ...d, movs: quitar(d.movs, id) });
/** Lo que marcó un hábito, al cambiarlo pasa a ser de aquí: allá ya no se quita. Si se le cambia el día va con otro id, para que ese día se pueda volver a marcar. */
export function corregir(d: DatosSalud, id: string, suyo: LoSuyo): DatosSalud {
  const era = d.movs.find((m) => m.id === id);
  return era?.deHabito && era.fecha !== suyo.fecha ? anotar(borrar(d, id), suyo) : conMovs(d, poner(d.movs, { id, ...suyo }));
}

export const conMeta = (d: DatosSalud, meta: number): DatosSalud => ({ ...d, meta });
export const contarSemana = (d: DatosSalud, lunes: string, fue: Vacia): DatosSalud => ({ ...d, vacias: { ...d.vacias, [lunes]: fue } });

// ---------- Las medidas ----------

/** Lo que se midió ese día. Si ya había algo, se completa. */
export const medir = (d: DatosSalud, fecha: string, valores: Partial<Record<Id, number>>): DatosSalud => ({
  ...d,
  tomas: porFecha(poner(d.tomas, { ...d.tomas.find((t) => t.id === fecha), ...valores, id: fecha, fecha } as Toma)),
});
/** Quita una medida de un día. Si era la única, se va el día. */
export function borrarMedida(d: DatosSalud, fecha: string, id: Id): DatosSalud {
  const { [id]: _, ...queda } = d.tomas.find((t) => t.id === fecha) ?? { id: fecha, fecha };
  return { ...d, tomas: Object.keys(queda).length > 2 ? poner(d.tomas, queda as Toma) : quitar(d.tomas, fecha) };
}

// ---------- El cronómetro ----------

export const arrancar = (d: DatosSalud, que: Que, ahora: number): DatosSalud => ({ ...d, marcha: { que, empezo: ahora, desde: ahora, lleva: 0, corre: true } });
export const pausar = (d: DatosSalud, ahora: number): DatosSalud => (d.marcha?.corre ? { ...d, marcha: { ...d.marcha, lleva: loQueVa(d.marcha, ahora), corre: false } } : d);
export const seguir = (d: DatosSalud, ahora: number): DatosSalud => (d.marcha && !d.marcha.corre ? { ...d, marcha: { ...d.marcha, desde: ahora, corre: true } } : d);
export const descartar = (d: DatosSalud): DatosSalud => ({ ...d, marcha: null });
/** Lo que quedaría anotado si se terminara ahora: en el día en que empezó. */
export const loAnotado = ({ marcha }: DatosSalud, ahora: number): LoSuyo | undefined =>
  marcha ? { fecha: isoDe(new Date(marcha.empezo)), que: marcha.que, min: Math.round(loQueVa(marcha, ahora) / 60_000), como: comoSuele(marcha.que) } : undefined;
export const terminar = (d: DatosSalud, suyo: LoSuyo): DatosSalud => anotar(descartar(d), suyo);
