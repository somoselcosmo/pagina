import type { ReactNode } from 'react';
import Icono, { type NombreIcono } from '../../piezas/Icono';

interface Props {
  /** Con qué nombre la encuentran los lectores de pantalla y las pruebas: «t-agua», «t-cena» */
  id: string;
  icono: NombreIcono;
  /** El cuadro del dibujo va en azul, como el agua */
  azul?: boolean;
  titulo: string;
  /** Cómo va, en una línea. Si `avisa`, un lector de pantalla lo lee cuando cambia. */
  detalle: ReactNode;
  avisa?: boolean;
  /** Los botones redondos de la derecha */
  botones?: ReactNode;
  children?: ReactNode;
}

/** Una tarjeta del diario: su dibujo, su nombre, cómo va, y lo que tenga adentro. */
export default function Tarjeta({ id, icono, azul, titulo, detalle, avisa, botones, children }: Props) {
  return (
    <section className="tarjeta" aria-labelledby={id}>
      <div className="tarjeta-cabeza">
        <span className={`tarjeta-dibujo${azul ? ' tarjeta-dibujo-azul' : ''}`}>
          <Icono nombre={icono} />
        </span>
        <div className="tarjeta-titulo">
          <h2 id={id}>{titulo}</h2>
          <p aria-live={avisa ? 'polite' : undefined}>{detalle}</p>
        </div>
        {botones}
      </div>
      {children}
    </section>
  );
}
