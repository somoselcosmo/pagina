import { sinPeso } from './cuentas';
import { mayuscula } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import Aguacate from '../dibujos/Aguacate';
import type { Ficha } from '../ficha';
import { cocinaVacia } from './cocina/leer';
import { comparte } from './comparte';
import { alimentacion } from './datos';
import { juntar, type Junta } from './juntar';
import { estaVacio, leerAlimentacion, type Descartados, tienePeso } from './leer';
import { filasTotales, loDanado, loNuevo, loQueHay } from './paraTraer';
import './porFuera.css';
import { vigilarPlan } from './plan';
import { recibe } from './recibe';
import type { DatosAlimentacion } from './tipos';

export const ficha: Ficha<DatosAlimentacion, Descartados> = {
  nombre: 'Alimentación',
  frase: 'Anota lo que comes y mira cómo van tus calorías y tu peso.',
  estado: 'listo',
  hace: [
    'Diario de comidas, con más de 100 alimentos y platos colombianos',
    'Tu meta de calorías, que sale de tu peso, tu altura, tu edad y tu ejercicio',
    'Peso y suplementos, y el agua si siembras ese hábito en Hábitos',
    'Tus propios alimentos, con los datos de la etiqueta',
    'Tu progreso de la semana',
    'Recetas paso a paso, el menú de la semana y la lista de lo que falta',
    'Tu plan de ejercicio es el mismo de Hábitos: si los dos no cuadran, te pregunta cuál vale',
    'Si tienes Salud, tu meta tiene en cuenta los días que de verdad te mueves',
  ],
  guarda: 'Lo que comes, el agua, los suplementos, tu peso y los datos con que se calcula tu meta; también tus recetas, tu menú y lo que hay en tu casa. Si tienes Mercado, mira qué compraste, para no volvértelo a pedir; si tienes Hábitos, mira cuántos vasos de agua y cuántos días de ejercicio te propusiste, y si no hay un hábito de hacer ejercicio lo siembra; y si tienes Salud, mira qué días hiciste ejercicio, para tu meta. Son datos de salud: se quedan en tu celular y los puedes borrar cuando quieras.',
  anota: 'Una comida',
  sello: 'aguacate',

  Dibujo: ({ aLapiz, parte }) => (aLapiz ? <Aguacate parte={parte} /> : <Aguacate parte={1} desde={1} />),
  forma: '264 / 364',
  dibujoAfuera: '.aguacate svg',
  dibujoAdentro: '.medidor svg, .inicio-aguacate',

  codigo: () => import('./paquete-alimentacion'),
  entrada: 'avocado',
  sensible: true,
  // Dicen para quién no es: se leen antes de dar los datos del cuerpo, aunque ya se haya usado Cocina.
  instrucciones: (d) => !d.cuerpo,
  aparte: true,

  cajon: alimentacion,
  leer: leerAlimentacion,
  vacio: estaVacio,
  // Solo con el permiso ya hay algo que borrar.
  sinNada: (d) => estaVacio(d) && !d.permiso,
  conNombre: true,
  borraParte: {
    boton: 'Borrar solo el peso',
    titulo: 'Borrar tu peso',
    dice: 'Se borran tu peso, tu estatura, tu sexo y tu fecha de nacimiento. Tu diario se queda, y tus metas quedan con el mismo número.',
    listo: 'Peso borrado',
    hay: tienePeso,
    hacer: sinPeso,
  },
  sinPermiso: (d) => ({ ...leerAlimentacion(undefined).datos, cocina: d.cocina }),

  comparte,
  panal: {
    dias: (d) => [...d.registros.map((r) => r.fecha), ...Object.keys(d.agua), ...Object.keys(d.pesos), ...Object.keys(d.tomas)],
    platos: (d) => Object.entries(d.cocina.menu).flatMap(([fecha, platos]) => platos.filter((p) => p.hecho).map((p) => `${fecha} ${p.receta}`)),
  },
  recibe,
  alArrancar: vigilarPlan,

  vieneDe: 'avocado',
  juntar,
  // El permiso que ya se dio aquí sigue valiendo. Y si el archivo no trae nada de Cocina, como los de Avocado, la de aquí se queda.
  reemplazar: (aqui, archivo) => ({
    ...archivo,
    permiso: archivo.permiso || aqui.permiso,
    permisoPeso: archivo.permisoPeso || aqui.permisoPeso,
    cocina: cocinaVacia(archivo.cocina) ? aqui.cocina : archivo.cocina,
  }),
  seQueda: (aqui, archivo) => (cocinaVacia(archivo.cocina) && !cocinaVacia(aqui.cocina) ? 'Lo de Cocina se queda: el archivo no la trae.' : ''),
  loNuevo: (j) => loNuevo((j as Junta).nuevos),
  loDanado,
  filas: filasTotales,
  cuanto: (d) => cuantos(d.registros.length, 'alimento anotado', 'alimentos anotados'),
  enUnaLinea: (d) => mayuscula(enLista(loQueHay(d))),
  ver: 'Ver mi diario',

  alBorrar: (d, nombre) => {
    const hay = loQueHay(d);
    return {
      hay,
      dice: hay.length ? `Se borra de este celular: ${enLista(hay)}. También tus metas${nombre && ' y tu nombre'}.` : `No hay nada anotado. Se borran tus metas, si pusiste alguna${nombre && ', y tu nombre'}.`,
      luego: 'Cuando vuelvas a entrar, empiezas de nuevo con las preguntas.',
    };
  },
};
