import { createContext, useContext } from 'react';
import type { Buscado } from './cuentas';
import type { DatosFinanzas, Fijo, Movimiento, TipoMovimiento } from './tipos';

export type VistaFinanzas = 'resumen' | 'movimientos' | 'presupuestos' | 'metas' | 'opciones';

/** Con qué se abre la hoja de anotar, además de vacía. */
export type Borrador = Partial<Pick<Movimiento, 'monto' | 'categoria' | 'nota' | 'cuenta' | 'fecha' | 'fijo'>> & {
  /** En un traslado, a qué cuenta llega */
  a?: string;
};

/** Las hojas que se pueden abrir en Finanzas. Van por id: así siempre muestran lo último guardado. */
export type HojaFinanzas =
  | { que: 'anotar'; tipo?: TipoMovimiento | 'traslado'; como?: Borrador }
  /** Uno que ya está: gasto, ingreso, traslado o ajuste */
  | { que: 'movimiento'; id: string }
  | { que: 'categoria'; tipo: TipoMovimiento; nombre: string }
  /** `alTerminar` recibe el nombre con el que quedó */
  | { que: 'editar-categoria'; tipo: TipoMovimiento; nombre?: string; alTerminar?: (nombre: string) => void }
  | { que: 'limite'; categoria: string }
  | { que: 'tope' }
  /** Los de todas las categorías, deslizando */
  | { que: 'topes' }
  /** De dónde salen las cifras del mes que se está viendo */
  | { que: 'cuentas-claras' }
  | { que: 'fijo'; id?: string; como?: Partial<Fijo> }
  | { que: 'cuentas' }
  | { que: 'cuenta'; id: string }
  | { que: 'editar-cuenta'; id?: string }
  | { que: 'saldo'; cuenta: string }
  | { que: 'meta'; id: string }
  | { que: 'editar-meta'; id?: string }
  | { que: 'aporte'; id: string; retirar?: boolean; cual?: number }
  | { que: 'deuda'; id: string }
  | { que: 'editar-deuda'; id?: string }
  | { que: 'pago'; id: string; cual?: number };

/** Lo que usan todas las pantallas y hojas del módulo. */
export interface EnFinanzas {
  datos: DatosFinanzas;
  hoy: string;
  /** El mes que se está viendo, igual en todas las secciones */
  mes: string;
  alCambiarMes: (mes: string) => void;
  abrir: (h: HojaFinanzas) => void;
  /** Guarda un cambio y muestra el aviso con «Deshacer». Devuelve true solo si quedó guardado. */
  cambiar: (hacer: (d: DatosFinanzas) => DatosFinanzas, aviso: string) => Promise<boolean>;
  ir: (v: VistaFinanzas) => void;
  /** Qué se está buscando en Movimientos */
  buscado: Buscado;
  buscar: (b: Partial<Buscado>) => void;
  /** Va a Movimientos y muestra solo lo que se pide */
  ver: (b: Partial<Buscado>) => void;
  /** Que se vea lo que se acaba de anotar: pintado, en su mes, y con la moneda del marranito */
  anotado: (id: string, fecha: string, va?: 'entra' | 'sale') => void;
  /** Lo último que se anotó, mientras se ve pintado */
  recien: { id: string; va?: 'entra' | 'sale' } | null;
}

/** Lo que se pidió desde Inicio: se abre al llegar. */
export const alLlegar: { hoja?: HojaFinanzas } = {};

export const Contexto = createContext<EnFinanzas>(null!);
export const useFinanzas = () => useContext(Contexto);

export const SIN_FILTRO: Buscado = { filtro: 'todos', categoria: '', cuenta: '', busqueda: '' };
