import { dinero } from '../../base/formato';
import IconoCategoria from './iconoCategoria';
import type { Movimiento } from './tipos';

/** Un movimiento en una lista. Al tocarlo se puede cambiar o eliminar. `cuando` va si la lista no está separada por días. */
export default function FilaMovimiento({ m, cuando, alTocar }: { m: Movimiento; cuando?: string; alTocar: () => void }) {
  const entro = m.tipo === 'ingreso';
  const detalle = [cuando, m.nota].filter(Boolean).join(', ');
  return (
    <li>
      <button type="button" className="fila fila-con-icono" onClick={alTocar}>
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
