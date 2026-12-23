import { diasSemana, hoyISO, INICIALES_DIA, mesYAnio, sumarDias, deISO } from '../lib/fechas';
import Icono from './Icono';

interface Props {
  fecha: string;
  alCambiar: (iso: string) => void;
  /** Días que tienen algo registrado (para mostrar un punto) */
  conRegistros: Set<string>;
}

/** Semana de lunes a domingo para elegir el día. */
export default function TiraSemana({ fecha, alCambiar, conRegistros }: Props) {
  const hoy = hoyISO();
  const dias = diasSemana(fecha);
  const esHoy = fecha === hoy;

  return (
    <div className="semana">
      <div className="semana-cabeza">
        <span className="semana-mes">{mesYAnio(fecha)}</span>
        <div className="semana-acciones">
          {!esHoy && (
            <button className="boton-texto" onClick={() => alCambiar(hoy)}>Ir a hoy</button>
          )}
          <button className="boton-icono" onClick={() => alCambiar(sumarDias(fecha, -7))} aria-label="Semana anterior">
            <Icono nombre="atras" />
          </button>
          <button className="boton-icono" onClick={() => alCambiar(sumarDias(fecha, 7))} aria-label="Semana siguiente">
            <Icono nombre="adelante" />
          </button>
        </div>
      </div>
      <div className="semana-dias" role="group" aria-label="Días de la semana">
        {dias.map((d, i) => (
          <button
            key={d}
            className={`dia ${d === fecha ? 'elegido' : ''} ${d === hoy ? 'hoy' : ''}`}
            onClick={() => alCambiar(d)}
            aria-pressed={d === fecha}
            aria-label={`${deISO(d).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}${conRegistros.has(d) ? ', con registros' : ''}`}
          >
            <span className="dia-inicial">{INICIALES_DIA[i]}</span>
            <span className="dia-numero">{deISO(d).getDate()}</span>
            <span className={`dia-punto ${conRegistros.has(d) ? 'visible' : ''}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
