import { crearCajon } from '../../base/cajon';
import { leerAlmanaque } from './leer';

/** Lo que Almanaque guarda en el celular. */
export const almanaque = crearCajon('almanaque', (crudo) => leerAlmanaque(crudo).datos);
