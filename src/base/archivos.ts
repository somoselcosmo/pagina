/** Guardar y compartir archivos desde el celular. */

export function descargar(nombre: string, contenido: BlobPart, tipo: string) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const comoTexto = (nombre: string, contenido: string) => new File([contenido], nombre, { type: 'text/plain' });

/** ¿El celular deja mandar archivos a otra app (Drive, correo, WhatsApp)? */
export function puedeCompartir(): boolean {
  try {
    return !!navigator.canShare?.({ files: [comoTexto('prueba.txt', 'prueba')] });
  } catch {
    return false;
  }
}

/** Abre el menú de compartir. Devuelve false si la persona lo cerró sin mandar nada. */
export const compartir = (nombre: string, contenido: string) => mandar(comoTexto(nombre, contenido));

const comoPng = (nombre: string, imagen: Blob) => new File([imagen], nombre, { type: 'image/png' });
/** ¿Y deja mandar una imagen? */
export function puedeCompartirImagen(): boolean {
  try {
    return !!navigator.canShare?.({ files: [comoPng('prueba.png', new Blob(['prueba']))] });
  } catch {
    return false;
  }
}
/** Lo mismo que `compartir`, con una imagen. */
export const compartirImagen = (nombre: string, imagen: Blob) => mandar(comoPng(nombre, imagen));

async function mandar(archivo: File): Promise<boolean> {
  try {
    await navigator.share({ files: [archivo] });
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return false;
    throw e;
  }
}
