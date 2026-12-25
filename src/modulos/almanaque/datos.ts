import { crearCajon } from '../../base/cajon';
import { leerAlmanaque } from './leer';

/** Lo que El almanaque guarda en el celular. */
export const almanaque = crearCajon('almanaque', (crudo) => leerAlmanaque(crudo).datos);
