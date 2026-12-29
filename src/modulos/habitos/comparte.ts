import { sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { delDia } from './cuentas';
import { planDeEjercicio } from './deEjercicio';
import type { DatosHabitos } from './tipos';

/** Hasta dónde se mira hacia atrás. */
const DIAS = 400;

/** Lo que Hábitos les deja ver a los demás módulos: cuántos se cumplieron cada día, sin decir cuáles, y cuánta agua y cuánto ejercicio se propuso. */
export const comparte: Comparte<DatosHabitos> = {
  cumplidos: (d, hoy) => {
    const empezo = d.habitos.map((h) => h.planes[0].desde).sort()[0];
    if (!empezo) return [];
    const l = [];
    for (let f = hoy, i = 0; f >= empezo && i < DIAS; f = sumarDias(f, -1), i++) {
      const { hechos, total } = delDia(d, f, hoy);
      if (total) l.push({ id: f, fecha: f, hechos, total });
    }
    return l;
  },
  // Con eso Alimentación calcula la meta de comida, y Salud dice cuántos van de los que se propuso.
  planDeEjercicio: (d) => {
    const plan = planDeEjercicio(d);
    return plan.dias ? [{ id: 'plan', ...plan }] : [];
  },
  // Con eso Alimentación sabe si muestra el agua, y hasta dónde se llena.
  vasos: (d, hoy) =>
    d.habitos.flatMap((h) =>
      h.solo !== 'agua'
        ? []
        : h.planes.flatMap((p, i) => {
            // Si se sembró con la fecha del celular adelantada, vale desde hoy.
            const desde = i === 0 && p.desde > hoy ? hoy : p.desde;
            return p.pausa ? [] : [{ id: `${h.id} ${p.desde}`, desde, hasta: h.planes[i + 1]?.desde ?? h.hasta, meta: p.meta }];
          }),
    ),
};
