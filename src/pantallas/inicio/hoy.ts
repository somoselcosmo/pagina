import type { IdModulo } from '../../modulos/catalogo';
import type { Pendiente } from '../../modulos/ficha';

/** Algo que falta hoy, y el módulo que lo dice. */
export interface DeHoy extends Pendiente {
  de: IdModulo;
}

/**
 * Junta lo de todos los módulos. Primero lo que está pasando, después lo que tiene hora y luego lo demás: uno de cada
 * módulo, en el orden del panal, y otra vuelta. Así diez tareas de la casa no tapan el pago de hoy. Lo de mañana, de último.
 */
export function enOrden(deCada: readonly (readonly DeHoy[])[]): DeHoy[] {
  const todo = deCada.flat();
  const suelto = (x: DeHoy) => !x.ya && !x.hora && !x.deManana;
  const vueltas = deCada.map((l) => l.filter(suelto));
  return [
    ...todo.filter((x) => x.ya),
    ...todo.filter((x) => !x.ya && !x.deManana && x.hora).sort((a, b) => a.hora!.localeCompare(b.hora!)),
    ...Array.from({ length: Math.max(0, ...vueltas.map((l) => l.length)) }, (_, i) => vueltas.flatMap((l) => l.slice(i, i + 1))).flat(),
    ...todo.filter((x) => !x.ya && x.deManana),
  ];
}

/** Cuántas se ven sin tocar «Ver las otras». Si solo sobra una, el botón ocuparía lo mismo que ella: se ve de una vez. */
export const cuantasSeVen = (hay: number, caben: number) => (hay <= caben + 1 ? hay : caben);
