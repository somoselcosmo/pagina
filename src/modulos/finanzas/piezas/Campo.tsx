import { useId, type ReactNode, type RefObject } from 'react';
import Icono from '../../../piezas/Icono';
import Dibujo, { type NombreDibujo } from './Dibujo';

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
        type="text"
        value={valor}
        maxLength={maximo}
        placeholder={ejemplo}
        autoComplete="off"
        autoCapitalize="sentences"
        enterKeyHint="done"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        onChange={(e) => alCambiar(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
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
  /** Sin el botón de quitarla */
  obligatoria?: boolean;
}

export function CampoFecha({ etiqueta, valor, alCambiar, ayuda, error, obligatoria }: PropsFecha) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-fecha">
        <input
          id={id}
          type="date"
          value={valor}
          aria-invalid={!!error}
          aria-describedby={error || ayuda ? `${id}-a` : undefined}
          onChange={(e) => (e.target.value || !obligatoria) && alCambiar(e.target.value)}
        />
        {valor && !obligatoria && (
          <button type="button" className="boton-icono" onClick={() => alCambiar('')} aria-label="Quitar la fecha">
            <Icono nombre="cerrar" tamano={20} />
          </button>
        )}
      </div>
      {(error || ayuda) && (
        <p id={`${id}-a`} className={error ? 'error' : 'ayuda'} role={error ? 'alert' : undefined}>
          {error || ayuda}
        </p>
      )}
    </div>
  );
}

interface PropsLista<T extends string> {
  etiqueta: string;
  opciones: readonly { valor: T; texto: string }[];
  valor: T;
  alCambiar: (v: T) => void;
  error?: string;
}

/** Se escoge en la lista del celular, que se abre grande y se corre con el pulgar. */
export function CampoLista<T extends string>({ etiqueta, opciones, valor, alCambiar, error }: PropsLista<T>) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-lista">
        <Lista id={id} opciones={opciones} valor={valor} alCambiar={alCambiar} error={error} />
        <Dibujo nombre="abrir" tamano={20} />
      </div>
      {error && (
        <p className="error" id={`${id}-e`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const Lista = <T extends string>({ opciones, valor, alCambiar, error, ...props }: Omit<PropsLista<T>, 'etiqueta'> & { id?: string; 'aria-label'?: string }) => (
  <select value={valor} onChange={(e) => alCambiar(e.target.value as T)} aria-invalid={!!error} aria-describedby={error ? `${props.id}-e` : undefined} {...props}>
    {opciones.map((o) => (
      <option key={o.valor} value={o.valor}>
        {o.texto}
      </option>
    ))}
  </select>
);

/** Lo mismo, en una pastilla. El valor '' es no haber escogido, y ahí dice `sinEscoger`. */
export function OpcionLista<T extends string>({ etiqueta, icono, sinEscoger, opciones, valor, alCambiar }: PropsLista<T> & { icono: NombreDibujo; sinEscoger: string }) {
  return (
    <label className={`opcion opcion-lista${valor ? ' escogida' : ''}`}>
      <Dibujo nombre={icono} tamano={18} />
      <span aria-hidden="true">{valor ? opciones.find((o) => o.valor === valor)?.texto : sinEscoger}</span>
      <Dibujo nombre="abrir" tamano={16} />
      <Lista aria-label={etiqueta} opciones={opciones} valor={valor} alCambiar={alCambiar} />
    </label>
  );
}
