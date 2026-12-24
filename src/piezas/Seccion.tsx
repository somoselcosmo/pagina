import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  /** Un botón al lado del título */
  accion?: { texto: string; alTocar: () => void };
  /** Sin tarjeta: lo de adentro trae la suya */
  suelta?: boolean;
  clase?: string;
  children: ReactNode;
}

/** Un título y, debajo, su tarjeta. */
export default function Seccion({ titulo, accion, suelta, clase = '', children }: Props) {
  return (
    <section className={`seccion ${clase}`}>
      <div className="seccion-cabeza">
        <h2>{titulo}</h2>
        {accion && (
          <button type="button" className="enlace" onClick={accion.alTocar}>
            {accion.texto}
          </button>
        )}
      </div>
      {suelta ? children : <div className="tarjeta">{children}</div>}
    </section>
  );
}
