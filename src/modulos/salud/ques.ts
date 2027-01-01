import type { Mov, Que } from './tipos';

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
/** Con el nombre que le puso la persona, si le puso uno. */
export const comoSeLlama = (m: Pick<Mov, 'que' | 'nombre'>) => m.nombre ?? QUE[m.que].nombre;
/** '40 min · 3 series de 12'. '' si no se sabe */
export const cuantoFue = (m: Pick<Mov, 'min' | 'detalle'>) => [m.min && `${m.min}\u00a0min`, m.detalle].filter(Boolean).join(' · ');
/** «Hacer pilates 40 minutos», «Trotar 20 minutos», «Hacer sentadillas, 3 series de 12»: así sale en otros módulos. */
export function loQueSeHizo({ que, min, nombre, detalle }: Pick<Mov, 'que' | 'min' | 'nombre' | 'detalle'>): string {
  // «Remar» ya es un verbo.
  const hacer = !nombre ? QUE[que].hacer : /^\p{L}+[aei]r(?!\p{L})/u.test(nombre) ? nombre : `Hacer ${nombre.charAt(0).toLocaleLowerCase('es')}${nombre.slice(1)}`;
  return min ? `${hacer} ${min} ${min === 1 ? 'minuto' : 'minutos'}` : detalle ? `${hacer}, ${detalle}` : hacer;
}
