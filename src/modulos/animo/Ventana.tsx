import type { CSSProperties } from 'react';
import Cometa from '../dibujos/Cometa';
import { climaDe, escena } from './climas';
import Paisaje from './Paisaje';
import type { Punto } from './tipos';

interface Props {
  punto: Punto;
  noche: boolean;
  cola: readonly string[];
  cerrada: boolean;
  alHalar: () => void;
}

/** Un pedacito de cielo, con la cometa quieta. La cortina lo tapa: nadie más tiene que verlo. */
export default function Ventana({ punto, noche, cola, cerrada, alHalar }: Props) {
  return (
    <div className="a-ventana" data-cerrada={cerrada || undefined} data-noche={noche || undefined} style={escena(punto, noche) as CSSProperties}>
      <div className="a-vidrio" inert>
        <Paisaje />
        <Cometa clima={climaDe(punto)} cola={cola} />
        <i className="a-cortina" />
        <i className="a-cortina" />
      </div>
      <i className="a-palo" />
      <button type="button" className="a-cordon" onClick={alHalar} aria-label={cerrada ? 'Abrir la cortina' : 'Cerrar la cortina'} />
    </div>
  );
}
