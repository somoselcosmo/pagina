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
  /** El teclado empieza en mayúscula */
  mayuscula?: boolean;
}

export function CampoTexto({ etiqueta, valor, alCambiar, maximo, ejemplo, error, campo, mayuscula = true }: PropsTexto) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        ref={campo}
        type="text"
        value={valor}
        maxLength={maximo}
        placeholder={ejemplo}
        autoComplete="off"
        autoCapitalize={mayuscula ? 'sentences' : 'none'}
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

interface PropsFecha {
  etiqueta: string;
  valor: string;
  alCambiar: (v: string) => void;
  ayuda?: ReactNode;
  error?: string;
  /** La última fecha que se puede escoger */
  hasta?: string;
  /** Sin el botón de quitarla */
  obligatoria?: boolean;
}

export function CampoFecha({ etiqueta, valor, alCambiar, ayuda, error, hasta, obligatoria }: PropsFecha) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-fecha">
        <input
          id={id}
          type="date"
          value={valor}
          max={hasta}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          onChange={(e) => alCambiar(e.target.value)}
        />
        {valor && !obligatoria && (
          <button type="button" className="boton-icono" onClick={() => alCambiar('')} aria-label="Quitar la fecha">
            <Icono nombre="cerrar" tamano={20} />
          </button>
        )}
      </div>
      {ayuda && <p className="ayuda">{ayuda}</p>}
      {error && (
        <p className="error" id={`${id}-e`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
