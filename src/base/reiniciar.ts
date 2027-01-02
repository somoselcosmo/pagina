import { mensajeria } from '../mensajeria/guardado';
import { MODULOS } from '../modulos/catalogo';
import { CAJON_AVISO, ETIQUETA } from './avisoDelDia';
import { cuenta } from '../cuenta/guardado';
import { cerrarSesion } from '../cuenta/sesion';
import { cosecha } from '../cosecha/guardado';
import { panal } from '../panal/guardado';
import { cambiarVarios } from './cajon';
import { CAJON_RECIBIDO, CAJON_RESCATE, ESCOGIENDO } from './recibido';
import { ponerLaNueva, tomarPendiente } from './version';

/** Lo pequeño que se recuerda en este celular, aparte de los datos. Lo de un módulo empieza por su nombre: «finanzas.oculta». */
const SUELTAS = ['tema', 'novedades-vistas', 'sin-instalar', 'copia-luego', ESCOGIENDO];

/** En esta misma dirección puede haber otras apps, como Avocado y Mis Finanzas: lo que no es de esta no se toca. */
export const esDeAqui = (clave: string) => SUELTAS.includes(clave) || clave.startsWith('cuenta.') || MODULOS.some((m) => clave.startsWith(`${m.id}.`));

/**
 * Deja la app como recién instalada: sin datos, sin módulos y sin nada escogido. Los datos se borran todos juntos, o ninguno.
 * Los archivos de la app se quedan, para que abra aunque no haya internet; los de los módulos los bota ella sola al volver.
 */
export async function reiniciar() {
  const cajones = ['ajustes', 'antes', mensajeria.clave, panal.clave, cosecha.clave, cuenta.clave, CAJON_AVISO, CAJON_RECIBIDO, CAJON_RESCATE, ...MODULOS.map((m) => m.cajon.clave)];
  await cambiarVarios(cajones, () => Object.fromEntries(cajones.map((clave) => [clave, undefined])));
  await cerrarSesion();
  for (const clave of Object.keys(localStorage)) if (esDeAqui(clave)) localStorage.removeItem(clave);
  tomarPendiente();
  // El celular ya no la tiene que despertar para avisar.
  const registro = (await navigator.serviceWorker?.getRegistration()) as (ServiceWorkerRegistration & { periodicSync?: { unregister(etiqueta: string): Promise<void> } }) | undefined;
  await registro?.periodicSync?.unregister(ETIQUETA).catch(() => {});
  await ponerLaNueva();
}
