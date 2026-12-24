import type { CSSProperties } from 'react';
import { useContando } from '../../../base/movimiento';
import { usePlata } from './plata';

/** Lo que mide un número en la letra de Finanzas, en «emes». Las cifras, el $ y los signos miden todos lo mismo. */
export const emes = (texto: string) => [...texto].reduce((t, s) => t + (/[.,\s]/.test(s) ? 0.29 : 0.605), 0);

interface Props {
  valor: number;
  /** Hasta dónde puede crecer la letra */
  tope: string;
  conSigno?: boolean;
}

/** Una cifra que se encoge hasta caber en su espacio y, cuando cambia, pasa contando de una a otra. */
export default function Grande({ valor, tope, conSigno }: Props) {
  const p = usePlata();
  const escribir = conSigno ? p.conSigno : p.plata;
  const texto = escribir(useContando(valor));
  // Se mide el más largo de los dos, para que no se salga mientras cuenta.
  const ancho = Math.max(emes(texto), emes(escribir(valor)));
  return (
    <span className="grande" style={{ '--em': ancho.toFixed(2), '--tope': tope } as CSSProperties}>
      <span className="cifra">{texto}</span>
    </span>
  );
}
