import { entero } from '../lib/formato';

/** La silueta del aguacate (misma del logo y del ícono de la barra). */
export const RUTA_AGUACATE =
  'M0 -178 C46 -178 72 -140 80 -96 C88 -56 120 -26 120 32 C120 108 66 162 0 162 ' +
  'C-66 162 -120 108 -120 32 C-120 -26 -88 -56 -80 -96 C-72 -140 -46 -178 0 -178 Z';

interface Props {
  consumido: number;
  meta: number;
}

/**
 * Medidor de calorías con forma de aguacate: el borde (la cáscara) se va llenando
 * con lo que comes y la semilla muestra cuántas calorías quedan.
 */
export default function MedidorAguacate({ consumido, meta }: Props) {
  const fraccion = meta > 0 ? Math.min(consumido / meta, 1) : 0;
  const restan = Math.round(meta - consumido);
  const excedido = restan < 0;
  const avance = excedido ? 100 : fraccion * 100;

  return (
    <figure className={`medidor ${excedido ? 'excedido' : ''}`}>
      <svg
        viewBox="-132 -190 264 364"
        role="img"
        aria-label={
          excedido
            ? `Te pasaste ${entero(-restan)} kilocalorías de tu meta de ${entero(meta)}`
            : `Te quedan ${entero(restan)} de ${entero(meta)} kilocalorías`
        }
      >
        <defs>
          <radialGradient id="medidor-pulpa" cx="50%" cy="62%" r="62%">
            <stop offset="0" style={{ stopColor: 'var(--pulpa-centro)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pulpa-borde)' }} />
          </radialGradient>
        </defs>
        <path d={RUTA_AGUACATE} className="medidor-pulpa" />
        <path d={RUTA_AGUACATE} className="medidor-pista" pathLength={100} />
        {avance > 0 && (
          <path d={RUTA_AGUACATE} className="medidor-avance" pathLength={100} style={{ strokeDasharray: `${avance} 100` }} />
        )}
        <circle cx="0" cy="52" r="76" className="medidor-semilla" />
        <text x="0" y="54" className="medidor-numero" textAnchor="middle" dominantBaseline="central">
          {entero(Math.abs(restan))}
        </text>
      </svg>
      <figcaption className="medidor-pie" aria-hidden="true">
        {excedido ? 'kcal de más' : 'kcal restantes'}
      </figcaption>
    </figure>
  );
}
