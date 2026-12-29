/*
 * El plan de ejercicio es uno solo, aunque se diga en dos partes: en Hábitos, qué días, y en Alimentación, cuánto, para la
 * meta de comida. Aquí se mira si dicen lo mismo, y se siembra el hábito si solo se dijo en Alimentación.
 * Cómo se decidió está en notas/39-un-solo-plan-de-ejercicio.md.
 */
import { ajustes } from '../../base/ajustes';
import { hoyISO } from '../../base/fechas';
import { verCartelera, type Colgado } from '../cartelera';
import { encargar, hayQuien } from '../encargos';
import { calcularMeta } from './avocado/lib/calculos';
import { perfilDe } from './cuentas';
import { alimentacion } from './datos';
import type { Cuerpo, DatosAlimentacion } from './tipos';

type Actividad = Cuerpo['actividad'];

/** Los días por semana que dice cada respuesta de Avocado. */
export const RANGO: Record<Actividad, readonly [desde: number, hasta: number]> = { sedentario: [0, 0], ligero: [1, 2], moderado: [3, 5], activo: [6, 7], muy_activo: [7, 7] };
/** Los que se siembran, si no se ha dicho cuáles: la mitad del rango. */
const SE_SIEMBRAN: Record<Actividad, number> = { sedentario: 0, ligero: 2, moderado: 4, activo: 6, muy_activo: 7 };

/** La respuesta que va con esos días. La del trabajo físico no sale de los días: eso solo lo sabe la persona. */
export const actividadDe = (dias: number): Actividad => (dias < 1 ? 'sedentario' : dias < 3 ? 'ligero' : dias < 6 ? 'moderado' : 'activo');

/** '6 o 7', 'de 3 a 5' */
export const enRango = (actividad: Actividad) => {
  const [desde, hasta] = RANGO[actividad];
  return hasta - desde > 1 ? `de ${desde} a ${hasta}` : desde === hasta ? `${hasta}` : `${desde} o ${hasta}`;
};

/** Con qué se guarda que ya contestó: si cambia una de las dos cosas, se vuelve a preguntar. */
export const claveDelPlan = (actividad: string, dias: number) => `${actividad} ${dias}`;

export interface Opcion {
  actividad: Actividad;
  kcal: number;
}
export type Pregunta =
  /** Dijo «Todos los días y trabajo físico»: cambia mucho la meta, y se confirma que el trabajo sí es así */
  | { que: 'trabajo'; de: Opcion; a: Opcion }
  /** Los días de Hábitos no van con lo que dijo aquí. `subirA` son los días que sí irían, si hay un solo hábito y se puede cambiar */
  | { que: 'dias'; de: Opcion; a: Opcion; dias: number; pasarA: number | null };

/** Lo que hay que preguntarle para que el plan sea uno solo. null si cuadra, si ya contestó, o si la meta no depende del ejercicio. */
export function preguntar(d: DatosAlimentacion, plan: Colgado<'planDeEjercicio'>): Pregunta | null {
  const perfil = perfilDe(d);
  if (!perfil || d.metaKcal !== null) return null;
  const opcion = (actividad: Actividad): Opcion => ({ actividad, kcal: calcularMeta({ ...perfil, actividad }).kcal });
  const de = opcion(perfil.actividad);
  if (de.actividad === 'muy_activo') {
    const a = opcion('activo');
    return d.planVisto.startsWith('muy_activo') || a.kcal === de.kcal ? null : { que: 'trabajo', de, a };
  }
  const { dias = 0, habitos = 0 } = plan?.[0] ?? {};
  const [desde, hasta] = RANGO[de.actividad];
  if (!dias || (dias >= desde && dias <= hasta) || d.planVisto === claveDelPlan(de.actividad, dias)) return null;
  const a = opcion(actividadDe(dias));
  // Con los mínimos de Avocado, dos respuestas pueden dar la misma meta.
  if (a.kcal === de.kcal) return null;
  return { que: 'dias', de, a, dias, pasarA: habitos === 1 && hasta ? (dias < desde ? desde : hasta) : null };
}

export const conActividad = (d: DatosAlimentacion, actividad: Actividad, hoy: string): DatosAlimentacion =>
  d.cuerpo ? { ...d, cuerpo: { ...d.cuerpo, actividad }, nivelVisto: hoy, planVisto: '' } : d;

/** Lo que cambia al contestar cuánto ejercicio va a hacer: si no hay un hábito, falta sembrarlo. */
export const alContestar = (d: DatosAlimentacion, cuerpo: Cuerpo | null | undefined, hoy: string): Partial<DatosAlimentacion> =>
  cuerpo && cuerpo.actividad !== d.cuerpo?.actividad ? { nivelVisto: hoy, planVisto: '', porSembrar: SE_SIEMBRAN[cuerpo.actividad] > 0 } : {};

/** En la lista de Avocado, la que va con los días que ya se pusieron en Hábitos lo dice. */
export function conTusDias<T extends { valor: Actividad; detalle: string }>(opciones: T[]): T[] {
  const dias = verCartelera('planDeEjercicio')?.[0]?.dias;
  if (!dias) return opciones;
  const suya = actividadDe(dias);
  return opciones.map((o) => (o.valor === suya ? { ...o, detalle: `Va con ${dias === 1 ? 'el día' : `los ${dias} días`} que pusiste en Hábitos` } : o));
}

// ---------- El hábito que falta sembrar ----------

/** Lo que hace la pantalla de Alimentación, si está abierta. */
export const enPantalla: {
  /** Lo que sigue no lo cambió Avocado, pero no lo tiene que leer otra vez */
  noEsDeAvocado?: () => void;
  /** Contestó otra cosa sobre el ejercicio */
  alCambiar?: () => void;
  alSembrar?: (dias: number, deshacer: () => Promise<unknown>) => void;
} = {};
/** Se entra a contestar la pregunta: viene de Inicio. */
export const alLlegar: { aPreguntar?: true } = {};

let ocupado = false;
/** Siembra el hábito si falta. Si Hábitos no está, queda guardado que falta, y se siembra cuando se agregue. */
async function sembrarSiFalta() {
  const d = alimentacion.valor();
  if (ocupado || !d.porSembrar || !d.cuerpo || !hayQuien('planDeEjercicio')) return;
  ocupado = true;
  // Que la pantalla se entere primero de lo que se acaba de guardar: si no, creería que ese cambio era este.
  await Promise.resolve();
  const ya = (x: DatosAlimentacion): DatosAlimentacion => ({ ...x, porSembrar: false });
  try {
    enPantalla.noEsDeAvocado?.();
    if (verCartelera('planDeEjercicio')?.length) await alimentacion.cambiar(ya);
    else {
      const dias = SE_SIEMBRAN[d.cuerpo.actividad];
      const alReves = await encargar(alimentacion, ya, 'planDeEjercicio', { id: 'plan', dias, fecha: hoyISO() });
      enPantalla.alSembrar?.(dias, () => {
        enPantalla.noEsDeAvocado?.();
        return alReves((x) => x);
      });
    }
  } catch (e) {
    console.error(e); // sigue anotado que falta: se intenta la próxima vez
  } finally {
    ocupado = false;
  }
}

/** Desde que abre la app: puede que Hábitos se agregue mucho después. */
export function vigilarPlan() {
  alimentacion.suscribir(sembrarSiFalta);
  ajustes.suscribir(sembrarSiFalta);
  sembrarSiFalta();
}
