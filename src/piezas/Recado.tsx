import type { ReactNode } from 'react';
import Icono, { type NombreIcono } from './Icono';

interface Props {
  icono: NombreIcono;
  titulo: string;
  /** Cómo se llama al leerlo en voz alta, si no es el título */
  etiqueta?: string;
  children: ReactNode;
  botones: ReactNode;
}

/** Algo que la app le dice a la persona, con lo que puede hacer. */
export default function Recado({ icono, titulo, etiqueta = titulo, children, botones }: Props) {
  return (
    <section className="tarjeta recado" aria-label={etiqueta}>
      <span className="ficha">
        <Icono nombre={icono} tamano={22} />
      </span>
      <div>
        <h2>{titulo}</h2>
        {children}
        <div className="fila-botones">{botones}</div>
      </div>
    </section>
  );
}
