import { crearCajon } from '../../base/cajon';
import { leerCasa } from './leer';

/** El cajón donde viven los datos de La casa en el celular. */
export const casa = crearCajon('casa', (crudo) => leerCasa(crudo).datos);
