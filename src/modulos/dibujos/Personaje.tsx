import { useState } from 'react';
import type { IdModulo } from '../catalogo';
import Aguacate from './Aguacate';
import Marranito from './Marranito';

interface Props {
  de: IdModulo;
  estado?: 'boceto' | 'bajando' | 'puesto';
}

/**
 * El dibujo de un módulo. Si no se ha agregado, está a lápiz; mientras baja, un trazo le va dando la vuelta, y
 * al agregarlo se pinta de abajo hacia arriba (personaje.css).
 */
export default function Personaje({ de, estado = 'boceto' }: Props) {
  /** Cuántas veces se ha pintado aquí mismo: cada vez, al marranito le cae una moneda. */
  const [paso, setPaso] = useState({ estado, veces: 0 });
  if (paso.estado !== estado) setPaso({ estado, veces: paso.veces + (estado === 'puesto' ? 1 : 0) });
  const moneda = paso.veces ? ({ id: `${paso.veces}`, va: 'entra' } as const) : undefined;
  const trazo = estado === 'bajando' ? 0.22 : 0;
  return (
    <div className={`personaje de-${de} ${estado}`} aria-hidden="true">
      <div className="a-lapiz">{de === 'finanzas' ? <Marranito cara="dormido" parte={trazo} /> : <Aguacate parte={trazo} />}</div>
      <div className="pintado">{de === 'finanzas' ? <Marranito cara="bien" parte={1} desde={1} moneda={moneda} /> : <Aguacate parte={1} desde={1} />}</div>
    </div>
  );
}
