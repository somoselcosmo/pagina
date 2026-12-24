import type { CSSProperties } from 'react';
import { emes } from '../base/cifra';
import { useContando } from '../base/movimiento';

interface Props {
  valor: number;
  /** Cómo se escribe: en pesos, con signo… */
  escribir: (n: number) => string;
  /** Hasta dónde puede crecer la letra */
  tope: string;
  /** Va después del número, más pequeña: «kcal» */
  unidad?: string;
  /** Desde cuál empieza a contar al aparecer. Sin esto, sale completa. */
  desde?: number;
}

/** Una cifra que se encoge hasta caber en su espacio y, cuando cambia, pasa contando de una a otra. */
export default function Cifra({ valor, escribir, tope, unidad, desde }: Props) {
  const texto = escribir(useContando(valor, desde));
  // Se mide el más largo de los dos, para que no se salga mientras cuenta.
  const ancho = Math.max(emes(texto), emes(escribir(valor))) + (unidad ? emes(` ${unidad}`) / 2 : 0);
  return (
    <span className="grande" style={{ '--em': ancho.toFixed(2), '--tope': tope } as CSSProperties}>
      <span className="cifra">
        {texto}
        {unidad && <small> {unidad}</small>}
      </span>
    </span>
  );
}
