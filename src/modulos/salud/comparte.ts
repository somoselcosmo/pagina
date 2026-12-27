import { diasEntre } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { proxima, ultimasCuatro } from './cuentas';
import { QUE } from './ques';
import type { DatosSalud } from './tipos';

/** Después de tantos días sin medirse, deja de salir en la lista de lo que hay que hacer. */
const SE_CALLA = 14;

/** Lo que Salud les deja ver a los demás módulos: qué ejercicio se hizo y cuándo toca medirse. Lo que se midió no lo dice. */
export const comparte: Comparte<DatosSalud> = {
  ejercicio: (d) => d.movs.map(({ id, fecha, que, min, deHabito }) => ({ id, fecha, que, min, deHabito: !!deHabito })),
  movidos: (d, hoy) => ultimasCuatro(d, hoy).flatMap(({ lunes, dias }) => (dias === null ? [] : [{ id: lunes, semana: lunes, dias }])),
  tareas: (d, hoy) => {
    const fecha = proxima(d.tomas);
    return fecha && diasEntre(fecha, hoy) <= SE_CALLA ? [{ id: 'medirme', fecha, nombre: OTRA_VEZ, dato: '', en: 'medir' }] : [];
  },
  hechos: (d) => [
    ...d.movs.map(({ id, fecha, que, min }) => ({ id, fecha, nombre: min ? `${QUE[que].hacer} ${min} ${min === 1 ? 'minuto' : 'minutos'}` : QUE[que].hacer, en: 'mover' })),
    ...d.tomas.map(({ fecha }, i) => ({ id: `medidas ${fecha}`, fecha, nombre: i ? OTRA_VEZ : 'Medirme por primera vez' })),
  ],
};
const OTRA_VEZ = 'Medirme otra vez';
