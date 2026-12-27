import type { Cajon } from '../base/cajon';
import { nuevoId, sinTildes } from '../base/formato';
import type { Encargos } from './asuntos';
import { useCartelera } from './cartelera';
import { encargar, useHayQuien } from './encargos';

/*
 * Lo que necesita un módulo para que algo que se pagó quede también como un gasto: con qué se pagó, y guardar los dos a
 * la vez. No sabe qué módulo lleva la plata (cartelera.ts y encargos.ts). El interruptor está en src/piezas/EnFinanzas.tsx.
 */

/** Lo que costó algo, y con qué cuenta queda en Finanzas: null si no se anota allá. */
export interface Pago {
  costo: number;
  cuenta: string | null;
}

/** Las cuentas para decir con qué se pagó, y con cuál fue la última vez en esa categoría. null si nadie puede anotar el gasto. */
export function useConQuePagar(categoria: string) {
  const [anota, cuentas, movimientos] = [useHayQuien('gasto'), useCartelera('cuentas') ?? [], useCartelera('movimientos')];
  if (!anota) return null;
  const ultima = movimientos?.findLast((m) => m.tipo === 'gasto' && sinTildes(m.categoria) === sinTildes(categoria))?.cuenta;
  return { cuentas, ultima: (cuentas.find((c) => c.id === ultima) ?? cuentas[0])?.id ?? '' };
}

/** Si un gasto que se encargó sigue anotado: se pudo haber borrado allá. */
export const useSigueAnotado = (gasto: string | undefined): boolean => !!useCartelera('movimientos')?.some((m) => m.id === gasto);

/**
 * Guarda un cambio y, si viene el gasto, también lo encarga: o quedan los dos, o ninguno. `hacer` recibe el id del gasto,
 * para dejarlo escrito en lo propio. Devuelve cómo deshacerlo, que quita solo eso.
 */
export async function guardarConGasto<D>(
  cajon: Cajon<D>,
  hacer: (d: D, gasto?: string) => D,
  sinCambio: (ahora: D, antes: D, despues: D) => D,
  gasto: Omit<Encargos['gasto'], 'id'> | null,
): Promise<() => Promise<unknown>> {
  let antes: D;
  let despues: D;
  const alReves = (d: D) => sinCambio(d, antes, despues);
  if (!gasto) {
    await cajon.cambiar((d) => (despues = hacer((antes = d))));
    return () => cajon.cambiar(alReves);
  }
  const id = nuevoId();
  const deshacer = await encargar(cajon, (d) => (despues = hacer((antes = d), id)), 'gasto', { id, ...gasto });
  return () => deshacer(alReves);
}
