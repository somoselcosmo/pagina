import Cifra from '../../../piezas/Cifra';
import { usePlata } from '../../../piezas/plata';

interface Props {
  valor: number;
  /** Hasta dónde puede crecer la letra */
  tope: string;
  conSigno?: boolean;
  /** Desde cuál empieza a contar al aparecer. Sin esto, sale completa. */
  desde?: number;
}

/** Una cifra grande en pesos, o tapada si se escondieron. */
export default function Grande({ conSigno, ...props }: Props) {
  const p = usePlata();
  return <Cifra {...props} escribir={conSigno ? p.conSigno : p.plata} />;
}
