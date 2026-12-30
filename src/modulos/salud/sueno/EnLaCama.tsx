/* En la cama, tapado hasta el pecho, con el corazón latiendo: así se toma el pulso. */
import type { CSSProperties } from 'react';
import { curva } from '../figura';
import { Acostado } from './LaNoche';
import { cobija } from './noche';

const [ANCHO, ALTO, PISO] = [96, 80, 55];
const TAPA = cobija({ hasta: 1.12, cuantas: 6 });

export default function EnLaCama({ style }: { style?: CSSProperties }) {
  return (
    <svg className="sa-quieto" viewBox={`0 0 ${ANCHO} ${PISO + 1}`} style={style} aria-hidden="true">
      <Acostado alto={ALTO} x={5} piso={PISO} late>
        <path className="so-tapa" d={`${curva(TAPA.borde, ALTO, 5, PISO)}Z`} />
        <path className="so-cobija" d={[...TAPA.lineas, TAPA.doblez].map((l) => curva(l, ALTO, 5, PISO)).join('')} />
      </Acostado>
    </svg>
  );
}
