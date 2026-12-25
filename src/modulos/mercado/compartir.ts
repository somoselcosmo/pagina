import { porPasillo } from './cuentas';
import { cuanto } from './pasillos';
import type { Cosa } from './tipos';

/** «- Banano, 3 libras (que no estén maduros)». Si el nombre trae números va con equis, para no enredarlos: «- Cerveza 330 ml x6». */
const renglon = (c: Cosa) => {
  const cuantas = cuanto(c.cantidad, c.unidad).replaceAll('\u00a0', ' ');
  return `- ${c.nombre}${cuantas && (/\d/.test(c.nombre) ? ' x' : ', ') + cuantas}${c.nota && ` (${c.nota.replace(/[()]/g, '')})`}`;
};

/**
 * La lista como se manda por WhatsApp: por pasillos, y sin lo que ya está en la bolsa. Quien también tenga la app la
 * puede pegar en «Agregar» y le queda igual (entender.ts).
 */
export const enTexto = (faltan: readonly Cosa[]) =>
  ['Lista de mercado', ...porPasillo(faltan).map((p) => [`${p.nombre}:`, ...p.cosas.map(renglon)].join('\n'))].join('\n\n');
