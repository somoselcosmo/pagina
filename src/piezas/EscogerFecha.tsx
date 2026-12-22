import { diaCercano, fechaCorta, sumarDias } from '../base/fechas';
import Icono from './Icono';

interface Props {
  fecha: string;
  hoy: string;
  alCambiar: (fecha: string) => void;
  /** La última fecha que se puede escoger, si hay un tope */
  hasta?: string;
}

/** Hoy, ayer u otro día. */
export default function EscogerFecha({ fecha, hoy, alCambiar, hasta }: Props) {
  const ayer = sumarDias(hoy, -1);
  const otroDia = fecha !== hoy && fecha !== ayer;
  return (
    <div className="opciones" role="group" aria-label="Fecha">
      <button type="button" className="opcion" aria-pressed={fecha === hoy} onClick={() => alCambiar(hoy)}>
        Hoy
      </button>
      <button type="button" className="opcion" aria-pressed={fecha === ayer} onClick={() => alCambiar(ayer)}>
        Ayer
      </button>
      <label className={`opcion opcion-fecha${otroDia ? ' escogida' : ''}`}>
        <Icono nombre="calendario" tamano={18} />
        <span aria-hidden="true">{otroDia ? fechaCorta(fecha, hoy) : 'Otro día'}</span>
        <input
          type="date"
          aria-label={`Fecha: ${diaCercano(fecha, hoy)}`}
          value={fecha}
          max={hasta}
          onChange={(e) => {
            const f = e.target.value;
            if (f && !(hasta && f > hasta)) alCambiar(f);
          }}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker();
            } catch {
              /* este navegador abre el calendario a su manera */
            }
          }}
        />
      </label>
    </div>
  );
}
