import { hoyISO } from '../../../base/fechas';
import { poner, quitar } from '../../../base/listas';
import { crearRegistro } from '../avocado/lib/nutricion';
import type { Alimento, Comida, DatosAlimentacion, Registro } from '../tipos';
import { marcarHecho } from './cambios';
import type { Receta } from './receta';

/*
 * Lo que se sirve queda en el diario de Avocado como cualquier otro alimento. Para que se pueda corregir y volver a
 * anotar desde ahí, el plato queda también entre los alimentos de la persona.
 */

const PLATO = 'plato';
const idDe = (r: Receta) => `receta-${r.id}`;

/** El alimento de una receta: el que ya está, por si la persona lo cambió, o uno nuevo. */
export function alimentoDe(r: Receta, propios: readonly Alimento[]): Alimento {
  const [kcal, proteinas, carbohidratos, grasas] = r.nutre ?? [0, 0, 0, 0];
  const suyo = propios.find((a) => a.id === idDe(r));
  // En una propia, las calorías se dicen en la receta: si cambiaron allá, valen esas.
  if (suyo && !(r.mia && r.nutre && suyo.kcal !== kcal)) return suyo.porciones.some((p) => p.nombre === PLATO) ? suyo : { ...suyo, porciones: [...suyo.porciones, { nombre: PLATO, gramos: r.plato }] };
  return { id: idDe(r), nombre: r.nombre, categoria: 'Platos típicos', kcal, proteinas, carbohidratos, grasas, porciones: [{ nombre: PLATO, gramos: r.plato }], propio: true };
}

export interface Servido {
  receta: Receta;
  /** ½, 1 o 1½ */
  platos: number;
  comida: Comida;
  /** El día del menú, o '' */
  dia: string;
}

export const registroDe = (d: DatosAlimentacion, { receta, platos, comida }: Servido, id?: string): Registro =>
  crearRegistro(alimentoDe(receta, d.propios), hoyISO(), comida, PLATO, platos, id);

export function anotarPlato(d: DatosAlimentacion, x: Servido, id: string): DatosAlimentacion {
  const alimento = alimentoDe(x.receta, d.propios);
  return {
    ...d,
    registros: [...d.registros, registroDe(d, x, id)],
    propios: d.propios.includes(alimento) ? d.propios : poner(d.propios, alimento, 0),
    cocina: marcarHecho(d.cocina, x.dia, x.receta.id, 'anotado'),
  };
}

/** Deja todo como estaba antes de anotarlo. Lo que se hizo entretanto se queda. */
export function desanotarPlato(d: DatosAlimentacion, x: Servido, id: string, antes: DatosAlimentacion): DatosAlimentacion {
  const suyo = antes.propios.find((a) => a.id === idDe(x.receta));
  const usado = d.registros.some((r) => r.id !== id && r.alimentoId === idDe(x.receta));
  return {
    ...d,
    registros: quitar(d.registros, id),
    propios: suyo ? poner(d.propios, suyo) : usado ? d.propios : quitar(d.propios, idDe(x.receta)),
    cocina: { ...d.cocina, menu: { ...d.cocina.menu, ...(antes.cocina.menu[x.dia] && { [x.dia]: antes.cocina.menu[x.dia] }) } },
  };
}
