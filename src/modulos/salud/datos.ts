import { crearCajon } from '../../base/cajon';
import { leerSalud } from './leer';

/** El cajón donde viven los datos de Salud en el celular. */
export const salud = crearCajon('salud', (crudo) => leerSalud(crudo).datos);
