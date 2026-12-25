import { nuevoId, sinTildes } from '../../base/formato';
import { useCartelera } from '../cartelera';
import { encargar, useHayQuien } from '../encargos';
import { terminar } from './cambios';
import { mercado } from './datos';
import { sinCambio } from './deshacer';
import type { Compra, DatosMercado } from './tipos';

/*
 * Lo que Mercado hace con la plata: mira cuánto queda para mercado y, si la persona quiere, le pide a quien lleve la
 * plata que anote el gasto. No sabe quién es ni toca sus datos (cartelera.ts y encargos.ts).
 */

const CATEGORIA = 'Mercado';
const esDeMercado = (x: { categoria: string }) => sinTildes(x.categoria) === sinTildes(CATEGORIA);

/** Lo que queda para mercado este mes. null si no hay un límite puesto. */
export const useLoQueQueda = (): number | null => useCartelera('limites')?.find(esDeMercado)?.queda ?? null;

/** Las cuentas para decir con qué se pagó, y con cuál fue la última vez. null si nadie puede anotar el gasto. */
export function useConQuePagar() {
  const [anota, cuentas, movimientos] = [useHayQuien('gasto'), useCartelera('cuentas') ?? [], useCartelera('movimientos')];
  if (!anota) return null;
  const ultima = movimientos?.findLast((m) => m.tipo === 'gasto' && esDeMercado(m))?.cuenta;
  return { cuentas, ultima: (cuentas.find((c) => c.id === ultima) ?? cuentas[0])?.id ?? '' };
}

/** Si el gasto de una compra sigue anotado: se pudo haber borrado allá. */
export const useSigueAnotado = (gasto: string | undefined): boolean => !!useCartelera('movimientos')?.some((m) => m.id === gasto);

/**
 * Guarda la compra y, con una cuenta (o '', si no están separadas), también el gasto: o quedan los dos, o ninguno.
 * Devuelve cómo deshacerlo, que quita solo eso.
 */
export async function guardarCompra(compra: Compra, cuenta: string | null): Promise<() => Promise<unknown>> {
  let antes: DatosMercado;
  let despues: DatosMercado;
  const alReves = (d: DatosMercado) => sinCambio(d, antes, despues);
  const guardar = (c: Compra) => (d: DatosMercado) => (despues = terminar((antes = d), c));
  if (cuenta === null) {
    await mercado.cambiar(guardar(compra));
    return () => mercado.cambiar(alReves);
  }
  const gasto = nuevoId();
  const { fecha, total: monto, lugar } = compra;
  const deshacer = await encargar(mercado, guardar({ ...compra, gasto }), 'gasto', { id: gasto, fecha, monto, categoria: CATEGORIA, nota: lugar === CATEGORIA ? '' : lugar, cuenta });
  return () => deshacer(alReves);
}
