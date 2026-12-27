import { mayuscula } from '../../base/fechas';
import type { Pendiente } from '../ficha';
import { tachar } from './cambios';
import { deLaHoja, laDelDia, NADIE, paraInicio } from './cuentas';
import { aLaHora, deDonde, minuscula } from './textos';
import type { DatosAlmanaque } from './tipos';

/** Lo escrito a lápiz en la hoja de hoy. Lo de los otros módulos lo dice cada uno. Si la hoja ya se arrancó, nada. */
export function paraHoy(d: DatosAlmanaque, hoy: string, ahora: string): Pendiente<DatosAlmanaque>[] {
  if (laDelDia(d, hoy) !== hoy) return [];
  return paraInicio(deLaHoja(d, NADIE, hoy, hoy), ahora).map((c) => ({
    id: c.id, aLapiz: true, que: c.que, hora: c.hora, dato: c.hora ? mayuscula(aLaHora(c.hora)) : c.viene ? deDonde(c.viene, hoy, true, hoy) : '',
    boton: 'Listo', hacer: (a) => tachar(a, c.id, hoy), aviso: `Listo: ${minuscula(c.que)}`,
  }));
}
