import { crearCajon } from '../../base/cajon';
import { leerMercado } from './leer';

/** El cajón donde viven los datos de Mercado en el celular. */
export const mercado = crearCajon('mercado', (crudo) => leerMercado(crudo).datos);
