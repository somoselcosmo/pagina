import { cuantos } from '../../base/formato';
import Almanaquito from '../dibujos/Almanaquito';
import type { Ficha } from '../ficha';
import { almanaque } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerAlmanaque, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import type { DatosAlmanaque } from './tipos';

/** El que se ve en su presentación: el primer día del año. */
const EN_SU_PRESENTACION = 1;

export const ficha: Ficha<DatosAlmanaque, Descartados> = {
  nombre: 'Almanaque',
  frase: 'Qué toca hoy. Un taco de hojas que se llenan solas, y que arrancas al terminar el día.',
  estado: 'listo',
  hace: [
    'Una hoja para cada día: lo tuyo va a lápiz, y lo de tus otros módulos, con su sello',
    'Anotas como hablas, «odontólogo el jueves a las 3», y queda en su día y a su hora',
    'La jalas y se la lleva el viento. Lo que no tachaste pasa a la hoja que sigue',
    'La semana colgada en un tendedero, para ver qué día viene pesado',
    'Los festivos, los puentes y la luna, sin internet',
    'Si quieres, un aviso al día con lo que toca',
  ],
  guarda:
    'Lo que escribas a lápiz y cuándo lo tachas. Para llenar cada hoja mira, sin guardarlo ni cambiarlo, lo que tengas en los otros módulos: los pagos y cuánto gastaste, el menú de la semana, el agua y las comidas, lo que falta en Mercado, lo que toca en Casa, lo que hay que devolver en Estantería, el ejercicio que hiciste, cuándo te mides y qué día tienes una cita en Salud, cuántos hábitos cumpliste y qué días te toca ejercicio, y cómo estuvo tu cielo y lo del paraguas en Ánimo. Escoges cuáles. Nada de eso sale de tu celular.',
  anota: 'Algo para un día',
  sello: 'calendario',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Almanaquito dia={EN_SU_PRESENTACION} parte={parte} /> : <Almanaquito dia={EN_SU_PRESENTACION} rojo cara="feliz" veces={veces} />),
  forma: '240 / 246',
  dibujoAfuera: '.almanaquito',
  dibujoAdentro: '.al-taco',

  codigo: () => import('./paquete-almanaque'),
  entrada: 'hoja',
  instrucciones: true,

  cajon: almanaque,
  panal: { dias: (d) => d.notas.flatMap((n) => n.hechas) },
  leer: leerAlmanaque,
  vacio: estaVacio,

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Descartados),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => cuantos(d.notas.length, 'cosa a lápiz', 'cosas a lápiz'),
  enUnaLinea: (d) => loQueHay(d).join(''),
  ver: 'Ver mi almanaque',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${hay[0]}.` : 'No hay nada escrito.' };
  },
};
