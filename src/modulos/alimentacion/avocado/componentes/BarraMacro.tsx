interface Props {
  nombre: string;
  clase: 'proteina' | 'carbo' | 'grasa';
  valor: number;
  meta: number;
}

/** Barra de un macronutriente: lo comido contra la meta. */
export default function BarraMacro({ nombre, clase, valor, meta }: Props) {
  const v = Math.round(valor);
  const excedido = v > meta;
  return (
    <div className={`macro ${excedido ? 'excedido' : ''}`}>
      <div className="macro-fila">
        <span className="macro-nombre">
          <span className={`punto ${clase}`} aria-hidden="true" />
          {nombre}
        </span>
        <span className="macro-valor">
          {v} de {meta} g
        </span>
      </div>
      <div className="barra" role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={meta} aria-valuenow={Math.min(v, meta)}>
        <div className={`barra-relleno ${clase}`} style={{ width: `${Math.min((valor / meta) * 100, 100)}%` }} />
      </div>
    </div>
  );
}
