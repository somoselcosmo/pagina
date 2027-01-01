import { diasEntre } from '../../base/fechas';
import type { Comparte } from '../asuntos';
import { proxima, ultimasCuatro } from './cuentas';
import { QUE } from './ques';
import { dura, hm, limiteDe } from './sueno/cuentas';
import type { DatosSalud } from './tipos';

/** Después de tantos días sin medirse, deja de salir en la lista de lo que hay que hacer. */
export const SE_CALLA = 14;

/** Lo que Salud les deja ver a los demás módulos: qué ejercicio se hizo, cuánto se durmió y a qué hora, cuánto se quiere dormir, cuándo toca medirse y qué día hay una cita. No dice lo que se midió, ni con quién es la cita, ni nada más de lo del médico. */
export const comparte: Comparte<DatosSalud> = {
  ejercicio: (d) => d.movs.map(({ id, fecha, que, min, deHabito }) => ({ id, fecha, que, min, deHabito: !!deHabito })),
  movidos: (d, hoy) => ultimasCuatro(d, hoy).flatMap(({ lunes, dias }) => (dias === null ? [] : [{ id: lunes, semana: lunes, dias }])),
  noches: (d) => d.noches.map((n) => ({ id: n.id, fecha: n.fecha, min: dura(n), dormi: n.dormi })),
  metaDeSueno: (d) => [{ id: 'meta', min: d.sueno.meta, antes: limiteDe(d.sueno) }],
  tareas: (d, hoy) => {
    const fecha = proxima(d.tomas);
    return [
      ...(fecha && diasEntre(fecha, hoy) <= SE_CALLA ? [{ id: 'medirme', fecha, nombre: OTRA_VEZ, dato: '', en: 'medir' }] : []),
      ...d.citas.flatMap((c) => (c.fecha < hoy ? [] : [{ id: `cita ${c.id}`, fecha: c.fecha, hora: c.hora, nombre: 'Tienes una cita', dato: '', en: 'medico', soloEseDia: true as const }])),
    ];
  },
  hechos: (d) => [
    ...d.movs.map(({ id, fecha, que, min }) => ({ id, fecha, nombre: min ? `${QUE[que].hacer} ${min} ${min === 1 ? 'minuto' : 'minutos'}` : QUE[que].hacer, en: 'mover' })),
    // Las mañanas del pulso que siguen a la primera son la misma vez.
    ...d.tomas.flatMap(({ fecha }, i) => (i && diasEntre(d.tomas[i - 1].fecha, fecha) <= 1 ? [] : [{ id: `medidas ${fecha}`, fecha, nombre: i ? OTRA_VEZ : 'Medirme por primera vez', en: 'medir' }])),
    ...d.noches.map((n) => ({ id: `noche ${n.fecha}`, fecha: n.fecha, nombre: `Dormir ${hm(dura(n))}`, en: 'dormir' })),
  ],
};
const OTRA_VEZ = 'Medirme otra vez';
