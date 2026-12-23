import { diaCercano, fechaDe, inicialDia, mayuscula, mesDe, mesEnFrase, nombreDia, semanaDe, sumarDias } from '../../base/fechas';
import Icono from '../../piezas/Icono';

interface Props {
  fecha: string;
  hoy: string;
  alCambiar: (fecha: string) => void;
  /** Los días que tienen algo anotado */
  anotados: Set<string>;
}

/** La semana de lunes a domingo, para escoger el día. */
export default function Semana({ fecha, hoy, alCambiar, anotados }: Props) {
  return (
    <section className="semana" aria-label="Escoger el día">
      <div className="semana-cabeza">
        <p>{mayuscula(mesEnFrase(mesDe(fecha), hoy))}</p>
        <span className="oculto" aria-live="polite">
          {diaCercano(fecha, hoy)}
        </span>
        {fecha !== hoy && (
          <button type="button" className="boton-texto" onClick={() => alCambiar(hoy)}>
            Ir a hoy
          </button>
        )}
        <button type="button" className="boton-icono" onClick={() => alCambiar(sumarDias(fecha, -7))} aria-label="Semana anterior">
          <Icono nombre="atras" />
        </button>
        <button type="button" className="boton-icono" onClick={() => alCambiar(sumarDias(fecha, 7))} aria-label="Semana siguiente">
          <Icono nombre="adelante" />
        </button>
      </div>
      <div className="semana-dias" role="group" aria-label="Los días de la semana">
        {semanaDe(fecha).map((d) => (
          <button
            type="button"
            key={d}
            className={d === hoy ? 'es-hoy' : undefined}
            aria-pressed={d === fecha}
            aria-label={`${nombreDia(d)}${anotados.has(d) ? ', con registros' : ''}`}
            onClick={() => alCambiar(d)}
          >
            <span>{inicialDia(d)}</span>
            <b>{fechaDe(d).getDate()}</b>
            <i className={anotados.has(d) ? 'anotado' : undefined} />
          </button>
        ))}
      </div>
    </section>
  );
}
