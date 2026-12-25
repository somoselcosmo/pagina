import { crearCajon } from '../../base/cajon';
import { leerHabitos } from './leer';

/** El cajón donde viven los datos de Hábitos en el celular. */
export const habitos = crearCajon('habitos', (crudo) => leerHabitos(crudo).datos);
