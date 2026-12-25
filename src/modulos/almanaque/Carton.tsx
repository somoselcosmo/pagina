import { CIELOS, PAISAJES } from './paisajes';

/** El dibujo del mes, como en los almanaques que regala la tienda del barrio. Lo que se dibuja va pegado al suelo: arriba queda el título. */
export default function Carton({ mes }: { mes: number }) {
  const { arriba, medio, abajo } = CIELOS[mes];
  const Paisaje = PAISAJES[mes];
  const cielo = `al-cielo-${mes}`;
  return (
    <svg className="al-paisaje" key={mes} viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={cielo} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="34" y2="150">
          <stop offset="0" stopColor={arriba} />
          {medio && <stop offset="0.5" stopColor={medio} />}
          <stop offset="1" stopColor={abajo} />
        </linearGradient>
      </defs>
      <rect y="-140" width="360" height="320" fill={`url(#${cielo})`} />
      <Paisaje />
    </svg>
  );
}
