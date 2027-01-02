import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Casita from '../dibujos/Casita';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { casa } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerCasa, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import type { DatosCasa } from './tipos';

const lasHechas = (d: DatosCasa) => d.tareas.flatMap((t) => t.veces.filter((v) => !v.aprox));

export const ficha: Ficha<DatosCasa, Descartados> = {
  nombre: 'Casa',
  frase: 'Lo que toca hacerle a la casa cada tanto y siempre se olvida. Es una casa de muñecas que se va empolvando.',
  // Más adelante va a ser otra cosa (notas/22-la-casa.md).
  estado: 'apagado',
  hace: [
    'Cada cosa de tu casa en su cuarto: se empolva a medida que se acerca su fecha',
    'Le pasas el trapo con el dedo y la fecha que sigue se pone sola',
    'Quién lo hizo y cuánto cobró, para la próxima vez',
    'Una nevera con los teléfonos en imanes y las garantías en papeles',
    'Lo que costó, también en Finanzas con un toque, si la tienes',
  ],
  guarda: 'Lo que hay en tu casa, cuándo se hizo cada cosa, quién la hizo y cuánto costó, y los teléfonos y las garantías que anotes. Se queda en tu celular.',
  anota: 'Algo de la casa',
  sello: 'casa',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Casita parte={parte} /> : <Casita cara="feliz" veces={veces} />),
  forma: '300 / 300',
  dibujoAfuera: '.casita',
  dibujoAdentro: '.v-escena .o-casa',

  codigo: () => import('./paquete-casa'),
  entrada: 'casa',
  instrucciones: true,

  cajon: casa,
  leer: leerCasa,
  vacio: estaVacio,
  comparte,
  // Las que se pusieron de memoria, sin saber el día, no cuentan.
  panal: { dias: (d) => lasHechas(d).map((v) => v.fecha), lleva: (d) => ({ oficios: lasHechas(d).length }) },

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Descartados),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => cuantos(d.tareas.length, 'cosa de la casa', 'cosas de la casa'),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mi casa',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada anotado.' };
  },
};
