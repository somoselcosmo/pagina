import { useId, type CSSProperties } from 'react';
import { RUTA_AGUACATE } from '../alimentacion/avocado/componentes/MedidorAguacate';

interface Props {
  /** Qué parte de la cáscara va pintada, de 0 a 1 */
  parte: number;
  /** Desde dónde se empieza a pintar al aparecer. Si no se dice, desde cero. */
  desde?: number;
  /** Se comió más de la meta */
  pasado?: boolean;
}

/** El medidor de Avocado visto desde afuera: la misma silueta y los mismos colores, sin el número. */
export default function Aguacate({ parte, desde = 0, pasado }: Props) {
  const id = useId();
  return (
    <div className={`aguacate${pasado ? ' pasado' : ''}`}>
      <svg viewBox="-132 -190 264 364" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={id} cx="50%" cy="62%" r="62%">
            <stop offset="0" stopColor="var(--a-centro)" />
            <stop offset="1" stopColor="var(--a-orilla)" />
          </radialGradient>
        </defs>
        <path d={RUTA_AGUACATE} style={{ fill: `url(#${id})` }} />
        <path className="a-pista" d={RUTA_AGUACATE} />
        {parte > 0 && (
          <path
            className="a-avance"
            d={RUTA_AGUACATE}
            pathLength="100"
            strokeDasharray={`${Math.min(1, parte) * 100} 100`}
            style={{ '--desde': Math.min(1, desde) * 100 } as CSSProperties}
          />
        )}
        <circle className="a-semilla" cx="0" cy="52" r="76" />
      </svg>
    </div>
  );
}
