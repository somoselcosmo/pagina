import { useCajon } from '../base/cajon';
import { FORMA } from '../pantallas/inicio/celdas';
import Icono from '../piezas/Icono';
import { CELDAS } from './celdas';
import { cuantasLlenas, nombreDe } from './cuentas';
import { panal } from './guardado';

/** El renglón de Inicio por donde se entra a Mi panal. */
export default function EntradaPanal({ alAbrir }: { alAbrir: () => void }) {
  const p = useCajon(panal);
  const [n, nuevas] = [cuantasLlenas(p), p.nuevas.length];
  const dice =
    nuevas === 1 ? `Se llenó una celda: ${nombreDe(p.nuevas[0])}`
    : nuevas ? `Se llenaron ${nuevas} celdas`
    : !n ? 'Mira cómo se llena'
    : n === CELDAS.length ? 'Todas las celdas llenas'
    : `${n} de ${CELDAS.length} celdas llenas`;
  return (
    <button type="button" className={`tarjeta entrada-panal${nuevas ? ' con-nuevas' : ''}`} onClick={alAbrir}>
      <svg viewBox="-3 -3 215 200" aria-hidden="true" focusable="false">
        {[[53, 0], [0, 91], [106, 91]].map(([x, y], i) => (
          // De a una por cada tercio.
          <path key={i} d={FORMA} transform={`translate(${x} ${y}) scale(.94)`} className={n > (i * CELDAS.length) / 3 ? 'mp-con-miel' : undefined} />
        ))}
      </svg>
      <span>
        <b>Mi panal</b>
        <small>{dice}</small>
      </span>
      <Icono nombre="adelante" />
    </button>
  );
}
