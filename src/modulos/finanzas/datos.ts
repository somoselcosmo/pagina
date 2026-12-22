import { crearCajon } from '../../base/cajon';
import { leerFinanzas } from './leer';

/** El cajón donde viven los datos de Finanzas en el celular. */
export const finanzas = crearCajon('finanzas', (crudo) => leerFinanzas(crudo).datos);
