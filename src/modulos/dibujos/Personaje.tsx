import { useState, type CSSProperties } from 'react';
import { modulo, type IdModulo } from '../catalogo';

interface Props {
  de: IdModulo;
  estado?: 'boceto' | 'bajando' | 'puesto';
}

/**
 * El dibujo de un módulo. Si no se ha agregado, está a lápiz; mientras baja, un trazo le va dando la vuelta, y
 * al agregarlo se pinta de abajo hacia arriba (personaje.css).
 */
export default function Personaje({ de, estado = 'boceto' }: Props) {
  const { Dibujo, forma } = modulo(de);
  /** Cuántas veces se ha pintado aquí mismo. */
  const [paso, setPaso] = useState({ estado, veces: 0 });
  if (paso.estado !== estado) setPaso({ estado, veces: paso.veces + (estado === 'puesto' ? 1 : 0) });
  return (
    <div className={`personaje ${estado}`} style={{ '--forma': forma } as CSSProperties} aria-hidden="true">
      <div className="a-lapiz">
        <Dibujo aLapiz parte={estado === 'bajando' ? 0.22 : 0} veces={0} />
      </div>
      <div className="pintado">
        <Dibujo aLapiz={false} parte={1} veces={paso.veces} />
      </div>
    </div>
  );
}
