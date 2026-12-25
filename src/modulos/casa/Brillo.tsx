import type { CSSProperties } from 'react';

/** Un destello de cuatro puntas, centrado en (0, 0): lo que queda limpio brilla. `n` es su turno. */
const Brillo = ({ n }: { n: number }) => (
  <path className="v-brillo" style={{ '--n': n } as CSSProperties} d="M0-11C1.5-3 3-1.5 11 0C3 1.5 1.5 3 0 11C-1.5 3-3 1.5-11 0C-3-1.5-1.5-3 0-11Z" />
);
export default Brillo;
