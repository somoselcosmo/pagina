import type { ReactNode } from 'react';
import EscogerCuenta from './EscogerCuenta';

interface Props {
  anotar: boolean;
  alAnotar: (anotar: boolean) => void;
  /** Si hay más de una, se escoge con cuál se pagó */
  cuentas: Parameters<typeof EscogerCuenta>[0]['cuentas'];
  cuenta: string;
  alEscoger: (cuenta: string) => void;
  /** Qué pasa con el interruptor como está */
  children: ReactNode;
}

/** Que lo que se pagó quede también como un gasto en Finanzas, y con qué cuenta. */
export default function EnFinanzas({ anotar, alAnotar, cuentas, cuenta, alEscoger, children }: Props) {
  return (
    <div className="en-finanzas" data-prendido={anotar}>
      <label className="interruptor">
        <span>
          Anotarlo en Finanzas
          <small>{children}</small>
        </span>
        <input type="checkbox" role="switch" checked={anotar} onChange={(e) => alAnotar(e.target.checked)} />
      </label>
      {anotar && cuentas.length > 1 && <EscogerCuenta etiqueta="Con qué pagaste" cuentas={cuentas} valor={cuenta} alCambiar={alEscoger} clase="filtros aparece" />}
    </div>
  );
}
