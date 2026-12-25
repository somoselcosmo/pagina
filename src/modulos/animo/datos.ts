import { crearCajon } from '../../base/cajon';
import { leerAnimo } from './leer';

/** El cajón donde viven los datos de Ánimo en el celular. */
export const animo = crearCajon('animo', (crudo) => leerAnimo(crudo).datos);
