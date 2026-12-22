interface Props {
  filas: readonly (readonly [string, string])[];
  /** Si en vez de números son frases: quedan en su propia columna. */
  frases?: boolean;
}

/** Una lista de datos con su valor al frente. */
export default function Comparar({ filas, frases = false }: Props) {
  return (
    <dl className={`comparar${frases ? ' comparar-frases' : ''}`}>
      {filas.map(([que, cuanto]) => (
        <div key={que}>
          <dt>{que}</dt>
          <dd>{cuanto}</dd>
        </div>
      ))}
    </dl>
  );
}
