import { crearCajon } from '../../base/cajon';
import { leerFinanzas } from './leer';

/** El cajón donde viven los datos de Finanzas en el celular. */
export const finanzas = crearCajon('finanzas', (crudo) => leerFinanzas(crudo).datos);

/** Si algo que se anotó ya no está: se eliminó. */
export const seElimino = (id: string) => ![finanzas.valor().movimientos, finanzas.valor().traslados].some((l) => l.some((x) => x.id === id));
