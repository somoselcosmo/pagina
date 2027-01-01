import { mesDe } from '../../base/fechas';
import { nuevoId } from '../../base/formato';
import { poner, quitar } from '../../base/listas';
import { cuantoLleva, cumplido, planActual } from './cuentas';
import { elDe } from '../ejercicio';
import { conHuecos, lugarLibre } from './losHuecos';
import type { DatosHabitos, Habito, Hueco, Plan, Solo } from './tipos';

/** Cada cambio devuelve otros datos: los de antes quedan iguales, para poder deshacer. */

/** Lo que se escoge al sembrar un hábito, y lo que después se puede cambiar. */
export type LoSuyo = Pick<Habito, 'nombre' | 'rato' | 'forma' | 'color' | 'icono' | 'solo'> & Pick<Plan, 'dias' | 'veces' | 'meta'>;

const cambiarUno = (d: DatosHabitos, id: string, hacer: (h: Habito) => Habito): DatosHabitos => ({ ...d, habitos: d.habitos.map((h) => (h.id === id ? hacer(h) : h)) });

/** El de hacer ejercicio y el de dormir van una vez al día. Si son más, se marca solo aquí. */
export const conCual = (solo: Solo, meta: number): Solo => ((solo === 'ejercicio' || solo === 'sueno') && meta > 1 ? '' : solo);

export const nuevoHabito = ({ dias, veces, meta, solo, ...suyo }: LoSuyo, hoy: string): Habito => ({
  id: nuevoId(),
  ...suyo,
  solo: conCual(solo, meta),
  planes: [{ desde: hoy, dias, veces, meta }],
  hasta: '',
  hechos: {},
  vistos: {},
});

export const sembrar = (d: DatosHabitos, h: Habito): DatosHabitos => ({ ...d, habitos: poner(d.habitos, h) });

const mismoPlan = (a: Omit<Plan, 'desde'>, b: Omit<Plan, 'desde'>) =>
  a.veces === b.veces && a.meta === b.meta && !a.pausa === !b.pausa && JSON.stringify(a.pide) === JSON.stringify(b.pide) && a.dias.join() === b.dias.join();

/** Desde hoy va de otra manera. Lo que ya pasó se sigue midiendo como era. */
export function conPlan(h: Habito, hoy: string, cambio: Partial<Omit<Plan, 'desde'>>): Habito {
  const { desde: _, pausa, pide, ...plan } = { ...planActual(h), ...cambio };
  const nuevo: Plan = { desde: hoy, ...plan, ...(pide && { pide }), ...(pausa && { pausa }) };
  if (mismoPlan(planActual(h), nuevo)) return h;
  const deAntes = h.planes.filter((p) => p.desde < hoy);
  const ultimo = deAntes.at(-1);
  // Si vuelve a ser como era ayer, no pasó nada.
  return { ...h, planes: ultimo && mismoPlan(ultimo, nuevo) ? deAntes : [...deAntes, nuevo] };
}

/** Los de otro ejercicio ya no lo cumplen, pero los días que ya se cumplieron no se pierden: quedan como marcados aquí. */
function conLoQueYaFue(h: Habito, nombre: string): Habito {
  const [era, es] = [elDe(h.nombre), elDe(nombre)];
  if (h.solo !== 'ejercicio' || (era.que === es.que && era.cualquiera === es.cualquiera)) return h;
  return { ...h, hechos: { ...Object.fromEntries(Object.keys(h.vistos).map((f) => [f, 1])), ...h.hechos } };
}

export const cambiarHabito = (d: DatosHabitos, id: string, { dias, veces, meta, solo, ...suyo }: LoSuyo, hoy: string) =>
  cambiarUno(d, id, (h) => {
    const suSolo = conCual(solo, meta);
    // Lo que pide el de dormir se pone al mirar en Salud (vistos.ts).
    return conPlan({ ...conLoQueYaFue(h, suyo.nombre), ...suyo, solo: suSolo }, hoy, { dias, veces, meta, ...(suSolo !== 'sueno' && { pide: undefined }) });
  });

export const pausar = (d: DatosHabitos, id: string, hoy: string, si: boolean) => cambiarUno(d, id, (h) => conPlan(h, hoy, { pausa: si || undefined } as Partial<Plan>));

/** Lo quita de la matera. Si se cumplió en otros meses, sigue en las materas de la repisa. */
export function quitarHabito(d: DatosHabitos, id: string, hoy: string): DatosHabitos {
  const h = d.habitos.find((x) => x.id === id);
  const enLaRepisa = h && [...Object.keys(h.hechos), ...Object.keys(h.vistos)].some((f) => mesDe(f) < mesDe(hoy));
  return enLaRepisa ? cambiarUno(d, id, (x) => ({ ...x, hasta: hoy })) : { ...d, habitos: quitar(d.habitos, id) };
}

const sinEse = (dias: Record<string, number>, fecha: string) => Object.fromEntries(Object.entries(dias).filter(([f]) => f !== fecha));

/** Deja ese día con tantas veces. Lo que se vio en otro módulo no se toca mientras se siga marcando solo. */
export const marcar = (d: DatosHabitos, id: string, fecha: string, veces: number): DatosHabitos =>
  cambiarUno(d, id, (h) => ({
    ...h,
    hechos: veces > 0 ? { ...h.hechos, [fecha]: Math.min(99, veces) } : sinEse(h.hechos, fecha),
    vistos: h.solo || !(fecha in h.vistos) ? h.vistos : sinEse(h.vistos, fecha),
  }));

/** Ese día quedó así en el otro módulo, con tantos vasos o con el ejercicio: aquí ya no hay nada marcado aparte. */
export const quedoAlla = (d: DatosHabitos, id: string, fecha: string, veces: number): DatosHabitos =>
  cambiarUno(d, id, (h) => ({ ...h, hechos: sinEse(h.hechos, fecha), vistos: veces > 0 ? { ...h.vistos, [fecha]: veces } : sinEse(h.vistos, fecha) }));

/** Una vez más, o una menos. Cuenta desde lo que hay guardado: así ningún toque se pierde, por seguidos que vayan. */
export function sumar(d: DatosHabitos, id: string, fecha: string, cuanto: 1 | -1): DatosHabitos {
  const h = d.habitos.find((x) => x.id === id);
  return h ? marcar(d, id, fecha, cuantoLleva(h, fecha) + cuanto) : d;
}

/** Un toque: suma una vez. Si ya estaba completo, devuelve la última. */
export function tocar(d: DatosHabitos, id: string, fecha: string): DatosHabitos {
  const h = d.habitos.find((x) => x.id === id);
  return h ? sumar(d, id, fecha, cumplido(h, fecha) ? -1 : 1) : d;
}

// ---------- Lo que se está dejando ----------

const cambiarHuecos = (d: DatosHabitos, hacer: (l: Hueco[]) => Hueco[]) => conHuecos(d, hacer(d.huecos));
const cambiarHueco = (d: DatosHabitos, id: string, hacer: (h: Hueco) => Hueco) => cambiarHuecos(d, (l) => l.map((h) => (h.id === id ? hacer(h) : h)));

export const nuevoHueco = (suyo: Pick<Hueco, 'nombre' | 'tapa'>, hoy: string): Omit<Hueco, 'lugar'> => ({ id: nuevoId(), ...suyo, desde: hoy, caidas: [], dejado: '' });

/** Empieza a dejar algo: se abre su grieta en la matera. */
export const dejar = (d: DatosHabitos, h: Omit<Hueco, 'lugar'>) => cambiarHuecos(d, (l) => poner(l, { ...h, lugar: lugarLibre(l) }));

/** Ese día cayó, o no. */
export const caer = (d: DatosHabitos, id: string, fecha: string, si: boolean) =>
  cambiarHueco(d, id, (h) => (h.caidas.includes(fecha) === si ? h : { ...h, caidas: si ? [...h.caidas, fecha].sort() : h.caidas.filter((f) => f !== fecha) }));

export const corregirHueco = (d: DatosHabitos, id: string, suyo: Pick<Hueco, 'nombre' | 'tapa'>) => cambiarHueco(d, id, (h) => ({ ...h, ...suyo }));

/** Se va del todo, también de las materas de la repisa. */
export const quitarHueco = (d: DatosHabitos, id: string) => cambiarHuecos(d, (l) => quitar(l, id));

/** Quedó sellado: sale de la lista, y su cicatriz se queda en la matera. */
export const yaLoDeje = (d: DatosHabitos, id: string, hoy: string) => cambiarHueco(d, id, (h) => ({ ...h, dejado: hoy }));

/** Volvió a pasar: vuelve a la lista. Si su sitio ya es de otro, toma uno libre. */
export const volverADejar = (d: DatosHabitos, id: string) =>
  cambiarHuecos(d, (l) => {
    const otros = l.filter((h) => h.id !== id);
    return l.map((h) => (h.id !== id ? h : { ...h, dejado: '', lugar: otros.some((x) => !x.dejado && x.lugar === h.lugar) ? lugarLibre(otros) : h.lugar }));
  });
