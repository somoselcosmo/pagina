/*
 * Los datos del módulo de Finanzas. La versión 1 eran los mismos de Mis Finanzas. La 2 agrega las cuentas, los
 * traslados, los pagos fijos, el tope del mes y la apariencia de las categorías. Todo lo nuevo es opcional: los
 * datos de antes se leen igual y dan los mismos totales.
 */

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
  /** En qué cuenta. Sin esto, en la principal. */
  cuenta?: string;
  /** El pago fijo con el que se anotó, y la fecha en que tocaba */
  fijo?: { id: string; fecha: string };
}

/** Plata que se puso en una meta o se pagó de una deuda. Negativa si se retiró. */
export interface Abono {
  fecha: string;
  monto: number;
  /** El movimiento que se anotó junto con él */
  mov?: string;
  /** Lo que ya se tenía al crear la meta: no es lo que se apartó ese mes */
  inicial?: true;
  /** Se pagó antes de decir cuándo es el próximo pago de la deuda: no es de esa cuota */
  previo?: true;
}

export interface Meta {
  id: string;
  nombre: string;
  objetivo: number;
  /** AAAA-MM-DD, o '' si no tiene */
  fechaLimite: string;
  aportes: Abono[];
  icono?: string;
  color?: string;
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
  /** Cuánto se paga cada vez */
  cuota?: number;
  /** Desde qué fecha toca pagar. Se repite cada mes, el mismo día. */
  pago?: string;
}

/** Dónde está la plata. De una tarjeta de crédito sale en rojo lo que se debe. */
export type ClaseCuenta = 'efectivo' | 'banco' | 'ahorro' | 'tarjeta';

export interface Cuenta {
  id: string;
  nombre: string;
  clase: ClaseCuenta;
}

/** La cuenta de todo lo que no dice en cuál está. */
export const PRINCIPAL = 'principal';
/** No es ninguna cuenta: lo que entra o sale de aquí ajusta un saldo sin contar como gasto ni como ingreso. */
export const FUERA = '';

/** Plata que pasa de una cuenta a otra, o un ajuste del saldo. No es un gasto ni un ingreso. */
export interface Traslado {
  id: string;
  fecha: string;
  monto: number;
  de: string;
  a: string;
  nota: string;
}

/** Cada cuánto se repite un pago fijo. 'quincena' es el 15 y el 30. */
export type Cada = 'semana' | 'catorcena' | 'quincena' | 'mes' | 'bimestre' | 'trimestre' | 'semestre' | 'anio';

/** Algo que se paga o entra cada tanto. La app lo recuerda, pero solo se anota cuando la persona lo confirma. */
export interface Fijo {
  id: string;
  tipo: TipoMovimiento;
  monto: number;
  categoria: string;
  /** Cómo se llama: «Arriendo», «Netflix». '' usa el nombre de la categoría. */
  nota: string;
  cuenta?: string;
  cada: Cada;
  /** La primera fecha que le toca */
  desde: string;
  /** La última, o '' si no termina */
  hasta: string;
  /** Las fechas que se dejaron pasar sin anotar */
  saltos: string[];
}

/** Con qué dibujo y color se ve una categoría, si la persona lo cambió. */
export interface Apariencia {
  icono?: string;
  color?: string;
}

export interface DatosFinanzas {
  version: 2;
  /** En el orden en que se anotaron */
  movimientos: Movimiento[];
  categorias: Record<TipoMovimiento, string[]>;
  /** Límite de gasto por categoría, igual todos los meses */
  presupuestos: Record<string, number>;
  metas: Meta[];
  deudas: Deuda[];
  /** Vacío: toda la plata está junta. Si hay alguna, la principal siempre está. */
  cuentas: Cuenta[];
  traslados: Traslado[];
  fijos: Fijo[];
  /** Cuánto se quiere gastar en todo el mes, o 0 si no se puso */
  tope: number;
  apariencia: Record<TipoMovimiento, Record<string, Apariencia>>;
}

export const CATEGORIAS_BASE: Record<TipoMovimiento, readonly string[]> = {
  gasto: ['Mercado', 'Restaurantes', 'Transporte', 'Vivienda', 'Servicios', 'Salud', 'Entretenimiento', 'Ropa', 'Educación', 'Otros'],
  ingreso: ['Salario', 'Ventas', 'Regalos', 'Otros'],
};

/** Los mismos largos máximos de Mis Finanzas, y el del nombre de una cuenta. */
export const LARGO = { nota: 120, nombre: 40, notaDeuda: 80, categoria: 30, cuenta: 24 } as const;
