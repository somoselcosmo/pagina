import { useState } from 'react';
import { COLORES_FLOR, Petalos } from '../dibujos/Flor';
import { IconoHabito } from './iconos';
import type { Habito } from './tipos';

interface Props {
  h: Pick<Habito, 'nombre' | 'forma' | 'color' | 'icono'>;
  hecho: boolean;
  lleva?: number;
  meta?: number;
}

/** El redondel de un hábito: lo que se toca para marcarlo. Al cumplirlo se vuelve su flor. */
export default function Redondel({ h, hecho, lleva = 0, meta = 1 }: Props) {
  /** Cuántas veces se ha cumplido aquí mismo: cada una suelta sus chispas. */
  const [paso, setPaso] = useState({ hecho, veces: 0 });
  if (paso.hecho !== hecho) setPaso({ hecho, veces: paso.veces + (hecho ? 1 : 0) });
  const parte = Math.min(1, lleva / meta) * 100;
  return (
    <svg className={`h-redondel${hecho ? ' hecho' : ''}${meta > 1 && parte > 0 ? ' va' : ''}`} viewBox="-42 -42 84 84" data-color={h.color} aria-hidden="true" focusable="false">
      <g className="h-aro">
        <circle className="h-aro-fondo" r="34" />
        {meta > 1 && parte > 0 && <circle className="h-aro-va" r="34" pathLength="100" strokeDasharray={`${parte} 100`} transform="rotate(-90)" />}
        <g className="h-aro-icono" transform="translate(-21.6 -21.6) scale(1.8)">
          <IconoHabito nombre={h.nombre} icono={h.icono} />
        </g>
      </g>
      <g className="h-abierta">
        <Petalos forma={h.forma} color={h.color} linea={3.8}>
          <circle r="17.5" fill={COLORES_FLOR[h.color][1]} />
          <path className="h-chulo" d="M-7.5 .8l5.2 5.4L8-6.2" />
        </Petalos>
      </g>
      {paso.veces > 0 && (
        <g className="h-chispas" key={paso.veces}>
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 36 + 14})`}>
              <path d="M0-46V-56" stroke={i % 2 ? '#ffb91f' : COLORES_FLOR[h.color][1]} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
