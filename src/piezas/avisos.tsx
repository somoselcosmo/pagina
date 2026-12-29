import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { NoBajo } from '../base/bajar';
import { DatosMasNuevos } from '../base/cajon';
import { sinMovimiento } from '../base/movimiento';

export interface Aviso {
  texto: string;
  /** Si viene, el aviso trae un botón «Deshacer» */
  deshacer?: () => Promise<unknown>;
  /** Un botón para seguir con lo que se acaba de hacer. No va con `deshacer` */
  seguir?: { texto: string; hacer: () => void };
  error?: boolean;
  /** Solo sale si no hay otro: no le quita a nadie su «Deshacer» */
  siCabe?: true;
}

const Contexto = createContext<(a: Aviso) => void>(() => {});
export const useAviso = () => useContext(Contexto);

/** Mensajes cortos, encima de la barra de abajo. */
export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<(Aviso & { id: number; saliendo?: boolean }) | null>(null);
  const contador = useRef(0);
  const avisar = useCallback((a: Aviso) => setAviso((hay) => (a.siCabe && hay ? hay : { ...a, id: ++contador.current })), []);
  /** Primero se desvanece; después se quita. */
  const quitar = () => setAviso((a) => (sinMovimiento() || !a ? null : { ...a, saliendo: true }));

  useEffect(() => {
    if (!aviso) return;
    const t = aviso.saliendo ? window.setTimeout(() => setAviso(null), 180) : window.setTimeout(quitar, aviso.error ? 8000 : aviso.deshacer || aviso.seguir ? 6000 : 2600);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const deshacer = async () => {
    const accion = aviso?.deshacer;
    setAviso(null);
    try {
      await accion?.();
      avisar({ texto: 'Listo, quedó como estaba' });
    } catch (e) {
      console.error(e);
      avisar({ texto: motivoDelFallo(e), error: true });
    }
  };

  return (
    <Contexto.Provider value={avisar}>
      {children}
      {createPortal(
        <div className="avisos" role="status">
          {aviso && (
            // Al tocarlo se quita. El que trae «Deshacer» no: un toque mal puesto haría perder esa salida.
            <div
              className={`aviso${aviso.error ? ' aviso-error' : ''}${aviso.saliendo ? ' aviso-saliendo' : ''}`}
              key={aviso.id}
              onClick={aviso.deshacer || aviso.seguir ? undefined : quitar}
            >
              <span>{aviso.texto}</span>
              {aviso.deshacer && (
                <button type="button" onClick={deshacer}>
                  Deshacer
                </button>
              )}
              {aviso.seguir && (
                <button
                  type="button"
                  onClick={() => {
                    aviso.seguir!.hacer();
                    setAviso(null);
                  }}
                >
                  {aviso.seguir.texto}
                </button>
              )}
            </div>
          )}
        </div>,
        document.getElementById('avisos')!,
      )}
    </Contexto.Provider>
  );
}

/** Un toque corto en la mano: se guardó. */
export function vibrar() {
  try {
    navigator.vibrate?.(12);
  } catch {
    /* sin vibración */
  }
}

function motivoDelFallo(e: unknown): string {
  if (e instanceof NoBajo) return e.message;
  if (e instanceof DatosMasNuevos) return 'No se guardó: actualiza la app y vuelve a intentarlo.';
  if (e instanceof DOMException && e.name === 'QuotaExceededError') return 'No se guardó: el celular no tiene espacio. Libera un poco y vuelve a intentarlo.';
  return 'No se guardó. Vuelve a intentarlo.';
}

/**
 * Guarda un cambio y avisa cómo salió. Devuelve true solo si quedó guardado: así, una hoja
 * se cierra únicamente cuando es verdad. Un segundo toque mientras guarda no hace nada, a
 * menos que sean cosas distintas y cada toque cuente (`seguidos`).
 */
export function useGuardar({ seguidos = false } = {}) {
  const avisar = useAviso();
  const ocupado = useRef(false);
  return useCallback(
    async (accion: () => Promise<unknown>, aviso?: Aviso): Promise<boolean> => {
      if (ocupado.current && !seguidos) return false;
      ocupado.current = true;
      try {
        await accion();
      } catch (e) {
        console.error(e);
        avisar({ texto: motivoDelFallo(e), error: true });
        return false;
      } finally {
        ocupado.current = false;
      }
      if (aviso) {
        avisar(aviso);
        vibrar();
      }
      return true;
    },
    [avisar, seguidos],
  );
}
