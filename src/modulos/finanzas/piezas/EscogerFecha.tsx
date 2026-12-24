import type { MouseEvent } from 'react';
import { diaCercano, fechaCorta, sumarDias } from '../../../base/fechas';
import Icono from '../../../piezas/Icono';

/** Al tocar en cualquier parte del campo se abre el calendario del celular. */
export function abrirCalendario(e: MouseEvent<HTMLInputElement>) {
  try {
    e.currentTarget.showPicker();
  } catch {
    /* este navegador lo abre a su manera */
  }
}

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
          onClick={abrirCalendario}
        />
      </label>
    </div>
  );
}
