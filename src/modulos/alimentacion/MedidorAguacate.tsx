import type { CSSProperties } from 'react';
import Contando from '../../piezas/Contando';
import { redondo } from './porciones';

/** La silueta del aguacate: la misma del logo de Avocado y del ícono de la barra. */
export const RUTA_AGUACATE =
  'M0 -178 C46 -178 72 -140 80 -96 C88 -56 120 -26 120 32 C120 108 66 162 0 162 C-66 162 -120 108 -120 32 C-120 -26 -88 -56 -80 -96 C-72 -140 -46 -178 0 -178 Z';

interface Props {
  consumido: number;
  /** null si todavía no hay una meta: entonces muestra lo comido */
  meta: number | null;
}

/**
 * Las calorías con forma de aguacate: el borde (la cáscara) se va llenando con lo que se come
 * y la semilla dice cuántas quedan.
 */
export default function MedidorAguacate({ consumido, meta }: Props) {
  const comidas = Math.round(consumido);
  const restan = meta === null ? 0 : meta - comidas;
  const excedido = restan < 0;
  const avance = !meta ? 0 : Math.min(comidas / meta, 1) * 100;
  const frase =
    meta === null
      ? `${redondo(comidas)} kilocalorías comidas`
      : excedido
        ? `Te pasaste ${redondo(-restan)} kilocalorías de tu meta de ${redondo(meta)}`
        : `Te quedan ${redondo(restan)} de ${redondo(meta)} kilocalorías`;

  return (
    <figure className={`av-medidor ${excedido ? 'av-excedido' : ''}`}>
      <svg viewBox="-132 -190 264 364" role="img" aria-label={frase}>
        <defs>
          <radialGradient id="medidor-pulpa" cx="50%" cy="62%" r="62%">
            <stop offset="0" style={{ stopColor: 'var(--pulpa-centro)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pulpa-borde)' }} />
          </radialGradient>
        </defs>
        <path d={RUTA_AGUACATE} className="av-medidor-pulpa" />
        <path d={RUTA_AGUACATE} className="av-medidor-pista" pathLength={100} />
        {avance > 0 && <path d={RUTA_AGUACATE} className="av-medidor-avance" pathLength={100} style={{ '--lleno': avance } as CSSProperties} />}
        <circle cx="0" cy="52" r="76" className="av-medidor-semilla" />
        <text x="0" y="54" className="av-medidor-numero" textAnchor="middle" dominantBaseline="central">
          <Contando valor={meta === null ? comidas : restan} formato={(n) => redondo(Math.abs(n))} />
        </text>
      </svg>
      <figcaption className="av-medidor-pie" aria-hidden="true">
        {meta === null ? 'kcal comidas' : excedido ? 'kcal de más' : 'kcal restantes'}
      </figcaption>
    </figure>
  );
}
