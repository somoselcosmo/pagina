import type { IdCosa, IdOficio } from './tipos';

/*
 * Lo que trae cada cosa: qué se le hace, cada cuántos meses y quién suele hacerlo. Son una propuesta, y se cambian al
 * agregarla. De dónde sale cada tiempo está en notas/22-la-casa.md. Los dibujos están en Cosas.tsx y en Imanes.tsx.
 */

export interface DeCosa {
  nombre: string;
  /** '' en la caja de herramientas: eso lo escribe la persona */
  tarea: string;
  cada: number;
  oficios: readonly IdOficio[];
}

export const SURTIDO: Record<IdCosa, DeCosa> = {
  tanque: { nombre: 'Tanque', tarea: 'Lavar el tanque', cada: 6, oficios: ['plomero'] },
  canales: { nombre: 'Canales', tarea: 'Limpiar las canales', cada: 6, oficios: ['maestro', 'plomero'] },
  otros: { nombre: 'Otras cosas', tarea: '', cada: 6, oficios: ['maestro', 'tecnico', 'aseo'] },
  colchon: { nombre: 'Colchón', tarea: 'Voltear el colchón', cada: 6, oficios: ['aseo'] },
  ventilador: { nombre: 'Ventilador', tarea: 'Limpiar el ventilador', cada: 2, oficios: ['aseo', 'electricista'] },
  calentador: { nombre: 'Calentador', tarea: 'Mantenimiento del calentador', cada: 12, oficios: ['tecnico', 'plomero'] },
  sofa: { nombre: 'Sofá', tarea: 'Lavar el sofá', cada: 12, oficios: ['aseo'] },
  gato: { nombre: 'Mascota', tarea: 'Vacunas de la mascota', cada: 12, oficios: ['veterinaria'] },
  nevera: { nombre: 'Nevera', tarea: 'Limpiar la nevera', cada: 3, oficios: ['aseo', 'tecnico'] },
  estufa: { nombre: 'Estufa', tarea: 'Limpiar los quemadores', cada: 3, oficios: ['aseo', 'tecnico'] },
  filtro: { nombre: 'Filtro del agua', tarea: 'Cambiar el filtro del agua', cada: 6, oficios: ['plomero'] },
  lavadora: { nombre: 'Lavadora', tarea: 'Limpiar la lavadora por dentro', cada: 2, oficios: ['aseo', 'tecnico'] },
  gas: { nombre: 'Gas', tarea: 'Revisión del gas', cada: 60, oficios: ['tecnico'] },
  extintor: { nombre: 'Extintor', tarea: 'Recargar el extintor', cada: 12, oficios: ['tecnico'] },
};

export const OFICIOS: Record<IdOficio, string> = {
  plomero: 'Plomero',
  electricista: 'Electricista',
  cerrajero: 'Cerrajero',
  aseo: 'Aseo',
  tecnico: 'Técnico',
  maestro: 'Maestro de obra',
  drogueria: 'Droguería',
  veterinaria: 'Veterinaria',
  otro: 'Otro',
};
