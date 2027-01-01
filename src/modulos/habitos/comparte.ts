import { sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { delDia } from './cuentas';
import { planDeEjercicio, tocaEjercicio } from './deEjercicio';
import { losDeDormir } from './deDormir';
import type { DatosHabitos } from './tipos';

/** Hasta dónde se mira hacia atrás. */
const DIAS = 400;
/** Hasta dónde se dice qué días toca ejercicio: por lo menos lo que queda de este mes y todo el que sigue. */
const POR_DELANTE = 62;

/** Lo que Hábitos les deja ver a los demás módulos: cuántos se cumplieron cada día, sin decir cuáles, cuánta agua y cuánto ejercicio se propuso, y qué días, y cómo se llaman los de dormir. */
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
  // Con eso Salud lo muestra en Dormir, y los dos quieren dormir lo mismo.
  habitosDeSueno: (d) => losDeDormir(d).map((h) => ({ id: h.id, nombre: h.nombre, unido: h.solo === 'sueno' })),
  // Con eso Almanaque pone el ejercicio en sus días. Si uno se pasa, no se corre al siguiente.
  tareas: (d, hoy) =>
    Array.from({ length: POR_DELANTE }, (_, i) => sumarDias(hoy, i)).flatMap((fecha) =>
      tocaEjercicio(d, fecha, hoy) ? [{ id: `ejercicio ${fecha}`, fecha, nombre: 'Hacer ejercicio', dato: '', soloEseDia: true as const }] : [],
    ),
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
