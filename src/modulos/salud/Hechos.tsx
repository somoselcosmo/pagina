/* Lo que se hizo: cada vez, un cuerpo que llegó hasta sus minutos. */
import type { CSSProperties } from 'react';
import { ACTIVIDADES } from './actividades';
import { useSalud } from './contexto';
import { Quieto } from './Dibujo';
import { comoSeLlama, cuantoFue } from './ques';
import { dia } from './textos';
import type { Mov, Que } from './tipos';

/** Lo ancho y lo alto de cada cuerpo, en estaturas. */
const MINI: [number, number] = [0.95, 1.3];
/** Alguien haciendo eso, quieto. */
export const Haciendo = ({ que, cuadro }: { que: Que; cuadro: [number, number] }) => {
  const { en, cosas, foto } = ACTIVIDADES[que];
  return <Quieto c={en(foto)} cosas={cosas?.(foto)} cuadro={cuadro} />;
};

export default function Hechos({ movs }: { movs: readonly Mov[] }) {
  const { hoy, abrir } = useSalud();
  const mas = Math.max(60, ...movs.map((m) => m.min));
  return (
    <ul className="sa-hechos">
      {movs.map((m) => (
        <li key={m.id}>
          <button type="button" onClick={() => abrir({ que: 'anotar', id: m.id })} style={{ '--p': m.min / mas } as CSSProperties}>
            <span className="sa-carril">
              <i />
              <Haciendo que={m.que} cuadro={MINI} />
            </span>
            <span className="sa-hizo">
              <b>{comoSeLlama(m)}</b>
              {dia(m.fecha, hoy)}, {cuantoFue(m) || '¿cuánto?'}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
