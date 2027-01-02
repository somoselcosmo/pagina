import type { ComponentType, ReactNode } from 'react';
import type { Cajon } from '../base/cajon';
import type { Comparte, Recibe } from './asuntos';
import type { IdModulo } from './catalogo';
import type { NombreIcono } from '../piezas/Icono';

/*
 * Lo que la app necesita saber de un módulo. Cada uno lo dice en su ficha (src/modulos/<módulo>/ficha.tsx) y el
 * resto de la app no lo nombra: Inicio, su presentación, la copia de seguridad, traer datos y borrar salen de aquí.
 * Los pasos para agregar uno están en notas/16-un-modulo-nuevo.md.
 */

/** Lo que se baja al descargar el módulo (paquete-<módulo>.ts). D son sus datos. */
export interface Paquete<D = unknown> {
  Pantalla: ComponentType<PropsPantalla>;
  /** La primera vez, si su ficha dice que tiene */
  Instrucciones?: ComponentType<PropsInstrucciones>;
  /** Lo de adentro de su celda en el panal de Inicio, con src/piezas/EnCelda.tsx */
  Celda: ComponentType<PropsInicio>;

  // ---------- En «Lo de hoy» ----------
  /** Lo que falta hoy, de lo más urgente a lo menos. Lo que ya se hizo no va. `ahora` es la hora: '15:00' */
  paraHoy?(d: D, hoy: string, ahora: string): Pendiente<D>[];
  /** Devuelve solo lo que cambió: con esto se deshace lo que se resolvió desde Inicio */
  sinCambio?(ahora: D, antes: D, despues: D): D;
  /** Lo que se marca de un toque, en un renglón debajo de lo demás */
  Marcas?: ComponentType<PropsMarcas>;
  /** Lo que se dice si solo falta eso. '' si no falta nada */
  porMarcar?(d: D, hoy: string): string;

  /** Si hay más de una forma de entrar, Inicio pregunta por cuál. Vacío: se entra como siempre */
  puertas?(d: D): Puerta[];
}

export interface PropsInstrucciones {
  /** Ya se leyeron, o se saltaron: se abre el módulo */
  alTerminar: () => void;
  /** Se devolvió a donde estaba */
  alSalir: () => void;
}

export interface PropsInicio {
  hoy: string;
}
export interface PropsMarcas extends PropsInicio {
  alAbrir: () => void;
}

/** Algo que falta hoy. Se resuelve ahí mismo, con `hacer`, o se va a donde se hace, con `ir`. */
export interface Pendiente<D = unknown> {
  /** No se repite dentro de su módulo */
  id: string;
  que: string;
  /** Lo que ayuda a decidir: cuánta plata, a qué hora, desde cuándo */
  dato?: ReactNode;
  /** 'HH:MM', si es a una hora */
  hora?: string;
  /** Está pasando ahora: va de primero */
  ya?: true;
  /** Es de mañana, y conviene saberlo hoy: va de último */
  deManana?: true;
  /** No va bien: se dice en rojo */
  mal?: true;
  /** Lo escribió la persona: en vez del sello del módulo lleva un lápiz */
  aLapiz?: true;
  /** Lo que dice el botón */
  boton: string;
  hacer?(d: D): D;
  /** Lo que se dice al quedar hecho */
  aviso?: string;
  /** A qué vista va, o directo a anotar. `antes` deja algo abierto para cuando llegue */
  ir?: { vista?: string; anotar?: true; antes?: () => void };
}

export interface Puerta {
  texto: string;
  dice: string;
  /** Si no se dice, por la entrada de siempre */
  vista?: string;
}

export interface PropsPantalla {
  /** La parte del módulo que se está viendo. Si tiene una sola, siempre es `entrada` */
  vista: string;
  /** `antes`: a cuál devuelve «atrás», si no es a la entrada */
  alCambiarVista: (vista: string, antes?: string) => void;
  /** Entrar directo a anotar */
  anotar?: boolean;
  /** Se entró derecho a esa vista, como desde otro módulo: al volver se sale por donde se vino */
  directo?: boolean;
  alSalir: () => void;
  /** Ir a otro módulo, o derecho a una de sus vistas. Al salir de él se vuelve a este */
  alIrA: (id: IdModulo, vista?: string) => void;
  /** Ir a traer datos de otra app */
  alTraer: () => void;
}

export interface PropsDibujo {
  /** Solo el contorno, como cuando no se ha descargado */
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

/** Lo que se hace en un módulo y tiene su celda en Mi panal. Cuáles son y cuánto piden está en src/panal/celdas.ts */
export type HechoDeModulo = 'lista' | 'meta' | 'mes' | 'libro' | 'oficios';

export interface ParaElPanal<D> {
  /** Los días en que se anotó algo. Pueden venir repetidos y sin orden */
  dias(d: D): string[];
  /** Cuánto se lleva de cada cosa */
  lleva?(d: D): Partial<Record<HechoDeModulo, number>>;
  /** Lo que se cocinó, con su día: «2026-12-28 ajiaco» */
  platos?(d: D): string[];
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
  // ---------- En su presentación (src/pantallas/ComoFunciona.tsx) ----------
  nombre: string;
  /** Para qué sirve, en una frase */
  frase: string;
  /**
   * 'pronto': se muestra en Inicio, pero todavía no se puede descargar.
   * 'apagado': no sale en ninguna parte ni se puede poner. Lo que la gente anotó en él sigue guardado, va en la copia y se borra desde Ajustes
   */
  estado: 'listo' | 'pronto' | 'apagado';
  hace: readonly string[];
  /** Qué datos guarda, dicho claro antes de descargarlo */
  guarda: string;

  // ---------- En Inicio ----------
  /** Lo que se anota en él, como uno lo diría: «Un gasto». Sale al tocar Anotar */
  anota: string;
  /** El dibujo de su sello, en «Lo de hoy» y en Almanaque. Su tinta está en sellos.css */
  sello: NombreIcono;

  // ---------- El dibujo ----------
  Dibujo: ComponentType<PropsDibujo>;
  /** Ancho y alto del dibujo */
  forma: string;
  /** Cómo encontrar el dibujo en Inicio y adentro, para que viaje de un lado al otro */
  dibujoAfuera: string;
  dibujoAdentro: string;

  // ---------- Las pantallas ----------
  codigo: () => Promise<Paquete>;
  /** Por dónde se entra */
  entrada: string;
  /**
   * Su paquete trae `Instrucciones`: salen solas al abrirlo por primera vez, si no hay nada anotado (src/piezas/Instrucciones.tsx).
   * Con una función, salen mientras ella diga, también si se entra derecho a anotar: para lo que nadie debe dejar de leer
   */
  instrucciones?: true | ((d: D) => boolean);
  /** Guarda datos de salud: no se abre ni se anota nada en él sin el permiso (src/base/permiso.ts) */
  sensible?: true;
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
  /** Lo que se puede borrar aparte, sin borrar lo demás */
  borraParte?: { boton: string; titulo: string; dice: string; listo: string; hay(d: D): boolean; hacer(d: D): D };
  /** Lo que se queda al quitar el permiso, porque no es de salud */
  sinPermiso?(d: D): D;
  /** El nombre de la persona se escribe en este módulo: se borra con sus datos */
  conNombre?: true;

  // ---------- Con los demás módulos ----------
  /** Lo que los demás pueden mirar en la cartelera (cartelera.ts), asunto por asunto */
  comparte?: Comparte<D>;
  /** Lo que los demás le pueden pedir que anote (encargos.ts) */
  recibe?: Recibe<D>;
  /** Una sola vez, al abrir la app y con los datos ya leídos: lo que hace aunque su pantalla no se abra */
  alArrancar?: () => void;

  /** Lo que llena celdas en Mi panal (src/panal) */
  panal: ParaElPanal<D>;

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
