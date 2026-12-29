import { deLista } from '../../base/deshacer';
import type { Recibe } from '../asuntos';
import { deMoverse } from '../ejercicio';
import { cambiarHabito, nuevoHabito, pausar, sembrar } from './cambios';
import { estadoEn, planActual } from './cuentas';
import { floresLibres } from './flores';
import { TODOS_LOS_DIAS, type DatosHabitos, type Habito, type Plan } from './tipos';

/*
 * Cuántos días por semana se piensa hacer ejercicio, según los hábitos sembrados. Es el mismo plan con el que Alimentación
 * calcula la comida.
 */

/** Con menos minutos, un día no cuenta como de ejercicio. Es lo mismo que pide Salud. */
const YA_CUENTA = 20;

/** Los que son de hacer ejercicio y siguen en la matera. Los que dicen que son cortos no cuentan. */
const losDeEjercicio = (d: DatosHabitos) =>
  d.habitos.filter((h) => {
    if (h.hasta) return false;
    const cual = deMoverse(h.nombre);
    return cual ? !cual.min || cual.min >= YA_CUENTA : h.solo === 'ejercicio';
  });

/** Los días de la semana en que toca al menos uno. Los de «unas veces por semana» van en los días que quedan libres. */
export function planDeEjercicio(d: DatosHabitos): { dias: number; habitos: number } {
  const planes = losDeEjercicio(d).map(planActual).filter((p) => !p.pausa);
  const fijos = new Set(planes.flatMap((p) => (p.veces ? [] : p.dias)));
  return { dias: Math.min(7, fijos.size + planes.reduce((t, p) => t + p.veces, 0)), habitos: planes.length };
}

/** Si ese día toca hacer ejercicio y falta. Los de «unas veces por semana» no tienen día. */
export const tocaEjercicio = (d: DatosHabitos, fecha: string, hoy: string) => losDeEjercicio(d).some((h) => !planActual(h).veces && estadoEn(h, fecha, hoy) === 'falta');

/** El mismo hábito, tantos días por semana. Los días que ya había escogido se respetan hasta donde alcance. */
function enTantos({ dias, veces }: Pick<Plan, 'dias' | 'veces'>, n: number): Pick<Plan, 'dias' | 'veces'> {
  if (n >= 7) return { dias: [...TODOS_LOS_DIAS], veces: 0 };
  if (veces || dias.length === 7) return { dias: [], veces: n };
  const faltan = TODOS_LOS_DIAS.filter((x) => !dias.includes(x));
  return { dias: [...dias.slice(0, n), ...faltan.slice(0, Math.max(0, n - dias.length))].sort((a, b) => a - b), veces: 0 };
}

const conDias = (d: DatosHabitos, h: Habito, n: number, hoy: string) => {
  const { nombre, rato, forma, color, solo } = h;
  const { meta, pausa, ...plan } = planActual(h);
  const quedo = cambiarHabito(d, h.id, { nombre, rato, forma, color, solo, meta, ...enTantos(plan, n) }, hoy);
  return pausa ? pausar(quedo, h.id, hoy, false) : quedo;
};

/** Otro módulo dice cuántos días va a hacer ejercicio: se cambia el hábito que ya hay, o se siembra uno. */
export const recibe: Recibe<DatosHabitos> = {
  planDeEjercicio: {
    anotar: (d, { dias, fecha }) => {
      const suyos = losDeEjercicio(d);
      const h = suyos.find((x) => !planActual(x).pausa) ?? suyos[0];
      if (h) return conDias(d, h, dias, fecha);
      const nuevo = nuevoHabito({ nombre: 'Hacer ejercicio', rato: 'dia', ...floresLibres(d)[0], solo: 'ejercicio', meta: 1, ...enTantos({ dias: [], veces: 1 }, dias) }, fecha);
      return sembrar(d, nuevo);
    },
    quitar: (d, _, antes, despues) => ({ ...d, habitos: deLista(d.habitos, antes.habitos, despues.habitos) }),
  },
};
