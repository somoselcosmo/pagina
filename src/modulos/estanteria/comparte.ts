import type { Comparte } from '../asuntos';
import { CLASES } from './clases';
import type { DatosEstanteria } from './tipos';

/** Lo que La estantería les deja ver a los demás módulos: qué hay que devolver y cuándo, y qué se acabó. No dice de quién es ni qué te pareció. */
export const comparte: Comparte<DatosEstanteria> = {
  tareas: (d) => d.cosas.flatMap((x) => (x.ajeno?.para ? [{ id: x.id, fecha: x.ajeno.para, nombre: `Devolver «${x.titulo}»`, dato: '' }] : [])),
  // De lo que solo se sabe el año no hay un día que contar.
  hechos: (d) =>
    d.cosas.flatMap((x) => [
      ...x.finales.filter((f) => f.fecha.length > 4).map((f) => ({ id: f.id, fecha: f.fecha, nombre: `${CLASES[x.clase].acabar} «${x.titulo}»` })),
      ...(x.devuelto ? [{ id: `${x.id} devuelto`, fecha: x.devuelto.fecha, nombre: `Devolver «${x.titulo}»` }] : []),
    ]),
};
