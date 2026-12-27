import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Corredor from '../dibujos/Corredor';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { salud } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerSalud, sinNada, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import { recibe } from './recibe';
import type { DatosSalud } from './tipos';

export const ficha: Ficha<DatosSalud, Descartados> = {
  nombre: 'Salud',
  frase: 'Muévete, mídete una vez al mes y mira si estás en mejor forma que antes.',
  estado: 'listo',
  hace: [
    'Tu semana contra la de hace un mes, como una carrera contra ti',
    'Un cronómetro para cuando te mueves. Lo que ya hiciste se anota corriendo el dedo',
    'Cuatro medidas al mes, sin aparatos: el pulso, pararte de una silla, la plancha y la cintura',
    'Una respuesta en letras grandes: en qué estás mejor y en qué no',
    'Si tienes Alimentación, te dice cuándo tu meta de comida ya no cuadra con lo que te mueves',
  ],
  guarda: 'Qué ejercicio haces, cuánto y qué tan duro, y lo que te midas: el pulso, las veces que te paras de una silla, la plancha y la cintura. Se queda en tu celular. Los otros módulos ven el ejercicio, pero no tus medidas.',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Corredor parte={parte} /> : <Corredor veces={veces} />),
  forma: '300 / 300',
  // No viaja: al entrar, los dos salen a correr.
  dibujoAfuera: '',
  dibujoAdentro: '',

  codigo: () => import('./paquete-salud'),
  entrada: 'voy',

  cajon: salud,
  leer: leerSalud,
  vacio: estaVacio,
  sinNada,
  comparte,
  recibe,

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Descartados),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => cuantos(d.movs.length, 'vez que te moviste', 'veces que te moviste'),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver cómo voy',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada anotado.' };
  },
};
