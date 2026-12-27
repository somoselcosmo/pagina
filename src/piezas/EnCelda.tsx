import type { CSSProperties, ReactNode } from 'react';
import { emes } from '../base/cifra';
import { modulo, type IdModulo } from '../modulos/catalogo';

interface Props {
  de: IdModulo;
  /** El personaje del módulo, que muestra cómo va lo de hoy */
  dibujo: ReactNode;
  /** Un solo dato, corto: el que más se mira. Lo demás está adentro */
  dato: string;
}

/** Lo de adentro de una celda del panal: el dibujo, el nombre y el dato. La celda la pone Inicio (src/pantallas/inicio/Panal.tsx). */
export default function EnCelda({ de, dibujo, dato }: Props) {
  const { forma, nombre } = modulo(de);
  return (
    <>
      <span className="celda-dibujo" style={{ '--forma': forma } as CSSProperties}>
        {dibujo}
      </span>
      <b>{nombre}</b>
      {/* Una cifra larga se encoge hasta caber. */}
      <small id={`dato-${de}`} style={{ '--em': emes(dato).toFixed(2) } as CSSProperties}>
        {dato}
      </small>
    </>
  );
}
