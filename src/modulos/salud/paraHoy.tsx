import { aLaHora } from '../../base/cuando';
import { diasEntre, mayuscula, sumarDias } from '../../base/fechas';
import { verCartelera } from '../cartelera';
import { otraMeta } from '../comidaYEjercicio';
import type { Pendiente } from '../ficha';
import { loDeHoy } from './cambios';
import { comparte, SE_CALLA } from './comparte';
import { alLlegar } from './contexto';
import { diaMes, proxima } from './cuentas';
import { Reloj } from './piezas';
import { QUE } from './ques';
import { comoVa, enHoras, las, lasEnPunto, limiteDe } from './sueno/cuentas';
import type { DatosSalud } from './tipos';

/** El cronómetro si está andando, la noche si ya usa Dormir, las citas de hoy y de mañana, lo que falta tomarse, medirse otra vez y si la meta de comida ya no cuadra. */
export function paraHoy(d: DatosSalud, hoy: string, ahora: string): Pendiente<DatosSalud>[] {
  const { marcha, citas, tomas } = d;
  const l: Pendiente<DatosSalud>[] = [];
  if (marcha) {
    l.push({ id: 'marcha', ya: true, que: QUE[marcha.que].nombre, dato: <>{marcha.corre ? 'Vas en' : 'En pausa, con'} <Reloj marcha={marcha} /></>, boton: 'Ver', ir: { anotar: true } });
  }
  // Lo de la noche solo le sale a quien ya la anota: a los demás no se les mete.
  const { momento, noche } = comoVa(d, hoy, ahora);
  if (momento === 'dormido') {
    l.push({ id: 'noche', ya: true, que: 'Que descanses', dato: `Te acostaste a ${las(noche!.desde)}`, boton: 'Ya desperté', ir: { vista: 'dormir', antes: () => (alLlegar.yaDesperte = true) } });
  } else if (momento === 'olvido') {
    l.push({ id: 'noche', que: '¿A qué hora despertaste?', dato: `Te acostaste a ${las(noche!.desde)}`, boton: 'Anotar', ir: { vista: 'dormir', antes: () => (alLlegar.yaDesperte = true) } });
  } else if (momento === 'noche' && d.noches.length) {
    l.push({ id: 'noche', que: `Duérmete antes de ${lasEnPunto(limiteDe(d.sueno))}`, dato: `Así duermes ${enHoras(d.sueno.meta)}`, boton: 'Me voy a dormir', ir: { vista: 'dormir', antes: () => (alLlegar.meAcuesto = true) } });
  }
  // Inicio lo ve cualquiera que esté al lado: no dice con quién es la cita.
  const manana = sumarDias(hoy, 1);
  for (const { id, fecha, hora } of citas) {
    if (fecha === hoy ? hora && hora < ahora : fecha !== manana) continue;
    const cuando = [...(fecha === hoy && hora ? [] : [fecha === hoy ? 'Hoy' : 'Mañana']), ...(hora ? [aLaHora(hora)] : [])].join(' ');
    l.push({ id: `cita ${id}`, que: 'Tienes una cita', dato: mayuscula(cuando), ...(fecha === hoy ? { hora } : { deManana: true }), boton: 'Ver', ir: { vista: 'medico' } });
  }
  // Tampoco dice qué toma.
  const { van, son } = loDeHoy(d, hoy);
  if (van < son) {
    l.push({ id: 'toma', que: 'Lo que tomas hoy', dato: van ? `${van === 1 ? 'Va' : 'Van'} ${van} de ${son}` : 'Todavía no lo has marcado', boton: 'Marcar', ir: { vista: 'medico', antes: () => (alLlegar.enLoQueToma = true) } });
  }
  const medirse = proxima(tomas);
  if (medirse && medirse <= hoy && diasEntre(medirse, hoy) <= SE_CALLA) {
    l.push({ id: 'medirme', que: 'Medirme otra vez', dato: medirse === hoy ? 'Te toca hoy' : `Te tocaba el ${diaMes(medirse)}`, boton: 'Medirme', ir: { vista: 'medir' } });
  }
  const otra = otraMeta(verCartelera('metasDeComida'), comparte.movidos!(d, hoy), hoy);
  if (otra) {
    l.push({ id: 'comida', que: 'Tu meta de comida ya no cuadra', dato: `Te mueves ${otra.sube ? 'más' : 'menos'} de lo que dijiste`, boton: 'Ver', ir: { vista: 'mover', antes: () => (alLlegar.enComida = true) } });
  }
  return l;
}
