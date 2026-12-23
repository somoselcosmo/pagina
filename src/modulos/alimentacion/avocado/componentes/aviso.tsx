import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface Aviso {
  texto: string;
  /** Si viene, el aviso muestra un botón "Deshacer" */
  deshacer?: () => void;
}

const Contexto = createContext<(a: Aviso) => void>(() => {});

/** Muestra avisos cortos abajo de la pantalla, con opción de deshacer. */
export function ProveedorAvisos({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<(Aviso & { id: number }) | null>(null);
  const contador = useRef(0);

  const avisar = useCallback((a: Aviso) => {
    contador.current += 1;
    setAviso({ ...a, id: contador.current });
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), aviso.deshacer ? 4500 : 2200);
    return () => window.clearTimeout(t);
  }, [aviso]);

  return (
    <Contexto.Provider value={avisar}>
      {children}
      <div className="avisos" aria-live="polite">
        {aviso && (
          <div className="aviso" key={aviso.id}>
            <span>{aviso.texto}</span>
            {aviso.deshacer && (
              <button
                onClick={() => {
                  aviso.deshacer?.();
                  setAviso(null);
                }}
              >
                Deshacer
              </button>
            )}
          </div>
        )}
      </div>
    </Contexto.Provider>
  );
}

export const useAviso = () => useContext(Contexto);

/** Vibración corta al agregar algo (solo en celulares que lo permiten). */
export function vibrar() {
  try {
    navigator.vibrate?.(12);
  } catch {
    /* sin vibración */
  }
}
