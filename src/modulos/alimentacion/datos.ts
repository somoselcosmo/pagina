import { crearCajon } from '../../base/cajon';
import { leerAlimentacion } from './leer';

/** El cajón donde viven los datos de Alimentación en el celular. */
export const alimentacion = crearCajon('alimentacion', (crudo) => leerAlimentacion(crudo).datos);
