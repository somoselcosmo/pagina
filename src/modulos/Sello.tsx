import type { CSSProperties } from 'react';
import Icono from '../piezas/Icono';
import { modulo, type IdModulo } from './catalogo';

/** Cada cosa lleva su sello torcido distinto, pero siempre igual. */
const torcido = (id: string) => ([...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7) % 17) - 8;

interface Props {
  /** Quién lo puso: un módulo, con tinta, o la persona, a lápiz */
  de: IdModulo | 'yo';
  id?: string;
}

/** El sello de tinta de un módulo, un poco torcido y con la tinta gastada. Su color está en sellos.css. */
export default function Sello({ de, id = '' }: Props) {
  return (
    <i className="sello" data-de={de} style={{ '--giro': `${id && torcido(id)}deg` } as CSSProperties} aria-hidden="true">
      <Icono nombre={de === 'yo' ? 'lapiz' : modulo(de).sello} tamano={de === 'yo' ? 18 : 20} grosor={2.3} />
    </i>
  );
}
