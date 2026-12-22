import type { ReactNode } from 'react';
import Hoja from './Hoja';

interface Props {
  titulo: string;
  children: ReactNode;
  /** Lo que pasa, dicho con el verbo: «Borrar todo» */
  accion: string;
  alAceptar: () => void;
  alCerrar: () => void;
  peligro?: boolean;
}

/** Pregunta antes de algo que cuesta devolver. */
export default function Confirmar({ titulo, children, accion, alAceptar, alCerrar, peligro }: Props) {
  return (
    <Hoja
      titulo={titulo}
      alCerrar={alCerrar}
      pie={
        <>
          <button type="button" className={`boton${peligro ? ' boton-peligro' : ''}`} onClick={alAceptar}>
            {accion}
          </button>
          <button type="button" className="boton boton-suave" onClick={alCerrar}>
            Cancelar
          </button>
        </>
      }
    >
      {children}
    </Hoja>
  );
}
