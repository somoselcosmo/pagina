import { sumarDias } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { ANTES, comoSeDice } from './cocina/nombres';
import { losNiveles } from './nivelDeEjercicio';
import type { DatosAlimentacion } from './tipos';

/** Lo del menú: qué se cocina cada día, y lo que hay que dejar listo la noche antes. */
const delMenu = ({ cocina: { menu, recetas } }: DatosAlimentacion) =>
  Object.entries(menu).flatMap(([fecha, platos]) =>
    platos.flatMap(({ receta, personas, hecho, listo }, i) => {
      const [nombre, antes, id] = [comoSeDice(receta, recetas), ANTES[receta], `${fecha} ${i} ${receta}`];
      if (!nombre) return [];
      return [
        { id, fecha, nombre: `Cocinar ${nombre}`, dato: `para ${personas}`, ya: !!hecho },
        // Si se cocinó sin marcarlo, no se sabe si se dejó.
        ...(antes && (listo || !hecho) ? [{ id: `${id} antes`, fecha: sumarDias(fecha, -1), nombre: `Dejar ${antes}`, dato: 'en la noche', ya: !!listo }] : []),
      ];
    }),
  );

/** Lo que Alimentación les deja ver a los demás módulos. Avocado no se entera: esto mira lo que él ya guardó. */
export const comparte: Comparte<DatosAlimentacion> = {
  comidas: (d) => d.registros.map(({ id, fecha, comida, nombre, gramos, kcal }) => ({ id, fecha, comida, nombre, gramos, kcal })),
  agua: (d) => Object.entries(d.agua).map(([fecha, ml]) => ({ id: fecha, fecha, ml })),
  peso: (d) => Object.entries(d.pesos).map(([fecha, kg]) => ({ id: fecha, fecha, kg })),
  metaDePeso: (d) => (d.cuerpo ? [{ id: 'meta', quiere: d.cuerpo.objetivo }] : []),
  suplementos: (d) => d.suplementos.map(({ id, nombre, cantidad = '' }) => ({ id, nombre, cantidad })),
  metasDeComida: losNiveles,
  // Lo que no se cocinó en su día ya no se hace: no queda atrasado.
  tareas: (d, hoy) => delMenu(d).flatMap(({ ya, ...x }) => (ya || x.fecha < hoy ? [] : [{ ...x, en: 'cocina', soloEseDia: true }])),
  // Lo de un día que no ha llegado se pudo adelantar: ese día ya no toca, y hoy no estaba en el menú.
  hechos: (d, hoy) => delMenu(d).flatMap(({ ya, id, fecha, nombre }) => (ya && fecha <= hoy ? [{ id, fecha, nombre, en: 'cocina' }] : [])),
};
