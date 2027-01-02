import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Matera, { FLORECIDA } from '../dibujos/Matera';
import type { Ficha } from '../ficha';
import { comparte } from './comparte';
import { cumplido } from './cuentas';
import { habitos } from './datos';
import { deSueno } from './deDormir';
import { deEjercicio } from './deEjercicio';
import { juntar } from './juntar';
import { estaVacio, leerHabitos, type Descartados } from './leer';
import { enPartes, filasTotales, loQueHay } from './paraTraer';
import './porFuera.css';
import type { DatosHabitos } from './tipos';

/** Los días en que se cumplió al menos uno. */
const diasCumplidos = (d: DatosHabitos) => d.habitos.flatMap((h) => [...new Set([...Object.keys(h.hechos), ...Object.keys(h.vistos)])].filter((f) => cumplido(h, f)));

export const ficha: Ficha<DatosHabitos, Descartados> = {
  nombre: 'Hábitos',
  frase: 'Lo que quieres hacer cada día. Cada hábito es una flor, y se abre cuando lo cumples.',
  estado: 'listo',
  hace: [
    'Escribes como hablas, «leer 20 minutos de noche», y queda en su momento del día',
    'Lo tocas y ya: se marca también desde Inicio, sin entrar',
    'Si fallas un día, la racha te espera. Solo vuelve a empezar si fallas dos seguidos',
    'El agua se marca aquí o en Alimentación, el ejercicio y dormir aquí o en Salud, y los gastos de Finanzas se marcan solos',
    'Los malos hábitos son grietas por donde se riega: marcas solo si caes, y los días sin caer las sellan',
    'Cada mes siembras una matera, y la anterior queda en tu repisa',
  ],
  guarda:
    'Tus hábitos y los días en que los cumples. Lo que quieres dejar y los días en que caes, que ningún otro módulo puede ver. Si siembras el de tomar agua y tienes Alimentación, los vasos se anotan allá, y aquí se mira y se guarda cuántos van cada día. Lo mismo con los de hacer ejercicio y Salud: quedan anotados allá, y aquí se mira qué días los hiciste. Con los de dormir, las noches quedan en Salud, aquí se mira cuánto dormiste y a qué hora, y Salud mira cómo se llaman. Alimentación mira cuántos días por semana piensas hacer ejercicio, para tu meta de comida, y los cambia aquí si tú lo escoges allá. Almanaque mira qué días te toca. Si pones el de tus gastos, mira si ese día anotaste algo en Finanzas, sin mirar cuánto. Nada de eso sale de tu celular.',
  anota: 'Un hábito nuevo',
  sello: 'florecida',

  Dibujo: ({ aLapiz, parte, veces }) => (aLapiz ? <Matera flores={FLORECIDA} parte={parte} /> : <Matera flores={FLORECIDA} parte={1} desde={1} cara="feliz" veces={veces} />),
  forma: '300 / 400',
  dibujoAfuera: '.matera',
  dibujoAdentro: '.contenido .matera',

  codigo: () => import('./paquete-habitos'),
  entrada: 'hoy',
  sensible: true,
  instrucciones: true,

  cajon: habitos,
  leer: leerHabitos,
  vacio: estaVacio,
  comparte,
  recibe: { ...deEjercicio, ...deSueno },
  panal: { dias: diasCumplidos, lleva: (d) => ({ mes: new Set(diasCumplidos(d)).size }) },

  juntar,
  loNuevo: ({ nuevos }) => enPartes(nuevos as Record<'habitos' | 'dias' | 'huecos', number>),
  loDanado: enPartes,
  filas: filasTotales,
  cuanto: (d) => (d.habitos.length || !d.huecos.length ? cuantos(d.habitos.length, 'hábito', 'hábitos') : cuantos(d.huecos.length, 'mal hábito por dejar', 'malos hábitos por dejar')),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mis hábitos',

  alBorrar: (d) => {
    const hay = loQueHay(d);
    return { hay, dice: hay.length ? `Se borra de este celular: ${enLista(hay)}.` : 'No hay ningún hábito sembrado.' };
  },
};
