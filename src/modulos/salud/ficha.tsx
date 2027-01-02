import { mayuscula } from '../../base/fechas';
import { enLista } from '../../base/formato';
import Corredor from '../dibujos/Corredor';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { salud } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerSalud, sinNada, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay, type Cuanto } from './paraTraer';
import './porFuera.css';
import { recibe } from './recibe';
import type { DatosSalud } from './tipos';

export const ficha: Ficha<DatosSalud, Descartados> = {
  nombre: 'Salud',
  frase: 'Muévete, duerme bien y mira si estás en mejor forma que antes.',
  estado: 'listo',
  hace: [
    'Tu semana contra la de hace un mes, como una carrera contra ti',
    'Escribes lo que hiciste como hablas: «Caminé 40 minutos, sentadillas 3 de 12». También hay cronómetro',
    'Si duermes lo suficiente: cada noche es una luna que cruza el cielo, con su historial y lo que te ayuda a dormir. Puede ser un hábito que se marca solo',
    'Artículos cortos sobre dormir, moverte y tu cuerpo, con sus fuentes y con lo tuyo al lado',
    'Tres medidas al mes, sin aparatos, y una respuesta en letras grandes: en qué estás mejor y en qué no',
    'Tu cuerpo con el metro: escoges las zonas y ves cuánto cambia cada una, según tu meta de peso',
    'Lo del médico: tus citas, lo que tomas, lo que has sentido y una hoja lista para llevar',
    'Si tienes Alimentación, te dice cuándo tu meta de comida ya no cuadra con lo que te mueves',
    'Lo que se está acabando se pide en Mercado, lo que pagaste queda en Finanzas y las citas salen en Almanaque, si los tienes',
  ],
  guarda:
    'Qué ejercicio haces, con sus minutos o sus series, a qué hora te duermes y te despiertas, lo que te midas (el pulso, la silla, la plancha y las zonas del cuerpo) y lo del médico: tus citas, lo que tomas, lo que has sentido y tus datos para una emergencia. Los otros módulos ven el ejercicio, cuánto dormiste y a qué hora, cuánto quieres dormir y qué día tienes una cita, sin decir con quién. Salud mira en Alimentación tu peso, tu meta de peso y tus suplementos; en Mercado, si ya compraste lo que pediste; en Finanzas, tus cuentas, para decir con cuál pagaste; y en Hábitos, los que son de dormir. Nada de eso sale de tu celular.',
  anota: 'Un ejercicio',
  sello: 'corriendo',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Corredor parte={parte} /> : <Corredor veces={veces} />),
  forma: '300 / 300',
  // No viaja: al entrar, los dos salen a correr.
  dibujoAfuera: '',
  dibujoAdentro: '',

  codigo: () => import('./paquete-salud'),
  entrada: 'voy',
  sensible: true,
  instrucciones: true,

  cajon: salud,
  leer: leerSalud,
  vacio: estaVacio,
  sinNada,
  comparte,
  panal: { dias: (d) => [...d.movs, ...d.tomas, ...d.noches, ...d.cuerpo].map((x) => x.fecha) },
  recibe,

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Cuanto),
  loDanado: enPartes,
  filas: filasTotales,
  // Quien solo lleva lo del médico no se ha movido ninguna vez.
  cuanto: (d) => loQueHay(d)[0] ?? 'nada anotado',
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver cómo voy',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada anotado.' };
  },
};
