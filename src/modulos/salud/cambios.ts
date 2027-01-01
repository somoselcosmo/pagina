import { isoDe } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { loQueVa } from './cuentas';
import type { Dicho } from './entender';
import { conVersion, porFecha } from './orden';
import { comoSuele } from './ques';
import { TOPE, type Cita, type DatosSalud, type Emergencia, type Id, type Medido, type MetaDeSueno, type Mov, type Noche, type Que, type Quiere, type Remedio, type Sentido, type Toma, type Vacia, type Zona } from './tipos';

/** Cada cambio devuelve otros datos: los de antes quedan iguales, para poder deshacer. */

/** Lo que se escoge al anotar. */
export type LoSuyo = Omit<Mov, 'id' | 'deHabito'>;

const conMovs = (d: DatosSalud, movs: Mov[]): DatosSalud => conVersion({ ...d, movs: porFecha(movs) });
export const anotar = (d: DatosSalud, suyo: LoSuyo): DatosSalud => conMovs(d, [...d.movs, { id: nuevoId(), ...suyo }]);
export const borrar = (d: DatosSalud, id: string): DatosSalud => conMovs(d, quitar(d.movs, id));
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

// ---------- El sueño ----------

/** Lo que se escoge de una noche. */
export type LoDeNoche = Omit<Noche, 'id'>;
export const acostarse = (d: DatosSalud, ahora: number): DatosSalud => conVersion({ ...d, acostado: ahora });
export const levantarse = (d: DatosSalud): DatosSalud => conVersion({ ...d, acostado: 0 });
/** La pone o cambia la de ese día. `desperto` es si con ella se acaba la noche que estaba pasando. */
export const ponerNoche = (d: DatosSalud, suya: LoDeNoche, desperto = false): DatosSalud => conVersion({ ...d, noches: porFecha(poner(d.noches, { id: suya.fecha, ...suya })), acostado: desperto ? 0 : d.acostado });
export const borrarNoche = (d: DatosSalud, fecha: string): DatosSalud => conVersion({ ...d, noches: quitar(d.noches, fecha) });
export const conSueno = (d: DatosSalud, sueno: MetaDeSueno): DatosSalud => conVersion({ ...d, sueno });

// ---------- El cuerpo ----------

export const medirZona = (d: DatosSalud, fecha: string, zona: Zona, cm: number): DatosSalud => conVersion({ ...d, cuerpo: porFecha(poner(d.cuerpo, { ...d.cuerpo.find((m) => m.id === fecha), [zona]: cm, id: fecha, fecha } as Medido)) });
export function borrarZona(d: DatosSalud, fecha: string, zona: Zona): DatosSalud {
  const { [zona]: _, ...queda } = d.cuerpo.find((m) => m.id === fecha) ?? { id: fecha, fecha };
  return conVersion({ ...d, cuerpo: Object.keys(queda).length > 2 ? poner(d.cuerpo, queda as Medido) : quitar(d.cuerpo, fecha) });
}
export const conZonas = (d: DatosSalud, zonas: readonly Zona[]): DatosSalud => conVersion({ ...d, zonas: [...zonas] });
export const conQuiere = (d: DatosSalud, quiere: Quiere | ''): DatosSalud => conVersion({ ...d, quiere });

/** Todo lo que se escribió de una vez en Registros. */
export const anotarTodo = (d: DatosSalud, dichos: readonly Dicho[]): DatosSalud =>
  dichos.reduce((va, { es, ...x }) => ('zona' in x ? medirZona(va, x.fecha, x.zona, x.cm) : anotar(va, x)), d);

// ---------- El cronómetro ----------

export const arrancar = (d: DatosSalud, que: Que, ahora: number): DatosSalud => ({ ...d, marcha: { que, empezo: ahora, desde: ahora, lleva: 0, corre: true } });
export const pausar = (d: DatosSalud, ahora: number): DatosSalud => (d.marcha?.corre ? { ...d, marcha: { ...d.marcha, lleva: loQueVa(d.marcha, ahora), corre: false } } : d);
export const seguir = (d: DatosSalud, ahora: number): DatosSalud => (d.marcha && !d.marcha.corre ? { ...d, marcha: { ...d.marcha, desde: ahora, corre: true } } : d);
export const descartar = (d: DatosSalud): DatosSalud => ({ ...d, marcha: null });
/** Lo que quedaría anotado si se terminara ahora: en el día en que empezó. */
export const loAnotado = ({ marcha }: DatosSalud, ahora: number): LoSuyo | undefined =>
  marcha ? { fecha: isoDe(new Date(marcha.empezo)), que: marcha.que, min: Math.round(loQueVa(marcha, ahora) / 60_000), como: comoSuele(marcha.que) } : undefined;
export const terminar = (d: DatosSalud, suyo: LoSuyo): DatosSalud => anotar(descartar(d), suyo);

// ---------- Las citas ----------

export type LoDeCita = Pick<Cita, 'que' | 'fecha' | 'hora' | 'donde'>;
const conCitas = (d: DatosSalud, citas: Cita[]): DatosSalud => ({ ...d, citas: porFecha(citas) });
const enCita = (d: DatosSalud, id: string, hacer: (c: Cita) => Cita): DatosSalud => conCitas(d, d.citas.map((c) => (c.id === id ? hacer(c) : c)));

/** La pone o, si ya está, la cambia sin tocar lo que le va a preguntar. */
export const ponerCita = (d: DatosSalud, id: string, suyo: LoDeCita): DatosSalud => conCitas(d, poner(d.citas, { preguntas: [], ...d.citas.find((c) => c.id === id), ...suyo, id }));
export const borrarCita = (d: DatosSalud, id: string): DatosSalud => ({ ...d, citas: quitar(d.citas, id) });
export const preguntar = (d: DatosSalud, id: string, que: string): DatosSalud => enCita(d, id, (c) => (c.preguntas.includes(que) ? c : { ...c, preguntas: [...c.preguntas, que] }));
export const quitarPregunta = (d: DatosSalud, id: string, que: string): DatosSalud => enCita(d, id, (c) => ({ ...c, preguntas: c.preguntas.filter((p) => p !== que) }));
/** Lo que costó quedó en ese gasto. */
export const conGasto = (d: DatosSalud, id: string, gasto: string): DatosSalud => enCita(d, id, (c) => ({ ...c, gasto }));

// ---------- Lo que toma ----------

export type LoDeRemedio = Pick<Remedio, 'nombre' | 'dice' | 'alDia' | 'quedan'>;
/** Lo que trae una caja, si no se sabe. */
export const UNA_CAJA = 30;
const enRemedio = (d: DatosSalud, id: string, hacer: (r: Remedio) => Remedio): DatosSalud => ({ ...d, remedios: d.remedios.map((r) => (r.id === id ? hacer(r) : r)) });

export const agregarRemedio = (d: DatosSalud, suyo: LoDeRemedio): DatosSalud => ({ ...d, remedios: [...d.remedios, { id: nuevoId(), ...suyo, trae: suyo.quedan || UNA_CAJA, fecha: '', veces: 0, pedido: '' }] });
/** Si deja de contarlas, ya no hay cuándo pedir más. */
export const cambiarRemedio = (d: DatosSalud, id: string, suyo: LoDeRemedio): DatosSalud => enRemedio(d, id, (r) => ({ ...r, ...suyo, veces: Math.min(r.veces, suyo.alDia), ...(suyo.quedan === null && { pedido: '' }) }));
export const borrarRemedio = (d: DatosSalud, id: string): DatosSalud => ({ ...d, remedios: quitar(d.remedios, id) });

/** Cuántas lleva hoy. */
export const llevaHoy = (r: Pick<Remedio, 'fecha' | 'veces'>, hoy: string) => (r.fecha === hoy ? r.veces : 0);
/** «Si me duele», «Cuando haya alergia»: no es de todos los días. */
const soloAVeces = (dice: string) => /^(s[oó]lo |[uú]nicamente )?(si|cuando|en caso)\b/i.test(dice.trim());
/** De lo que se toma todos los días, cuántas van hoy y cuántas son. */
export function loDeHoy({ remedios }: Pick<DatosSalud, 'remedios'>, hoy: string): { van: number; son: number } {
  const diarios = remedios.filter((r) => !soloAVeces(r.dice));
  return { van: diarios.reduce((n, r) => n + llevaHoy(r, hoy), 0), son: diarios.reduce((n, r) => n + r.alDia, 0) };
}
/** Se tomó una más. Si hoy ya estaban todas, devuelve la última: se marcó sin querer. */
export const tomar = (d: DatosSalud, id: string, hoy: string): DatosSalud =>
  enRemedio(d, id, (r) => {
    const una = llevaHoy(r, hoy) < r.alDia ? 1 : -1;
    const veces = llevaHoy(r, hoy) + una;
    return { ...r, fecha: veces ? hoy : '', veces, quedan: r.quedan === null ? null : Math.max(0, r.quedan - una) };
  });
/** Quedó en la lista de mercado. */
export const pedir = (d: DatosSalud, id: string, hoy: string): DatosSalud => enRemedio(d, id, (r) => ({ ...r, pedido: hoy }));
/** Las que quedan al comprar más. */
export const conLasNuevas = (r: Pick<Remedio, 'quedan'>, trae: number) => Math.min(TOPE.quedan[1], (r.quedan ?? 0) + trae);
export const comprar = (d: DatosSalud, id: string, trae: number): DatosSalud => enRemedio(d, id, (r) => ({ ...r, pedido: '', trae, quedan: conLasNuevas(r, trae) }));

// ---------- Lo que sintió, y lo de una emergencia ----------

export type LoDeSentido = Omit<Sentido, 'id'>;
/** Lo anota o, con el `id` de algo que ya estaba, lo cambia. */
export const sentir = (d: DatosSalud, suyo: LoDeSentido, id = nuevoId()): DatosSalud => ({ ...d, senti: porFecha(poner(d.senti, { id, ...suyo })) });
export const borrarSentido = (d: DatosSalud, id: string): DatosSalud => ({ ...d, senti: quitar(d.senti, id) });
export const conEstaEmergencia = (d: DatosSalud, emergencia: Emergencia): DatosSalud => ({ ...d, emergencia });
