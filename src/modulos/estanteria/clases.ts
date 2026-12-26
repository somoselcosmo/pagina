import type { IdClase } from './tipos';

interface Clase {
  uno: string;
  varios: string;
  /** Se le dice «la»: la película, la serie */
  ella: boolean;
  unidad: readonly [string, string];
  cuanto: string;
  /** Qué se pregunta en `de` */
  de: string;
  /** Hasta dónde va, al agregarla ya empezada */
  vas: string;
  /** Lo que corren los botones de la cinta */
  paso: number;
  /** Lo que suele tener, si no se dice */
  suele: number;
  /** Cuántas de sus unidades se van en una hora */
  porHora: number;
  /** Se le puede prestar a alguien */
  sePresta: boolean;
  /** Lo que se hace para acabarla */
  acabar: string;
  /** Cuando la cinta está al comienzo */
  sin: string;
}

export const CLASES: Record<IdClase, Clase> = {
  libro: { uno: 'Libro', varios: 'Libros', ella: false, unidad: ['página', 'páginas'], cuanto: '¿Cuántas páginas tiene?', de: '¿Quién lo escribió?', vas: '¿En qué página vas?', paso: 10, suele: 200, porHora: 30, sePresta: true, acabar: 'Terminar', sin: 'Sin abrir' },
  pelicula: { uno: 'Película', varios: 'Películas', ella: true, unidad: ['minuto', 'minutos'], cuanto: '¿Cuántos minutos dura?', de: '¿Quién la dirigió?', vas: '¿En qué minuto vas?', paso: 10, suele: 110, porHora: 60, sePresta: true, acabar: 'Ver', sin: 'Sin ver' },
  serie: { uno: 'Serie', varios: 'Series', ella: true, unidad: ['capítulo', 'capítulos'], cuanto: '¿Cuántos capítulos tiene cada temporada?', de: '¿Dónde la ves?', vas: '¿Cuántos capítulos has visto?', paso: 1, suele: 10, porHora: 4 / 3, sePresta: false, acabar: 'Terminar', sin: 'Sin ver' },
  disco: { uno: 'Disco', varios: 'Discos', ella: false, unidad: ['minuto', 'minutos'], cuanto: '¿Cuántos minutos dura?', de: '¿Quién canta?', vas: '¿En qué minuto vas?', paso: 5, suele: 45, porHora: 60, sePresta: true, acabar: 'Oír', sin: 'Sin oír' },
  juego: { uno: 'Juego', varios: 'Juegos', ella: false, unidad: ['hora', 'horas'], cuanto: '¿Cuántas horas son, más o menos?', de: '¿En qué se juega?', vas: '¿Cuántas horas llevas?', paso: 1, suele: 20, porHora: 1, sePresta: true, acabar: 'Terminar', sin: 'Sin jugar' },
  otra: { uno: 'Otra cosa', varios: 'Otras', ella: true, unidad: ['hora', 'horas'], cuanto: '¿Cuántas horas son, más o menos?', de: '¿Qué es?', vas: '¿Cuántas horas llevas?', paso: 1, suele: 2, porHora: 1, sePresta: false, acabar: 'Terminar', sin: 'Sin empezar' },
};

/** Las horas que se van en acabarla. */
export const horasDe = (x: { clase: IdClase; largo: number }): number => x.largo / CLASES[x.clase].porHora;
