/*
 * Traer una copia sin perder el camino. Mientras se escoge un archivo, el celular puede cerrar la app si le falta memoria:
 * al volver a abrir se sigue ahí. Y desde Archivos o Drive, con «Compartir», la copia llega sin abrir ese selector.
 * Esto lo usa también src/sw.ts, que es quien la recibe: aquí no puede haber nada de la pantalla.
 */
import { cambiarCajones } from './almacen';

/** A donde manda el celular lo compartido (vite.config.ts), y cómo se llama el archivo ahí. */
export const RECIBE = 'recibir-copia';
export const CAMPO = 'copia';
/** Con qué se abre la app después: ?abrir=copia */
export const ABRE = 'copia';
/** Un archivo más grande no es una copia. */
export const MAX_ARCHIVO = 40 * 1024 * 1024;

export const CAJON_RECIBIDO = 'recibido';
/** Lo que pasó en la página de rescate (public/rescate.js), que también deja la copia en el cajón de lo recibido. */
export const CAJON_RESCATE = 'rescate';
/** Guarda lo que llegó, solo mientras la app abre y lo lee. */
export async function recibir(pedido: Request) {
  const archivo = (await pedido.formData()).get(CAMPO);
  const texto = archivo instanceof File && archivo.size <= MAX_ARCHIVO ? await archivo.text() : '';
  await cambiarCajones([CAJON_RECIBIDO], () => ({ [CAJON_RECIBIDO]: texto }));
}
/** Lo que llegó, si hay algo. Se borra de una vez. Vacío: llegó, pero no se pudo leer. */
export async function tomarRecibido(): Promise<string | null> {
  let llego: unknown;
  await cambiarCajones([CAJON_RECIBIDO], (g) => {
    llego = g[CAJON_RECIBIDO];
    return { [CAJON_RECIBIDO]: undefined };
  });
  return typeof llego === 'string' ? llego : null;
}

/** Si la app se cerró hace más de esto, ya se estaba en otra cosa. */
const RECIENTE_MS = 15 * 60_000;
export const ESCOGIENDO = 'escogiendo-copia';
/** Se abre el selector de archivos, o ya se volvió de él. */
export function escogiendo(fuente: string | null) {
  try {
    if (fuente) localStorage.setItem(ESCOGIENDO, `${Date.now()} ${fuente}`);
    else localStorage.removeItem(ESCOGIENDO);
  } catch {
    // el navegador no deja guardar nada: al cerrarse, se empieza desde Inicio
  }
}
/** Qué se estaba trayendo cuando el celular cerró la app, si fue hace poco. */
export function quedoEscogiendo(): string | null {
  try {
    const [cuando, fuente] = (localStorage.getItem(ESCOGIENDO) ?? '').split(' ');
    escogiendo(null);
    const hace = Date.now() - Number(cuando);
    return fuente && hace >= 0 && hace < RECIENTE_MS ? fuente : null;
  } catch {
    return null;
  }
}
