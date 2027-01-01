import { nuevoId } from '../../base/formato';
import { encargar } from '../encargos';
import { guardarConGasto, type Pago } from '../gastos';
import { comprar, conGasto, pedir } from './cambios';
import { enLaLista } from './consulta';
import { salud } from './datos';
import { sinCambio } from './deshacer';
import type { Cita, DatosSalud, Remedio } from './tipos';

/*
 * Lo del médico que también queda en otro módulo, si la persona quiere: lo que se está acabando, en la lista de mercado,
 * y lo que se pagó, como un gasto. Salud no sabe quién lo recibe. El gasto no dice con quién fue la cita ni qué remedio
 * es. Cada uno devuelve cómo deshacerlo en los dos lados.
 */

/** La categoría en la que queda lo que se paga. */
export const CATEGORIA = 'Salud';

export async function pedirEnMercado({ id, nombre }: Remedio, hoy: string): Promise<() => Promise<unknown>> {
  let antes: DatosSalud;
  let despues: DatosSalud;
  // Con «una caja de» adelante, un número del nombre no se confunde con cuántas: «Ibuprofeno 400».
  const lista = `1 caja de ${enLaLista(nombre)}`;
  const deshacer = await encargar(salud, (d) => (despues = pedir((antes = d), id, hoy)), 'porComprar', { id: nuevoId(), lista });
  return () => deshacer((d) => sinCambio(d, antes, despues));
}

/** Cambia la meta de sueño y, con ella, el hábito de dormir: el que ya hay, o uno nuevo. Cuánto se quiere dormir es lo mismo en los dos. */
export async function metaYHabito(cambio: (d: DatosSalud) => DatosSalud, min: number, hoy: string): Promise<() => Promise<unknown>> {
  let antes: DatosSalud;
  let despues: DatosSalud;
  const deshacer = await encargar(salud, (d) => (despues = cambio((antes = d))), 'habitoDeSueno', { id: 'sueno', min, fecha: hoy });
  return () => deshacer((d) => sinCambio(d, antes, despues));
}

export const pagarCita = ({ id, fecha }: Cita, { costo, cuenta }: Pago) =>
  guardarConGasto(salud, (d, gasto) => (gasto ? conGasto(d, id, gasto) : d), sinCambio, { fecha, monto: costo, categoria: CATEGORIA, nota: 'Cita médica', cuenta: cuenta ?? '' });

/** Se suman las que compró. Con `pago`, también queda el gasto. */
export const guardarCompra = (id: string, trae: number, hoy: string, pago: Pago | null) =>
  guardarConGasto(salud, (d) => comprar(d, id, trae), sinCambio, pago && { fecha: hoy, monto: pago.costo, categoria: CATEGORIA, nota: 'Droguería', cuenta: pago.cuenta ?? '' });
