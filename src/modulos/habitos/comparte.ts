import { sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { delDia } from './cuentas';
import type { DatosHabitos } from './tipos';

/** Hasta dónde se mira hacia atrás. */
const DIAS = 400;

/** Lo que Hábitos les deja ver a los demás módulos: cuántos se cumplieron cada día, sin decir cuáles. */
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
};
