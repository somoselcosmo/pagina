import { useId, type RefObject } from 'react';
import { leerDecimal, paraCampo, soloDecimal } from '../base/formato';
import Icono from './Icono';

interface Props {
  etiqueta: string;
  /** Como se escribe: con coma, o '' */
  valor: string;
  alCambiar: (v: string) => void;
  /** Lo que se está contando, debajo del número */
  unidad: string;
  /** Cuánto suben y bajan los botones */
  paso: number;
  limites: readonly [number, number];
  campo?: RefObject<HTMLInputElement | null>;
  error?: string;
}

/** Un número que se escribe o se mueve con − y +. */
export default function Contador({ etiqueta, valor, alCambiar, unidad, paso, limites: [min, max], campo, error }: Props) {
  const id = useId();
  const n = leerDecimal(valor);
  // Van al siguiente número redondo: de 1,3 suben a 1,5 y bajan a 1.
  const acomodar = (pasos: number) => paraCampo(Math.min(max, Math.max(min, pasos * paso)));
  const arriba = acomodar(Math.floor(n / paso + 1e-6) + 1);
  const abajo = acomodar(Math.ceil(n / paso - 1e-6) - 1);
  return (
    <div>
      <div className="contador">
        <button type="button" onClick={() => alCambiar(abajo)} disabled={n > 0 && n <= min} aria-label="Menos">
          <Icono nombre="menos" />
        </button>
        <label>
          <input
            ref={campo}
            type="text"
            inputMode="decimal"
            enterKeyHint="done"
            autoComplete="off"
            maxLength={7}
            aria-label={etiqueta}
            aria-invalid={!!error}
            aria-describedby={error ? id : undefined}
            value={valor}
            onChange={(e) => alCambiar(soloDecimal(e.target.value))}
            // Queda seleccionado: lo que se escriba reemplaza lo que había, sin tener que borrar.
            onFocus={(e) => e.currentTarget.select()}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <span aria-hidden="true">{unidad}</span>
        </label>
        <button type="button" onClick={() => alCambiar(arriba)} disabled={n >= max} aria-label="Más">
          <Icono nombre="mas" />
        </button>
      </div>
      {error && (
        <p className="error" id={id} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
