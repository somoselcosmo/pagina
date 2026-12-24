import type { Comparte } from '../asuntos';
import type { DatosAlimentacion } from './tipos';

/** Lo que Alimentación les deja ver a los demás módulos. Avocado no se entera: esto mira lo que él ya guardó. */
export const comparte: Comparte<DatosAlimentacion> = {
  comidas: (d) => d.registros.map(({ id, fecha, comida, nombre, gramos, kcal }) => ({ id, fecha, comida, nombre, gramos, kcal })),
  agua: (d) => Object.entries(d.agua).map(([fecha, ml]) => ({ id: fecha, fecha, ml })),
  peso: (d) => Object.entries(d.pesos).map(([fecha, kg]) => ({ id: fecha, fecha, kg })),
};
