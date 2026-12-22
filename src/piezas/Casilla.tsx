import { useId, type ReactNode, type RefObject } from 'react';

interface Props {
  marcada: boolean;
  alCambiar: (si: boolean) => void;
  children: ReactNode;
  error?: string;
  campo?: RefObject<HTMLInputElement | null>;
}

/** Algo que la persona acepta. Siempre empieza sin marcar: la marca ella. */
export default function Casilla({ marcada, alCambiar, children, error, campo }: Props) {
  const id = useId();
  return (
    <div>
      <label className="casilla">
        <input
          ref={campo}
          type="checkbox"
          checked={marcada}
          aria-invalid={!!error}
          aria-describedby={error ? id : undefined}
          onChange={(e) => alCambiar(e.target.checked)}
        />
        <span>{children}</span>
      </label>
      {error && (
        <p className="error" id={id} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
