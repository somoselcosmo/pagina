import { sinTildes } from '../../base/formato';
import { useCartelera } from '../cartelera';
import { guardarConGasto } from '../gastos';
import { terminar } from './cambios';
import { mercado } from './datos';
import { sinCambio } from './deshacer';
import type { Compra } from './tipos';

/*
 * Lo que Mercado hace con la plata: mira cuánto queda para mercado y, si la persona quiere, le pide a quien lleve la
 * plata que anote el gasto. No sabe quién es ni toca sus datos (gastos.ts).
 */

export const CATEGORIA = 'Mercado';

/** Lo que queda para mercado este mes. null si no hay un límite puesto. */
export const useLoQueQueda = (): number | null => useCartelera('limites')?.find((x) => sinTildes(x.categoria) === sinTildes(CATEGORIA))?.queda ?? null;

/** Guarda la compra y, con una cuenta (o '', si no están separadas), también el gasto. Devuelve cómo deshacerlo. */
export const guardarCompra = (compra: Compra, cuenta: string | null) =>
  guardarConGasto(
    mercado,
    (d, gasto) => terminar(d, gasto ? { ...compra, gasto } : compra),
    sinCambio,
    cuenta === null ? null : { fecha: compra.fecha, monto: compra.total, categoria: CATEGORIA, nota: compra.lugar === CATEGORIA ? '' : compra.lugar, cuenta },
  );
