import type { ReactNode } from 'react';

interface Props<T extends string> {
  /** Qué se está escogiendo (se lee en voz alta) */
  etiqueta: string;
  opciones: readonly { id: T; texto: string }[];
  valor: T;
  alEscoger: (id: T) => void;
  /** Un botón más, al final */
  children?: ReactNode;
}

/** Respuestas cortas, para contestar de un toque. */
export default function Pastillas<T extends string>({ etiqueta, opciones, valor, alEscoger, children }: Props<T>) {
  return (
    <div className="v-pastillas" role="group" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button type="button" key={o.id} aria-pressed={o.id === valor} onClick={() => alEscoger(o.id)}>
          {o.texto}
        </button>
      ))}
      {children}
    </div>
  );
}
