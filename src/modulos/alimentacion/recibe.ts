import type { Recibe } from '../asuntos';
import { MAXIMO_DIA_ML, VASO_ML } from './avocado/lib/agua';
import { esNivel } from './nivelDeEjercicio';
import { claveDelPlan, conActividad } from './plan';
import type { DatosAlimentacion, PorDia } from './tipos';

const conDia = (agua: PorDia<number>, fecha: string, ml = 0): PorDia<number> => {
  const { [fecha]: _, ...demas } = agua;
  return ml > 0 ? { ...demas, [fecha]: Math.min(MAXIMO_DIA_ML, ml) } : demas;
};

/** Lo que otro módulo le puede pedir a Alimentación que anote. Queda igual que si se hubiera hecho aquí. */
export const recibe: Recibe<DatosAlimentacion> = {
  agua: {
    anotar: (d, { fecha, vasos }) => ({ ...d, permiso: d.permiso || new Date().toISOString(), agua: conDia(d.agua, fecha, vasos * VASO_ML) }),
    // Si después se anotó otra cosa ese día, manda lo de después.
    quitar: (d, { fecha }, antes, despues) => (d.agua[fecha] === despues.agua[fecha] ? { ...d, agua: conDia(d.agua, fecha, antes.agua[fecha]) } : d),
  },
  metaDeComida: {
    anotar: (d, { nivel, fecha, plan }) => (d.cuerpo && esNivel(nivel) ? { ...conActividad(d, nivel, fecha), planVisto: plan ? claveDelPlan(nivel, plan) : '' } : d),
    quitar: (d, _, antes, despues) =>
      d.cuerpo && antes.cuerpo && d.cuerpo.actividad === despues.cuerpo?.actividad ? { ...d, cuerpo: { ...d.cuerpo, actividad: antes.cuerpo.actividad }, nivelVisto: antes.nivelVisto, planVisto: antes.planVisto } : d,
  },
};
