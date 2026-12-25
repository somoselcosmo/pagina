import { sinTildes } from '../../base/formato';
import { useCartelera } from '../cartelera';
import { guardarConGasto } from '../gastos';
import { ponerVez } from './cambios';
import { casa } from './datos';
import { sinCambio } from './deshacer';
import type { IdCosa, Tarea, Vez } from './tipos';

/*
 * Lo que La casa hace con la plata: si la persona quiere, le pide a quien la lleve que anote el gasto. No sabe quién es
 * ni toca sus datos (gastos.ts).
 */

/** La categoría en la que queda lo que se paga. Lo de la mascota va con lo de ella, si ya se anota aparte. */
export function useCategoria(cosa: IdCosa): string {
  const movimientos = useCartelera('movimientos');
  const suya = cosa === 'gato' && movimientos?.findLast((m) => m.tipo === 'gasto' && /^mascotas?$/.test(sinTildes(m.categoria)))?.categoria;
  return suya || 'Vivienda';
}

/** Anota una vez que se hizo y, con una cuenta (o '', si no están separadas), también el gasto. Devuelve cómo deshacerlo. */
export const guardarVez = ({ id, nombre }: Tarea, vez: Vez, categoria: string, cuenta: string | null) =>
  guardarConGasto(
    casa,
    (d, gasto) => ponerVez(d, id, gasto ? { ...vez, gasto } : vez),
    sinCambio,
    cuenta === null || !vez.costo ? null : { fecha: vez.fecha, monto: vez.costo, categoria, nota: nombre, cuenta },
  );
