import type { Comparte } from '../asuntos';
import { climaDe } from './climas';
import { enElParaguas } from './cuentas';
import type { DatosAnimo } from './tipos';

/**
 * Lo que Ánimo les deja ver a los demás módulos. Es íntimo: el que lo mire le pide permiso antes a la persona, con un
 * interruptor que empieza apagado. Lo que se escribió en un rato malo no sale de aquí.
 */
export const comparte: Comparte<DatosAnimo> = {
  cielos: (d) => d.marcas.map((m) => ({ id: m.id, fecha: m.fecha, hora: m.hora, clima: climaDe(m) })),
  recuerdos: (d) => enElParaguas(d).map(({ id, fecha, texto }) => ({ id, fecha, texto })),
};
