/*
 * Guarda los datos en el celular, en IndexedDB.
 *
 * Cada parte de la app tiene su «cajón» (ajustes, finanzas y, después, alimentacion).
 * Los cambios se hacen dentro de una transacción: o queda guardado todo, o no cambia
 * nada. Si algo falla se avisa; nunca se escribe encima de datos que no se pudieron leer.
 */

const BASE = 'modulos'; // no se cambia aunque cambie el nombre de la app: ahí viven los datos
const CAJONES = 'cajones';

/** Lo que hay guardado en un cajón. */
export interface Registro {
  valor: unknown;
  /** Cuándo cambió por última vez (fecha y hora ISO) */
  cambio: string;
}

let abierta: Promise<IDBDatabase> | null = null;

function abrir(): Promise<IDBDatabase> {
  abierta ??= new Promise<IDBDatabase>((bien, mal) => {
    const pedido = indexedDB.open(BASE, 1);
    pedido.onupgradeneeded = () => {
      pedido.result.createObjectStore(CAJONES);
    };
    pedido.onsuccess = () => {
      const base = pedido.result;
      // Si otra pestaña necesita cambiar la base, o el celular corta la conexión, se vuelve a abrir.
      const soltar = () => {
        abierta = null;
      };
      base.onversionchange = () => {
        base.close();
        soltar();
      };
      base.onclose = soltar;
      bien(base);
    };
    pedido.onerror = () => mal(pedido.error);
  });
  // Un intento fallido no se queda guardado: el siguiente vuelve a probar.
  abierta.catch(() => {
    abierta = null;
  });
  return abierta;
}

/** Hace el trabajo y, si el celular había cortado la conexión, la abre otra vez y repite una sola vez. */
async function conBase<T>(trabajo: (base: IDBDatabase) => Promise<T>): Promise<T> {
  try {
    return await trabajo(await abrir());
  } catch (e) {
    const cortada = e instanceof DOMException && (e.name === 'InvalidStateError' || (e.name === 'UnknownError' && /connection/i.test(e.message)));
    if (!cortada) throw e;
    abierta = null;
    return trabajo(await abrir());
  }
}

export function leerCajon(clave: string): Promise<Registro | undefined> {
  return conBase(
    (base) =>
      new Promise((bien, mal) => {
        const pedido = base.transaction(CAJONES).objectStore(CAJONES).get(clave);
        pedido.onsuccess = () => bien(pedido.result as Registro | undefined);
        pedido.onerror = () => mal(pedido.error);
      }),
  );
}

/**
 * Lee los cajones pedidos, deja que `decidir` diga qué cambia y lo guarda todo junto.
 * `decidir` devuelve solo lo que cambia: un valor para guardar, o `undefined` para vaciar el cajón.
 */
export function cambiarCajones(
  claves: readonly string[],
  decidir: (guardado: Record<string, unknown>) => Record<string, unknown>,
): Promise<Record<string, Registro | undefined>> {
  return conBase(
    (base) =>
      new Promise((bien, mal) => {
        // 'strict': el celular confirma cuando ya quedó escrito, no cuando lo va a escribir.
        const tx = base.transaction(CAJONES, 'readwrite', { durability: 'strict' });
        const almacen = tx.objectStore(CAJONES);
        const guardado: Record<string, unknown> = {};
        const quedo: Record<string, Registro | undefined> = {};
        let motivo: unknown = null;

        const aplicar = () => {
          try {
            const cambios = decidir(guardado);
            const cambio = new Date().toISOString();
            for (const [clave, valor] of Object.entries(cambios)) {
              if (valor === undefined) {
                almacen.delete(clave);
                quedo[clave] = undefined;
              } else {
                quedo[clave] = { valor, cambio };
                almacen.put(quedo[clave], clave);
              }
            }
          } catch (e) {
            motivo = e;
            tx.abort();
          }
        };

        let faltan = claves.length;
        for (const clave of claves) {
          const pedido = almacen.get(clave);
          pedido.onsuccess = () => {
            guardado[clave] = (pedido.result as Registro | undefined)?.valor;
            if (--faltan === 0) aplicar();
          };
        }
        tx.oncomplete = () => bien(quedo);
        tx.onabort = () => mal(motivo ?? tx.error ?? new Error('No se guardó el cambio.'));
      }),
  );
}

let pidioPersistencia = false;

/** Le pide al celular que no borre los datos cuando le falte espacio. */
export function pedirPersistencia() {
  if (pidioPersistencia || typeof navigator === 'undefined') return;
  pidioPersistencia = true;
  navigator.storage?.persist?.().catch(() => {
    /* si dice que no, la app funciona igual */
  });
}
