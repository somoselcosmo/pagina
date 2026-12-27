import type { Que } from './tipos';

/* Cómo se dice cada actividad. Va aparte de actividades.ts, que las dibuja: esto también lo usa lo que se comparte. */

interface Dice {
  nombre: string;
  /** «Trotar 30 minutos» */
  hacer: string;
  /** «Trotaste 30 minutos» */
  hizo: string;
  /** Casi siempre es duro */
  fuerte?: true;
}
export const QUE: Record<Que, Dice> = {
  caminar: { nombre: 'Caminar', hacer: 'Caminar', hizo: 'Caminaste' },
  correr: { nombre: 'Trotar', hacer: 'Trotar', hizo: 'Trotaste', fuerte: true },
  bici: { nombre: 'Bici', hacer: 'Montar en bici', hizo: 'Montaste en bici' },
  bailar: { nombre: 'Bailar', hacer: 'Bailar', hizo: 'Bailaste' },
  futbol: { nombre: 'Fútbol', hacer: 'Jugar fútbol', hizo: 'Jugaste fútbol', fuerte: true },
  gimnasio: { nombre: 'Gimnasio', hacer: 'Ir al gimnasio', hizo: 'Fuiste al gimnasio' },
  casa: { nombre: 'En casa', hacer: 'Hacer ejercicio en casa', hizo: 'Hiciste ejercicio en casa' },
  nadar: { nombre: 'Nadar', hacer: 'Nadar', hizo: 'Nadaste' },
  otro: { nombre: 'Otra cosa', hacer: 'Hacer ejercicio', hizo: 'Hiciste ejercicio' },
};
export const comoSuele = (que: Que) => (QUE[que].fuerte ? 'fuerte' : 'medio');
