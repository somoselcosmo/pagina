import { mesDe, nombreMes, sumarMeses } from '../../../base/fechas';
import { useGiro } from '../../../base/movimiento';
import Icono from '../../../piezas/Icono';
import { useFinanzas } from '../contexto';
import { abrirCalendario } from './EscogerFecha';

/** El mes que se está viendo. Con las flechas se pasa de uno en uno; tocando el nombre se escoge cualquiera. */
export default function SelectorMes() {
  const { mes, hoy, alCambiarMes } = useFinanzas();
  const actual = mesDe(hoy);
  const giro = useGiro(mes);
  return (
    <div className="selector-mes">
      <button type="button" className="boton-icono" onClick={() => alCambiarMes(sumarMeses(mes, -1))} aria-label="Mes anterior">
        <Icono nombre="atras" />
      </button>
      <div className="mes-nombre">
        <label>
          <strong aria-live="polite">
            <span key={mes} data-giro={giro}>
              {nombreMes(mes)}
            </span>
          </strong>
          <input type="month" aria-label="Escoger el mes" value={mes} onChange={(e) => e.target.value && alCambiarMes(e.target.value)} onClick={abrirCalendario} />
        </label>
        {mes !== actual && (
          <button type="button" className="enlace" onClick={() => alCambiarMes(actual)}>
            Volver a este mes
          </button>
        )}
      </div>
      <button type="button" className="boton-icono" onClick={() => alCambiarMes(sumarMeses(mes, 1))} aria-label="Mes siguiente">
        <Icono nombre="adelante" />
      </button>
    </div>
  );
}
