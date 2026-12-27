import { ajustes } from '../base/ajustes';
import { cambiarVarios, useCajon, type Cajon } from '../base/cajon';
import type { Encargo, Encargos } from './asuntos';
import { MODULOS, type Modulo } from './catalogo';

/*
 * Los encargos: un módulo le pide a otro que anote algo, como el gasto de una compra o lo que falta para cocinar. Mirar lo de otro es por la
 * cartelera (cartelera.ts); esto es para cuando la persona pide que algo quede en los dos.
 *
 * - Nadie entra a los datos de otro: quien recibe el encargo lo anota él mismo (su recibe.ts).
 * - Lo de los dos se guarda de una vez: o queda todo, o no queda nada.
 * - Solo lo recibe un módulo que esté agregado. Si no hay ninguno, esa opción no se ofrece.
 */

const quien = (que: Encargo, agregados: readonly string[]) => MODULOS.find((m) => m.recibe?.[que] && agregados.includes(m.id));

/** Si ahora hay un módulo que reciba ese encargo. */
export const hayQuien = (que: Encargo): boolean => !!quien(que, ajustes.valor().modulos);
/** Para una pantalla: si hay un módulo que reciba ese encargo. */
export const useHayQuien = (que: Encargo): boolean => !!quien(que, useCajon(ajustes).modulos);

/** Cambia lo de un módulo y lo del que recibe, a la vez. */
const enLosDos = <D>(mio: Cajon<D>, cambio: (d: D) => D, otro: Modulo, suyo: (d: unknown) => unknown) =>
  cambiarVarios([mio.clave, otro.cajon.clave], (guardado) => ({
    [mio.clave]: cambio(mio.leer(guardado[mio.clave])),
    [otro.cajon.clave]: suyo(otro.cajon.leer(guardado[otro.cajon.clave])),
  }));

/**
 * Hace un cambio en lo propio y, con él, el encargo. Devuelve cómo deshacerlo: recibe el cambio al revés en lo propio,
 * y quita solo eso del otro módulo.
 */
export async function encargar<D, E extends Encargo>(mio: Cajon<D>, cambio: (d: D) => D, que: E, x: Encargos[E]): Promise<(alReves: (d: D) => D) => Promise<void>> {
  const otro = quien(que, ajustes.valor().modulos);
  if (!otro) throw new Error(`No hay un módulo agregado que reciba «${que}»`);
  const { anotar, quitar } = otro.recibe![que]!;
  let [antes, despues]: unknown[] = [];
  await enLosDos(mio, cambio, otro, (d) => (despues = anotar((antes = d), x)));
  return (alReves) => enLosDos(mio, alReves, otro, (d) => quitar(d, x, antes, despues));
}
