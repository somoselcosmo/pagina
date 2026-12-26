import type { Recibe } from '../asuntos';
import { agregar, conocida } from './cambios';
import { sinCambio } from './deshacer';
import { entender, type Entendido } from './entender';
import { cuanto, enOtraUnidad } from './pasillos';
import { LARGO, type DatosMercado } from './tipos';

/** Las dos notas, si dicen cosas distintas. */
const juntar = (una: string, otra = '') => (!una || una === otra ? otra : otra ? `${una} y ${otra} más`.slice(0, LARGO.nota) : una);

/** Lo que piden se suma a lo que ya estaba en la lista. Si no se puede sumar, como una bolsa con dos libras, queda en la nota. */
function sumado(d: DatosMercado, e: Entendido): Entendido {
  const era = d.cosas.find((c) => c.id === e.id) ?? conocida(d, e.nombre);
  if (!era?.lista) return e;
  const nota = juntar(era.nota, e.nota);
  if (!e.cantidad || !era.cantidad) return { ...e, nota };
  // Se dice en la unidad que ya tenía: medio kilo más dos libras son kilo y medio.
  const suya = enOtraUnidad(e.cantidad, era.unidad, e.unidad);
  if (!suya) return { ...e, cantidad: era.cantidad, unidad: era.unidad, nota: juntar(era.nota, cuanto(e.cantidad, e.unidad)) };
  return { ...e, cantidad: Math.round((era.cantidad + suya) * 100) / 100, unidad: era.unidad, nota };
}

/** Lo que otro módulo le puede pedir a Mercado que ponga en la lista. Queda igual que si se hubiera escrito aquí. */
export const recibe: Recibe<DatosMercado> = {
  porComprar: {
    anotar: (d, { lista }) => agregar(d, entender(lista, d.cosas).map((e) => sumado(d, e))),
    quitar: (d, _, antes, despues) => sinCambio(d, antes, despues),
  },
};
