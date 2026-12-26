import type { ComponentType } from 'react';
import type { Cajon } from '../base/cajon';
import type { Comparte, Recibe } from './asuntos';
import type { IdModulo } from './catalogo';

/*
 * Lo que la app necesita saber de un módulo. Cada uno lo dice en su ficha (src/modulos/<módulo>/ficha.tsx) y el
 * resto de la app no lo nombra: la Tienda, Inicio, la copia de seguridad, traer datos y borrar salen de aquí.
 * Los pasos para agregar uno están en notas/16-un-modulo-nuevo.md.
 */

/** Lo que se baja al agregar el módulo (paquete-<módulo>.ts). */
export interface Paquete {
  Pantalla: ComponentType<PropsPantalla>;
  Tarjeta: ComponentType<PropsTarjeta>;
}

/** Lo que se ve de un módulo en Inicio. */
export interface PropsTarjeta {
  hoy: string;
  alAbrir: () => void;
  /** Derecho a una de sus vistas. Al salir se vuelve a Inicio */
  alAbrirEn: (vista: string) => void;
  alAnotar: () => void;
}

export interface PropsPantalla {
  /** La parte del módulo que se está viendo. Si tiene una sola, siempre es `entrada` */
  vista: string;
  alCambiarVista: (vista: string) => void;
  /** Entrar directo a anotar */
  anotar?: boolean;
  alSalir: () => void;
  /** Ir a otro módulo, o derecho a una de sus vistas. Al salir de él se vuelve a este */
  alIrA: (id: IdModulo, vista?: string) => void;
  /** Ir a traer datos de otra app */
  alTraer: () => void;
}

export interface PropsDibujo {
  /** Solo el contorno, como cuando no se ha agregado */
  aLapiz: boolean;
  /** Cuánto lleva el trazo, de 0 a 1 */
  parte: number;
  /** Cuántas veces se ha pintado aquí mismo */
  veces: number;
}

/** Lo que da juntar lo de aquí con lo de un archivo. */
export interface Junto<D> {
  datos: D;
  /** Lo que el archivo agrega */
  nuevos: Record<string, number>;
  /** Cosas que están en los dos lados con datos distintos: se dejan como están aquí */
  distintos: number;
}

export interface AlBorrar {
  /** Lo que se va, parte por parte. Vacío: no hay nada anotado */
  hay: string[];
  dice: string;
  /** Qué pasa la próxima vez que se abra */
  luego?: string;
}

/**
 * D son los datos del módulo y X, la cuenta de lo que vino dañado. Por fuera nadie los mira por dentro: se le
 * entregan otra vez a la ficha.
 */
export interface Ficha<D = unknown, X = unknown> {
  // ---------- En la Tienda ----------
  nombre: string;
  /** Para qué sirve, en una frase */
  frase: string;
  /** 'pronto': se muestra en la Tienda, pero todavía no se puede agregar */
  estado: 'listo' | 'pronto';
  hace: readonly string[];
  /** Qué datos guarda, dicho claro antes de agregarlo */
  guarda: string;

  // ---------- El dibujo ----------
  Dibujo: ComponentType<PropsDibujo>;
  /** Ancho y alto del dibujo */
  forma: string;
  /** Cómo encontrar el dibujo en Inicio o en la Tienda y adentro, para que viaje de un lado al otro */
  dibujoAfuera: string;
  dibujoAdentro: string;

  // ---------- Las pantallas ----------
  codigo: () => Promise<Paquete>;
  /** Por dónde se entra */
  entrada: string;
  /** Ocupa la página completa, con sus propios estilos: no puede entrar por debajo de una hoja */
  aparte?: true;

  // ---------- Los datos ----------
  cajon: Cajon<D>;
  /** Lee lo que venga en un archivo, y dice qué estaba dañado */
  leer(crudo: unknown): { datos: D; descartados: X };
  /** No hay nada anotado */
  vacio(d: D): boolean;
  /** Ni siquiera hay algo que borrar, si no es lo mismo que `vacio` */
  sinNada?(d: D): boolean;
  /** El nombre de la persona se escribe en este módulo: se borra con sus datos */
  conNombre?: true;

  // ---------- Con los demás módulos ----------
  /** Lo que los demás pueden mirar en la cartelera (cartelera.ts), asunto por asunto */
  comparte?: Comparte<D>;
  /** Lo que los demás le pueden pedir que anote (encargos.ts) */
  recibe?: Recibe<D>;

  // ---------- Traer un archivo ----------
  /** La app de donde vienen los datos, si había una antes de este módulo */
  vieneDe?: 'mis-finanzas' | 'avocado';
  juntar(aqui: D, archivo: D): Junto<D>;
  /** Si no es dejar solo lo del archivo */
  reemplazar?(aqui: D, archivo: D): D;
  /** Lo que de todas formas se queda, en una frase. '' si no queda nada */
  seQueda?(aqui: D, archivo: D): string;
  loNuevo(j: Junto<D>): string[];
  loDanado(x: X): string[];
  /** Los totales, para comparar */
  filas(d: D, hoy: string): [string, string][];
  /** Lo principal que hay: «27 movimientos» */
  cuanto(d: D): string;
  /** Una frase con el resultado: « El saldo queda en $ 5.000.» */
  comoQueda?(d: D): string;
  /** Todo, en una línea. '' si no hay nada */
  enUnaLinea(d: D): string;
  /** El botón para ir a verlo al terminar */
  ver: string;

  // ---------- Borrar ----------
  alBorrar(d: D, nombre: string): AlBorrar;
}
