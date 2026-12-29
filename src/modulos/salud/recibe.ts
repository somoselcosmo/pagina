import { deLista } from '../../base/deshacer';
import { quitar } from '../../base/listas';
import type { Recibe } from '../asuntos';
import { porFecha } from './orden';
import { comoSuele } from './ques';
import { QUES, TOPE, type DatosSalud } from './tipos';

/** Lo que otro módulo le puede pedir a Salud que anote: el hábito de hacer ejercicio, al marcarlo o al devolverlo. */
export const recibe: Recibe<DatosSalud> = {
  ejercicio: {
    anotar: (d, { id, fecha, que, min, hecho }) => {
      const esta = d.movs.find((m) => m.id === id);
      if (!hecho) return esta?.deHabito ? { ...d, movs: quitar(d.movs, id) } : d;
      // El mismo, y ahora dice cuánto duró.
      if (esta) return esta.deHabito && min && min !== esta.min ? { ...d, movs: d.movs.map((m) => (m === esta ? { ...m, min: Math.min(TOPE.min[1], min) } : m)) } : d;
      const suyo = QUES.find((q) => q === que) ?? 'otro';
      return { ...d, movs: porFecha([...d.movs, { id, fecha, que: suyo, min: Math.min(TOPE.min[1], min), como: comoSuele(suyo), deHabito: true }]) };
    },
    quitar: (d, _, antes, despues) => ({ ...d, movs: porFecha(deLista(d.movs, antes.movs, despues.movs)) }),
  },
};
