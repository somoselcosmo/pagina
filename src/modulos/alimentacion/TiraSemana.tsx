import { fechaDe, inicialDia, nombreDia, nombreMes, semanaDe, sumarDias } from '../../base/fechas';
import { useGiro } from '../../base/movimiento';
import Icono from './Icono';

interface Props {
  fecha: string;
  hoy: string;
  alCambiar: (fecha: string) => void;
  /** Los días con algo anotado: llevan un punto */
  conRegistros: Set<string>;
}

/** La semana, de lunes a domingo, para escoger el día. */
export default function TiraSemana({ fecha, hoy, alCambiar, conRegistros }: Props) {
  const dias = semanaDe(fecha);
  const giro = useGiro(dias[0]);
  return (
    <div className="av-semana">
      <div className="av-semana-cabeza">
        <span className="av-semana-mes">{nombreMes(fecha)}</span>
        <div className="av-semana-acciones">
          {fecha !== hoy && (
            <button type="button" className="av-boton-texto" onClick={() => alCambiar(hoy)}>
              Ir a hoy
            </button>
          )}
          <button type="button" className="av-boton-icono" onClick={() => alCambiar(sumarDias(fecha, -7))} aria-label="Semana anterior">
            <Icono nombre="atras" />
          </button>
          <button type="button" className="av-boton-icono" onClick={() => alCambiar(sumarDias(fecha, 7))} aria-label="Semana siguiente">
            <Icono nombre="adelante" />
          </button>
        </div>
      </div>
      <div className="av-semana-dias" role="group" aria-label="Días de la semana" key={dias[0]} data-giro={giro}>
        {dias.map((d) => (
          <button
            type="button"
            key={d}
            className={`av-dia ${d === fecha ? 'av-elegido' : ''} ${d === hoy ? 'av-hoy' : ''}`}
            onClick={() => alCambiar(d)}
            aria-pressed={d === fecha}
            aria-label={`${nombreDia(d)}${conRegistros.has(d) ? ', con registros' : ''}`}
          >
            <span className="av-dia-inicial">{inicialDia(d)}</span>
            <span className="av-dia-numero">{fechaDe(d).getDate()}</span>
            <span className={`av-dia-punto ${conRegistros.has(d) ? 'av-visible' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
