import { mesDe, nombreMes, sumarMeses } from '../base/fechas';
import { useGiro } from '../base/movimiento';
import Icono from './Icono';

interface Props {
  mes: string;
  hoy: string;
  alCambiar: (mes: string) => void;
}

export default function SelectorMes({ mes, hoy, alCambiar }: Props) {
  const actual = mesDe(hoy);
  const giro = useGiro(mes);
  return (
    <div className="selector-mes">
      <button type="button" className="boton-icono" onClick={() => alCambiar(sumarMeses(mes, -1))} aria-label="Mes anterior">
        <Icono nombre="atras" />
      </button>
      <div className="mes-nombre">
        <strong aria-live="polite">
          <span key={mes} data-giro={giro}>
            {nombreMes(mes)}
          </span>
        </strong>
        {mes !== actual && (
          <button type="button" className="enlace" onClick={() => alCambiar(actual)}>
            Volver a este mes
          </button>
        )}
      </div>
      <button type="button" className="boton-icono" onClick={() => alCambiar(sumarMeses(mes, 1))} aria-label="Mes siguiente">
        <Icono nombre="adelante" />
      </button>
    </div>
  );
}
