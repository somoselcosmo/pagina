import { useRef, useState } from 'react';
import { dinero } from '../../../base/formato';
import EnFinanzas from '../../../piezas/EnFinanzas';
import Hoja from '../../../piezas/Hoja';
import { MontoGrande, TeclasMonto, useMonto } from '../../../piezas/Monto';
import { useConQuePagar } from '../../gastos';
import type { Pago } from '../contexto';

interface Props {
  pago: Pago;
  /** Lo que costó la vez pasada, o 0 */
  laUltima: number;
  categoria: string;
  alListo: (p: Pago) => void;
  alCerrar: () => void;
}

/** Cuánto costó y, si se quiere, con qué se pagó. */
export default function HojaCosto({ pago, laUltima, categoria, alListo, alCerrar }: Props) {
  const conQue = useConQuePagar(categoria);
  const escrito = useMonto(pago.costo || laUltima);
  const [anotar, setAnotar] = useState(pago.cuenta !== null);
  const [cuenta, setCuenta] = useState(pago.cuenta ?? conQue?.ultima ?? '');
  const campo = useRef<HTMLInputElement>(null);
  const listo = () => {
    alListo({ costo: escrito.monto, cuenta: conQue && anotar ? cuenta : null });
    alCerrar();
  };
  return (
    <Hoja
      titulo="¿Cuánto costó?"
      subtitulo={laUltima > 0 && `La vez pasada, ${dinero(laUltima)}.`}
      clase="modulo-casa"
      alCerrar={alCerrar}
      foco={campo}
      aMedias={!escrito.intacto && escrito.monto !== pago.costo}
      pie={
        <>
          <TeclasMonto escrito={escrito} />
          <button type="button" className="boton" onClick={listo}>
            Listo
          </button>
        </>
      }
    >
      <MontoGrande etiqueta="Lo que costó" campo={campo} escrito={escrito} alEnter={listo} />
      {conQue && (
        <EnFinanzas anotar={anotar} alAnotar={setAnotar} cuentas={conQue.cuentas} cuenta={cuenta} alEscoger={setCuenta}>
          {anotar ? `Como un gasto de ${categoria}.` : 'Queda anotado solo aquí.'}
        </EnFinanzas>
      )}
    </Hoja>
  );
}
