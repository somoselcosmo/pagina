import type { ConId } from '../../base/listas';
import { conEscritos, enOrden } from './orden';
import type { Cosa, DatosAnimo, Escrito, Marca } from './tipos';

/*
 * Junta lo que ya hay en la app con lo que trae un archivo, sin duplicar nada. Lo de aquí manda: del archivo solo
 * se agrega lo que falta.
 */

export interface Junta {
  datos: DatosAnimo;
  /** Lo que el archivo agrega */
  nuevos: Record<'marcas' | 'cosas' | 'escritos', number>;
  /** Lo que está en los dos lados y dice otra cosa: se deja como está aquí */
  distintos: number;
}

const deMarca = (m: Marca) => JSON.stringify([m.fecha, m.hora, m.viento, m.altura, m.que, m.texto, !!m.fuera]);
const deCosa = (c: Cosa) => JSON.stringify([c.fecha, c.texto]);
const deEscrito = (e: Escrito) => e.texto.trim();

function loQueFalta<T extends ConId>(aqui: readonly T[], archivo: readonly T[], loQueDice: (x: T) => string) {
  const mias = new Map(aqui.map((x) => [x.id, loQueDice(x)]));
  return {
    faltan: archivo.filter((x) => !mias.has(x.id)),
    distintas: archivo.filter((x) => mias.has(x.id) && mias.get(x.id) !== loQueDice(x)).length,
  };
}

export function juntar(aqui: DatosAnimo, archivo: DatosAnimo): Junta {
  const marcas = loQueFalta(aqui.marcas, archivo.marcas, deMarca);
  const cosas = loQueFalta(aqui.cosas, archivo.cosas, deCosa);
  const escritos = loQueFalta(aqui.escritos, archivo.escritos, deEscrito);
  return {
    datos: {
      ...conEscritos([...aqui.escritos, ...escritos.faltan]),
      marcas: enOrden([...aqui.marcas, ...marcas.faltan]),
      cosas: [...aqui.cosas, ...cosas.faltan],
      // Si en alguno de los dos lados se cerró la cortina, sigue cerrada: es para que nadie vea.
      cortina: aqui.cortina || archivo.cortina,
    },
    nuevos: { marcas: marcas.faltan.length, cosas: cosas.faltan.length, escritos: escritos.faltan.length },
    distintos: marcas.distintas + cosas.distintas + escritos.distintas,
  };
}
