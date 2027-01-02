import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Bolsa, { BOLSA_LLENA } from '../dibujos/Bolsa';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { enLaLista } from './cuentas';
import { mercado } from './datos';
import { juntar } from './juntar';
import { estaVacio, leerMercado, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import { recibe } from './recibe';
import type { DatosMercado } from './tipos';

export const ficha: Ficha<DatosMercado, Descartados> = {
  nombre: 'Mercado',
  frase: 'La lista de lo que falta en la casa, y cuánto vas a gastar antes de salir.',
  estado: 'listo',
  hace: [
    'Escribes como hablas, «2 libras de arroz, leche y huevos», y cada cosa queda en su pasillo',
    'Suma cuánto vas a gastar, con los precios de tus compras',
    'Se acuerda de lo que compras y te dice qué se debe estar acabando',
    'Al terminar, el gasto queda en Finanzas con un toque',
    'Tus compras guardadas: dónde fue, qué llevaste y cuánto costó',
  ],
  guarda:
    'Tu lista, tus compras y los precios que escribas. Si también tienes Finanzas, mira cuánto te queda para mercado y en qué cuentas tienes la plata; y si tienes Alimentación, qué es lo que más comes, para proponértelo. Lo que compras se lo cuenta a Cocina de Alimentación, para saber qué hay en tu casa. Nada de eso sale de tu celular.',
  anota: 'Algo para comprar',
  sello: 'mercado',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Bolsa parte={parte} /> : <Bolsa parte={1} desde={1} dentro={BOLSA_LLENA} veces={veces} />),
  forma: '300 / 330',
  dibujoAfuera: '.bolsa',
  dibujoAdentro: '.sitio-bolsa .bolsa',

  codigo: () => import('./paquete-mercado'),
  entrada: 'lista',
  instrucciones: true,

  cajon: mercado,
  leer: leerMercado,
  vacio: estaVacio,
  comparte,
  panal: {
    dias: (d) => d.compras.map((c) => c.fecha),
    lleva: (d) => ({ lista: d.compras.length && !enLaLista(d).length ? 1 : 0 }),
  },
  recibe,

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Record<'cosas' | 'compras', number>),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => (d.compras.length ? cuantos(d.compras.length, 'compra', 'compras') : cuantos(enLaLista(d).length, 'cosa en la lista', 'cosas en la lista')),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mi lista',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay nada en la lista, ni compras guardadas.' };
  },
};
