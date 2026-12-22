import { useId, type ReactNode, type RefObject } from 'react';
import { soloDecimal } from '../base/formato';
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

interface PropsNumero {
  etiqueta: string;
  /** Como se escribe: con coma, o '' */
  valor: string;
  alCambiar: (v: string) => void;
  unidad: string;
  ejemplo?: string;
  error?: string;
  campo?: RefObject<HTMLInputElement | null>;
  /** Sin decimales */
  entero?: boolean;
  /** Es el último de la hoja: el teclado dice «Listo» y no «Siguiente» */
  ultimo?: boolean;
}

/** Un número con su unidad: 30 g, 72,5 kg. */
export function CampoNumero({ etiqueta, valor, alCambiar, unidad, ejemplo, error, campo, entero, ultimo }: PropsNumero) {
  const id = useId();
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      <div className="campo-unidad">
        <input
          id={id}
          ref={campo}
          type="text"
          inputMode={entero ? 'numeric' : 'decimal'}
          enterKeyHint={ultimo ? 'done' : 'next'}
          value={valor}
          maxLength={7}
          placeholder={ejemplo}
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-u ${id}-e` : `${id}-u`}
          onChange={(e) => alCambiar(entero ? e.target.value.replace(/\D/g, '') : soloDecimal(e.target.value))}
        />
        <span id={`${id}-u`}>{unidad}</span>
      </div>
      {error && (
        <p className="error" id={`${id}-e`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Varios campos seguidos: «Siguiente» en el teclado pasa al otro y, en el último, termina. */
export function Campos({ alTerminar, children }: { alTerminar: () => void; children: ReactNode }) {
  return (
    <div
      className="campos"
      onKeyDown={(e) => {
        if (e.key !== 'Enter' || !(e.target instanceof HTMLInputElement)) return;
        e.preventDefault();
        const campos = [...e.currentTarget.querySelectorAll('input')].filter((x) => x.type === 'text');
        const sigue = campos[campos.indexOf(e.target) + 1];
        if (sigue) return sigue.focus();
        e.target.blur();
        alTerminar();
      }}
    >
      {children}
    </div>
  );
}
