import type { Comparte } from '../asuntos';
import { tocaEl } from './cuentas';
import type { DatosCasa } from './tipos';

/** Lo que La casa les deja ver a los demás módulos: qué toca, cuándo y qué ya se hizo. No dice quién fue ni cuánto cobró. */
export const comparte: Comparte<DatosCasa> = {
  tareas: (d) => d.tareas.map((t) => ({ id: t.id, fecha: tocaEl(t), nombre: t.nombre, dato: '' })),
  // Las que se pusieron de memoria, sin saber el día, no se cuentan como hechas ese día.
  hechos: (d) => d.tareas.flatMap((t) => t.veces.filter((v) => !v.aprox).map((v) => ({ id: v.id, fecha: v.fecha, nombre: t.nombre }))),
};
