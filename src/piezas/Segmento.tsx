import { useId } from 'react';

interface Props<T extends string> {
  /** Qué se está escogiendo (se lee en voz alta) */
  etiqueta: string;
  opciones: readonly { valor: T; texto: string }[];
  valor: T;
  alCambiar: (v: T) => void;
}

/** De dos a cuatro opciones juntas; siempre hay una escogida. */
export default function Segmento<T extends string>({ etiqueta, opciones, valor, alCambiar }: Props<T>) {
  const nombre = useId();
  return (
    <div className="segmento" role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o) => (
        <label key={o.valor}>
          <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} />
          <span>{o.texto}</span>
        </label>
      ))}
    </div>
  );
}
