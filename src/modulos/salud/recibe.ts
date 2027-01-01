import { deLista } from '../../base/deshacer';
import { quitar } from '../../base/listas';
import type { Recibe } from '../asuntos';
import { conSueno, ponerNoche } from './cambios';
import { porFecha } from './orden';
import { comoSuele } from './ques';
import { QUES, TOPE, type DatosSalud } from './tipos';

/** Lo que otro módulo le puede pedir a Salud que anote: el ejercicio de un hábito, al marcarlo o al devolverlo, una noche, y cuánto quiere dormir. */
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
  noche: {
    // Si ya estaba, se corrigen las horas: cómo amaneció sigue igual.
    anotar: (d, { fecha, dormi, desperto }) => ponerNoche(d, { ...d.noches.find((n) => n.fecha === fecha), fecha, dormi, desperto }),
    quitar: (d, _, antes, despues) => ({ ...d, noches: porFecha(deLista(d.noches, antes.noches, despues.noches)) }),
  },
  metaDeSueno: {
    anotar: (d, { min }) => conSueno(d, { ...d.sueno, meta: Math.min(TOPE.sueno[1], Math.max(TOPE.sueno[0], min)) }),
    quitar: (d, _, antes, despues) => (d.sueno === despues.sueno ? { ...d, sueno: antes.sueno } : d),
  },
};
