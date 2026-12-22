/** Los datos del módulo de Finanzas: los mismos que ya llevaba Mis Finanzas. */

export type TipoMovimiento = 'gasto' | 'ingreso';

export interface Movimiento {
  id: string;
  tipo: TipoMovimiento;
  /** En pesos, siempre mayor que cero */
  monto: number;
  categoria: string;
  /** AAAA-MM-DD */
  fecha: string;
  nota: string;
}

/** Plata que se puso en una meta o se pagó de una deuda. Negativa si se retiró. */
export interface Abono {
  fecha: string;
  monto: number;
}

export interface Meta {
  id: string;
  nombre: string;
  objetivo: number;
  /** AAAA-MM-DD, o '' si no tiene */
  fechaLimite: string;
  aportes: Abono[];
}

/** 'debo': lo que yo debo. 'medeben': lo que me deben. */
export type TipoDeuda = 'debo' | 'medeben';

export interface Deuda {
  id: string;
  nombre: string;
  tipo: TipoDeuda;
  monto: number;
  nota: string;
  abonos: Abono[];
}

export interface DatosFinanzas {
  version: 1;
  /** En el orden en que se anotaron */
  movimientos: Movimiento[];
  categorias: Record<TipoMovimiento, string[]>;
  /** Límite de gasto por categoría, igual todos los meses */
  presupuestos: Record<string, number>;
  metas: Meta[];
  deudas: Deuda[];
}

export const CATEGORIAS_BASE: Record<TipoMovimiento, readonly string[]> = {
  gasto: ['Mercado', 'Restaurantes', 'Transporte', 'Vivienda', 'Servicios', 'Salud', 'Entretenimiento', 'Ropa', 'Educación', 'Otros'],
  ingreso: ['Salario', 'Ventas', 'Regalos', 'Otros'],
};

/** Los mismos largos máximos de Mis Finanzas. */
export const LARGO = { nota: 120, nombre: 40, notaDeuda: 80, categoria: 30 } as const;
