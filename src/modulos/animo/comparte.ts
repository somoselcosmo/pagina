import type { Comparte } from '../asuntos';
import { climaDe } from './climas';
import { enElParaguas } from './cuentas';
import type { DatosAnimo } from './tipos';

/**
 * Lo que Ánimo les deja ver a los demás módulos: cómo estuvo el cielo y lo que hay en el paraguas. Lo que se escribió en un rato
 * malo y el diario no salen de aquí.
 */
export const comparte: Comparte<DatosAnimo> = {
  cielos: (d) => d.marcas.map((m) => ({ id: m.id, fecha: m.fecha, hora: m.hora, clima: climaDe(m) })),
  recuerdos: (d) => enElParaguas(d).map(({ id, fecha, texto }) => ({ id, fecha, texto })),
};
