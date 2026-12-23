import type { CSSProperties } from 'react';
import { redondo } from './porciones';

interface Props {
  nombre: string;
  clase: 'av-proteina' | 'av-carbo' | 'av-grasa';
  valor: number;
  /** null si todavía no hay una meta */
  meta: number | null;
}

/** La barra de un macronutriente: lo comido contra la meta. */
export default function BarraMacro({ nombre, clase, valor, meta }: Props) {
  const v = Math.round(valor);
  const excedido = meta !== null && v > meta;
  return (
    <div className={`av-macro ${excedido ? 'av-excedido' : ''}`}>
      <div className="av-macro-fila">
        <span className="av-macro-nombre">
          <span className={`av-punto ${clase}`} aria-hidden="true" />
          {nombre}
        </span>
        <span className="av-macro-valor">{meta === null ? `${redondo(v)} g` : `${redondo(v)} de ${redondo(meta)} g`}</span>
      </div>
      {meta !== null && (
        <div className="av-barra" role="meter" aria-label={nombre} aria-valuemin={0} aria-valuemax={meta} aria-valuenow={Math.min(v, meta)}>
          <div className={`av-barra-relleno ${clase}`} style={{ '--lleno': `${meta ? Math.min((valor / meta) * 100, 100) : 0}%` } as CSSProperties} />
        </div>
      )}
    </div>
  );
}
