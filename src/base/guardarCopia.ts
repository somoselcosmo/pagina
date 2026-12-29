import { mensajeria } from '../mensajeria/guardado';
import { cosecha } from '../cosecha/guardado';
import { panal } from '../panal/guardado';
import { ajustes } from './ajustes';
import { compartir, descargar } from './archivos';
import { armarCopia, datosDeAqui, nombreCopia } from './copia';
import { hoyISO } from './fechas';

export type Via = 'descargar' | 'compartir';

/** Hace el archivo de copia y anota cuándo se hizo. Devuelve su nombre, o null si la persona se arrepintió. */
export async function guardarCopia(via: Via): Promise<string | null> {
  const ahora = new Date().toISOString();
  const texto = JSON.stringify(armarCopia(ajustes.valor(), datosDeAqui(), ahora, mensajeria.valor().aprendido, panal.valor(), cosecha.valor()), null, 2);
  // Los celulares dejan compartir archivos .txt, pero no .json. Por dentro son iguales y la app abre los dos.
  const nombre = nombreCopia(hoyISO(), via === 'compartir' ? 'txt' : 'json');
  if (via === 'compartir') {
    if (!(await compartir(nombre, texto))) return null;
  } else {
    descargar(nombre, texto, 'application/json');
  }
  await ajustes.cambiar((a) => ({ ...a, ultimaCopia: ahora }));
  return nombre;
}
