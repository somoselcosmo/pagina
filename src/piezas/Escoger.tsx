import { useId, type ReactNode } from 'react';

interface Props<T extends string> {
  /** Qué se está escogiendo (se lee en voz alta) */
  etiqueta: string;
  opciones: readonly { valor: T; titulo: string; detalle?: ReactNode }[];
  /** '' si todavía no se ha escogido */
  valor: T | '';
  alCambiar: (v: T) => void;
}

/** Una opción por renglón, con su explicación. */
export default function Escoger<T extends string>({ etiqueta, opciones, valor, alCambiar }: Props<T>) {
  const nombre = useId();
  return (
    <div className="escoger" role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o) => (
        <label key={o.valor}>
          <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} />
          <span>
            <strong>{o.titulo}</strong>
            {o.detalle}
          </span>
        </label>
      ))}
    </div>
  );
}
