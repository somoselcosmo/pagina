import type { Pendiente } from '../ficha';
import { devolver } from './cambios';
import { porDevolver } from './cuentas';
import { enFrase, lo } from './textos';
import type { DatosEstanteria } from './tipos';

/** Lo que hay que devolver hoy, lo que ya tocaba y lo de mañana: para eso casi siempre hay que salir. */
export const paraHoy = ({ cosas }: DatosEstanteria, hoy: string): Pendiente<DatosEstanteria>[] =>
  porDevolver(cosas, hoy, 1).map((x) => {
    const { para } = x.ajeno!;
    return {
      id: x.id, que: `Devolver «${x.titulo}»`, dato: `Se ${para < hoy ? 'devolvía' : 'devuelve'} ${enFrase(para, hoy)}`, ...(para > hoy && { deManana: true }),
      boton: 'Listo', hacer: (d) => devolver(d, x.id, hoy), aviso: `Quedó como devuelt${lo(x) === 'la' ? 'a' : 'o'}`,
    };
  });
