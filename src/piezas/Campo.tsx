import { useId, type ReactNode, type RefObject } from 'react';
import Icono from './Icono';

interface PropsTexto {
  etiqueta: string;
  valor: string;
  alCambiar: (v: string) => void;
  maximo: number;
  ejemplo?: string;
  error?: string;
  campo?: RefObject<HTMLInputElement | null>;
}

export function CampoTexto({ etiqueta, valor, alCambiar, maximo, ejemplo, error, campo }: PropsTexto) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        ref={campo}
        value={valor}
        maxLength={maximo}
        placeholder={ejemplo}
        autoComplete="off"
        autoCapitalize="sentences"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        onChange={(e) => alCambiar(e.target.value)}
      />
      {error && (
        <p className="error" id={`${id}-e`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function CampoFecha({ etiqueta, valor, alCambiar, ayuda }: { etiqueta: string; valor: string; alCambiar: (v: string) => void; ayuda?: ReactNode }) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-fecha">
        <input id={id} type="date" value={valor} onChange={(e) => alCambiar(e.target.value)} />
        {valor && (
          <button type="button" className="boton-icono" onClick={() => alCambiar('')} aria-label="Quitar la fecha">
            <Icono nombre="cerrar" tamano={20} />
          </button>
        )}
      </div>
      {ayuda && <p className="ayuda">{ayuda}</p>}
    </div>
  );
}
