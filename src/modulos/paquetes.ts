import { useMemo, useSyncExternalStore } from 'react';
import { ajustes, ponerModulo } from '../base/ajustes';
import { completar, conTurno, NoAbrio, NoBajo, NoEsElMismo, sePuedeGuardar, type Archivo } from '../base/bajar';
import { actualizarYSeguir, completarLaNueva, hayOtraVersion } from '../base/version';
import { modulo, type IdModulo } from './catalogo';
import type { Paquete } from './ficha';

/** La lista va dentro de la página: así siempre es la de esta versión. Con `npm run dev` no hay. */
const LISTA = JSON.parse(document.getElementById('paquetes')?.textContent ?? 'null') as Record<IdModulo, Archivo[]> | null;
const DIRECCION = new URL('./', document.baseURI).href;
/** Baja lo que le falte a un módulo y lo guarda. Si el navegador no deja guardar, nada: ahí se usa con internet. */
async function guardarlo(id: IdModulo, aFondo = false) {
  if (LISTA && (await sePuedeGuardar(LISTA[id], DIRECCION))) await completar(LISTA[id], DIRECCION, aFondo);
}

export type Estado = 'sin-bajar' | 'bajando' | 'listo' | 'falta';
const listos = new Map<IdModulo, Paquete>();
const estados = new Map<IdModulo, Estado>();
const enCurso = new Map<IdModulo, Promise<void>>();
const oyentes = new Set<() => void>();
const avisar = () => {
  for (const f of oyentes) f();
};
const poner = (id: IdModulo, e: Estado) => {
  estados.set(id, e);
  avisar();
};

/**
 * Deja el módulo listo para usar: completo en el celular y abierto. Si algo falla, no queda a medias.
 * Aunque ya esté abierto revisa lo guardado: es lo que se necesita la próxima vez, sin internet.
 */
export function cargar(id: IdModulo): Promise<void> {
  const ya = enCurso.get(id);
  if (ya) return ya;
  const tarea = (async () => {
    let sinGuardar: unknown;
    try {
      await guardarlo(id).catch((e) => {
        if (e instanceof NoBajo) throw e;
        sinGuardar = e; // no cupo, por ejemplo: se puede usar, pero hay que decirlo
      });
      // El código no se pide hasta que esté completo en el celular.
      if (!listos.has(id)) listos.set(id, await modulo(id).codigo().catch((e) => arreglar(id, e)));
      poner(id, 'listo');
    } catch (e) {
      if (!listos.has(id)) poner(id, 'falta');
      throw e;
    } finally {
      enCurso.delete(id);
    }
    if (sinGuardar) throw sinGuardar;
  })();
  enCurso.set(id, tarea);
  if (!listos.has(id)) poner(id, 'bajando');
  return tarea;
}

/** Está guardado, pero no abre: se revisa a fondo, para que la próxima vez sí. */
async function arreglar(id: IdModulo, motivo: unknown): Promise<never> {
  console.warn(motivo);
  await guardarlo(id, true);
  throw new NoAbrio('Quedó bajado, pero no abrió. Cierra la app y ábrela otra vez.');
}

let agregando: IdModulo | null = null;

/**
 * Lo baja y, solo si quedó completo, lo agrega. Si hay una versión nueva de la app, primero la pone: al
 * abrir se sigue con `primeraVez` en falso. `sigueAqui` dice si la persona no se ha ido a otra cosa.
 */
export async function agregarModulo(id: IdModulo, primeraVez: boolean, sigueAqui: () => boolean) {
  const alDia = async (recargar = false) => {
    if (primeraVez) await actualizarYSeguir(id, { sigueAqui, recargar });
  };
  agregando = id;
  avisar();
  try {
    for (let quedo = false, otraVez = primeraVez; !quedo; otraVez = false) {
      if (await hayOtraVersion()) await alDia();
      quedo = await conTurno(DIRECCION, async () => {
        await cargar(id);
        // Si mientras bajaba llegó otra versión, se agrega en esa: aquí quedaría puesto, y a la nueva le faltaría.
        if (otraVez && (await hayOtraVersion())) return false;
        await ajustes.cambiar((x) => ponerModulo(x, id));
        return true;
      });
    }
  } catch (e) {
    // Lo que falta ya no está en el servidor, o no abrió: puede que haya otra versión.
    if (e instanceof NoEsElMismo || e instanceof NoAbrio) await alDia(e instanceof NoAbrio);
    throw e;
  } finally {
    agregando = null;
    avisar();
  }
}

/**
 * Baja lo que falte cada vez que cambia lo agregado: aquí, en otra pestaña o al traer una copia.
 * También cuando vuelve el internet.
 */
export function vigilarModulos() {
  const revisar = () => Promise.allSettled(ajustes.valor().modulos.map(cargar)).then(completarLaNueva);
  ajustes.suscribir(revisar);
  window.addEventListener('online', revisar);
}

const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => oyentes.delete(f);
};
export const useEstado = (id: IdModulo | null): Estado => useSyncExternalStore(suscribir, () => (id && estados.get(id)) ?? 'sin-bajar');
/** El módulo que se está agregando, si hay alguno. */
export const useAgregando = () => useSyncExternalStore(suscribir, () => agregando);
/** El módulo, solo si ya está listo. */
export function usePaquete(id: IdModulo | null): Paquete | null {
  return useEstado(id) === 'listo' ? listos.get(id!)! : null;
}
/** De varios módulos, los que ya están listos. */
export function usePaquetes(ids: readonly IdModulo[]): ReadonlyMap<IdModulo, Paquete> {
  const cuales = useSyncExternalStore(suscribir, () => ids.filter((id) => estados.get(id) === 'listo').join());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => new Map(ids.flatMap((id) => (estados.get(id) === 'listo' ? [[id, listos.get(id)!] as const] : []))), [cuales, ids]);
}
