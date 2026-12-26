import { crearCajon } from '../../base/cajon';
import { leerEstanteria } from './leer';

/** El cajón donde viven los datos de La estantería en el celular. */
export const estanteria = crearCajon('estanteria', (crudo) => leerEstanteria(crudo).datos);
