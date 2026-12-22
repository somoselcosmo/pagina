import { useSyncExternalStore } from 'react';
import { cambiarCajones, leerCajon, pedirPersistencia, type Registro } from './almacen';

/*
 * Un cajón con memoria: lee del celular una vez, avisa a las pantallas cuando cambia
 * y muestra solo lo que ya quedó guardado.
 */

/** Los datos los guardó una versión más nueva de la app: no se tocan. */
export class DatosMasNuevos extends Error {
  constructor() {
    super('Estos datos los guardó una versión más nueva de la app.');
    this.name = 'DatosMasNuevos';
  }
}

export interface Cajon<T> {
  clave: string;
  cargar(): Promise<void>;
  valor(): T;
  /** Cuándo cambió por última vez, o '' si está vacío */
  cambio(): string;
  cambiar(hacer: (actual: T) => T): Promise<T>;
  suscribir(alCambiar: () => void): () => void;
  /** Convierte lo guardado (o nada) en datos seguros de usar */
  leer(crudo: unknown): T;
  /** Pone en pantalla lo que otra función acaba de guardar */
  recibir(registro: Registro | undefined): void;
}

const todos = new Map<string, Cajon<unknown>>();

// Avisa a las otras pestañas abiertas para que lean otra vez.
const canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('modulos');
if (canal) {
  canal.onmessage = (e: MessageEvent<string[]>) => {
    for (const clave of e.data) todos.get(clave)?.cargar().catch(() => {});
  };
}

/** Lo que sigue a todo cambio: que las otras pestañas se enteren y que el celular no borre los datos. */
function avisarAfuera(claves: string[]) {
  canal?.postMessage(claves);
  pedirPersistencia();
}

export function crearCajon<T>(clave: string, leer: (crudo: unknown) => T): Cajon<T> {
  let valor = leer(undefined);
  let cambio = '';
  const oyentes = new Set<() => void>();

  const poner = (nuevo: T, cuando: string) => {
    valor = nuevo;
    cambio = cuando;
    for (const avisar of oyentes) avisar();
  };

  const cajon: Cajon<T> = {
    clave,
    leer,
    valor: () => valor,
    cambio: () => cambio,
    recibir: (registro) => poner(leer(registro?.valor), registro?.cambio ?? ''),
    async cargar() {
      cajon.recibir(await leerCajon(clave));
    },
    async cambiar(hacer) {
      let nuevo = valor;
      const quedo = await cambiarCajones([clave], (guardado) => ({ [clave]: (nuevo = hacer(leer(guardado[clave]))) }));
      // Lo que se acaba de guardar ya está revisado: con años de datos, leerlo otra vez se nota en cada toque.
      poner(nuevo, quedo[clave]?.cambio ?? '');
      avisarAfuera([clave]);
      return nuevo;
    },
    suscribir(alCambiar) {
      oyentes.add(alCambiar);
      return () => oyentes.delete(alCambiar);
    },
  };
  todos.set(clave, cajon as Cajon<unknown>);
  return cajon;
}

/** Cambia varios cajones a la vez: o quedan todos guardados, o ninguno. */
export async function cambiarVarios(
  claves: readonly string[],
  decidir: (guardado: Record<string, unknown>) => Record<string, unknown>,
): Promise<void> {
  const quedo = await cambiarCajones(claves, decidir);
  for (const [clave, registro] of Object.entries(quedo)) todos.get(clave)?.recibir(registro);
  avisarAfuera(Object.keys(quedo));
}

export function useCajon<T>(cajon: Cajon<T>): T {
  return useSyncExternalStore(cajon.suscribir, cajon.valor);
}
