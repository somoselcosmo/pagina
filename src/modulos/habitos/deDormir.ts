import type { Recibe } from '../asuntos';
import { conHoras, deDormir } from '../dormir';
import { conCual, nuevoHabito, sembrar } from './cambios';
import { planActual } from './cuentas';
import { sinCambio } from './deshacer';
import { floresLibres } from './flores';
import { TODOS_LOS_DIAS, type DatosHabitos } from './tipos';

/*
 * Los hábitos de dormir, para Salud: allá se ve el que hay, y se puede sembrar o unir uno. Cuánto se quiere dormir es una
 * sola meta, la de Salud: si cambia allá, el que la dice en su nombre cambia aquí.
 */

/** Los que siguen en la matera. Los unidos van primero. */
export const losDeDormir = (d: DatosHabitos) => d.habitos.filter((h) => !h.hasta && (h.solo === 'sueno' || deDormir(h.nombre))).sort((a, b) => Number(b.solo === 'sueno') - Number(a.solo === 'sueno'));

export const deSueno: Recibe<DatosHabitos> = {
  habitoDeSueno: {
    anotar: (d, { min, fecha }) => {
      const l = losDeDormir(d);
      if (!l.length) return sembrar(d, nuevoHabito({ nombre: conHoras('Dormir 7 horas', min), rato: 'manana', ...floresLibres(d)[0], solo: 'sueno', dias: [...TODOS_LOS_DIAS], veces: 0, meta: 1 }, fecha));
      // Si ya hay unidos, solo cambian ellos. Si no, se une el primero.
      const suyos = new Set((l[0].solo === 'sueno' ? l.filter((h) => h.solo === 'sueno') : l.slice(0, 1)).map((h) => h.id));
      return { ...d, habitos: d.habitos.map((h) => (suyos.has(h.id) ? { ...h, nombre: conHoras(h.nombre, min), solo: conCual('sueno', planActual(h).meta) } : h)) };
    },
    quitar: (d, _, antes, despues) => sinCambio(d, antes, despues),
  },
};
