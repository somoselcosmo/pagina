import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Librito from '../dibujos/Librito';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { estanteria } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerEstanteria, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import type { DatosEstanteria } from './tipos';

export const ficha: Ficha<DatosEstanteria, Descartados> = {
  nombre: 'Estantería',
  frase: 'Los libros, las series, la música y todo lo que te ha gustado, en su repisa. Y una pila con lo que sigue.',
  estado: 'listo',
  hace: [
    'Bajas la cinta con el dedo hasta donde vas, y te dice cuándo lo acabas a tu paso',
    'Lo que terminas queda en su repisa por año, con la frase que te dejó',
    'Lo que más te encantó se ve de frente, con una tapa hecha aquí',
    'Un hueco con el nombre de quien tiene lo que prestaste, y la fecha de devolver lo ajeno',
    'Una pila con lo que quieres leer o ver. Si no te decides, escoge por ti',
  ],
  guarda: 'Lo que lees, ves y oyes, hasta dónde vas, qué te pareció, y los nombres que escribas de quien te recomienda, te presta o tiene algo tuyo. Se queda en tu celular.',
  anota: 'Por dónde voy',
  sello: 'estante',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Librito parte={parte} /> : <Librito cara="feliz" veces={veces} />),
  forma: '300 / 300',
  dibujoAfuera: '.librito',
  dibujoAdentro: '.e-encima .librito',

  codigo: () => import('./paquete-estanteria'),
  entrada: 'estante',
  instrucciones: true,

  cajon: estanteria,
  leer: leerEstanteria,
  vacio: estaVacio,
  comparte,
  panal: {
    dias: (d) => d.cosas.flatMap((x) => x.finales.map((f) => f.fecha)),
    // Uno que se leyó hace años, del que solo se sabe el año, no se terminó con la app.
    lleva: (d) => ({ libro: d.cosas.filter((x) => x.clase === 'libro' && x.finales.some((f) => f.fecha.length > 4)).length }),
  },

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Descartados),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => cuantos(d.cosas.length, 'cosa en la estantería', 'cosas en la estantería'),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mi estantería',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada anotado.' };
  },
};
