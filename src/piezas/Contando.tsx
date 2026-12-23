import { useContando } from '../base/movimiento';

/** Un número que, cuando cambia, pasa del anterior al nuevo contando. */
export default function Contando({ valor, formato }: { valor: number; formato: (n: number) => string }) {
  return formato(useContando(valor));
}
