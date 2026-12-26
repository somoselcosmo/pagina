import { useId, type ReactNode, type RefObject } from 'react';
import Icono from './Icono';

/** Lo que se dice debajo de un campo: el error o, si no hay, la ayuda. */
export const Debajo = ({ id, error, ayuda }: { id?: string; error?: string; ayuda?: ReactNode }) =>
  (error || ayuda) && (
    <p id={id} className={error ? 'error' : 'ayuda'} role={error ? 'alert' : undefined}>
      {error || ayuda}
    </p>
  );

interface PropsTexto {
  etiqueta: string;
  valor: string;
  alCambiar: (v: string) => void;
  maximo: number;
  ejemplo?: string;
  error?: string;
  campo?: RefObject<HTMLInputElement | null>;
  /** Sale el teclado de marcar */
  esTelefono?: boolean;
  /** Sale el teclado de números, y solo se escriben cifras */
  esNumero?: boolean;
}

export function CampoTexto({ etiqueta, valor, alCambiar, maximo, ejemplo, error, campo, esTelefono, esNumero }: PropsTexto) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input
        id={id}
        ref={campo}
        type={esTelefono ? 'tel' : 'text'}
        inputMode={esNumero ? 'numeric' : undefined}
        value={valor}
        maxLength={maximo}
        placeholder={ejemplo}
        autoComplete="off"
        autoCapitalize="sentences"
        enterKeyHint="done"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        onChange={(e) => alCambiar(esNumero ? e.target.value.replace(/\D/g, '') : e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      <Debajo id={`${id}-e`} error={error} />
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
  /** El último día que se puede escoger */
  hasta?: string;
}

export function CampoFecha({ etiqueta, valor, alCambiar, ayuda, error, obligatoria, hasta }: PropsFecha) {
  // El celular no deja escoger un día de más. Con un teclado de verdad sí se puede escribir: queda el último.
  const alEscoger = (f: string) => (f || !obligatoria) && alCambiar(hasta && f > hasta ? hasta : f);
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
          aria-describedby={error || ayuda ? `${id}-e` : undefined}
          onChange={(e) => alEscoger(e.target.value)}
        />
        {valor && !obligatoria && (
          <button type="button" className="boton-icono" onClick={() => alCambiar('')} aria-label="Quitar la fecha">
            <Icono nombre="cerrar" tamano={20} />
          </button>
        )}
      </div>
      <Debajo id={`${id}-e`} error={error} ayuda={ayuda} />
    </div>
  );
}

export interface PropsLista<T extends string> {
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
        <Icono nombre="abrir" tamano={20} />
      </div>
      <Debajo id={`${id}-e`} error={error} />
    </div>
  );
}

/** La lista sola, para ponerla en otra parte. */
export const Lista = <T extends string>({ opciones, valor, alCambiar, error, ...props }: Omit<PropsLista<T>, 'etiqueta'> & { id?: string; 'aria-label'?: string }) => (
  <select value={valor} onChange={(e) => alCambiar(e.target.value as T)} aria-invalid={!!error} aria-describedby={error ? `${props.id}-e` : undefined} {...props}>
    {opciones.map((o) => (
      <option key={o.valor} value={o.valor}>
        {o.texto}
      </option>
    ))}
  </select>
);
