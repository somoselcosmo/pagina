import { useId, type CSSProperties } from 'react';

interface Props<T extends string> {
  /** Qué se está escogiendo (se lee en voz alta) */
  etiqueta: string;
  opciones: readonly { valor: T; texto: string }[];
  valor: T;
  alCambiar: (v: T) => void;
}

/** Dos o tres opciones juntas; siempre hay una escogida. */
export default function Segmento<T extends string>({ etiqueta, opciones, valor, alCambiar }: Props<T>) {
  const nombre = useId();
  const cual = opciones.findIndex((o) => o.valor === valor);
  return (
    <div className="segmento" role="radiogroup" aria-label={etiqueta} style={{ '--de': opciones.length, '--cual': cual } as CSSProperties}>
      {opciones.map((o) => (
        <label key={o.valor}>
          <input type="radio" name={nombre} checked={o.valor === valor} onChange={() => alCambiar(o.valor)} />
          <span>{o.texto}</span>
        </label>
      ))}
    </div>
  );
}
