import type { TipoMovimiento } from './tipos';

/** Las hojas que se pueden abrir en Finanzas. Van por id: así siempre muestran lo último guardado. */
export type HojaFinanzas =
  | { que: 'anotar'; tipo?: TipoMovimiento }
  | { que: 'movimiento'; id: string }
  | { que: 'limite'; categoria: string }
  | { que: 'meta'; id?: string }
  | { que: 'aporte'; id: string; retirar?: boolean }
  | { que: 'deuda'; id?: string }
  | { que: 'pago'; id: string }
  | { que: 'categoria'; tipo: TipoMovimiento };

export type Abrir = (h: HojaFinanzas) => void;
