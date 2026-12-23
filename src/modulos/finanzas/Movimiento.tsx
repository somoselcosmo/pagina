import { dinero } from '../../base/formato';
import IconoCategoria from './iconoCategoria';
import type { Movimiento } from './tipos';

interface Props {
  m: Movimiento;
  /** Va si la lista no está separada por días */
  cuando?: string;
  /** Se acaba de guardar: se pinta un momento, para encontrarlo */
  nueva?: boolean;
  alTocar: () => void;
}

/** Un movimiento en una lista. Al tocarlo se puede cambiar o eliminar. */
export default function FilaMovimiento({ m, cuando, nueva, alTocar }: Props) {
  const entro = m.tipo === 'ingreso';
  const detalle = [cuando, m.nota].filter(Boolean).join(', ');
  return (
    <li>
      <button type="button" className={`fila fila-con-icono${nueva ? ' fila-nueva' : ''}`} onClick={alTocar}>
        <span className="ficha-icono">
          <IconoCategoria nombre={m.categoria} />
        </span>
        <span className="fila-texto">
          <span className="fila-titulo">{m.categoria}</span>
          {detalle && <span className="fila-nota">{detalle}</span>}
        </span>
        <span className={`fila-monto${entro ? ' entro' : ''}`}>
          {entro ? '+' : '−'}
          {dinero(m.monto)}
        </span>
      </button>
    </li>
  );
}
