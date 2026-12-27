import { useRef, useState } from 'react';
import { dinero } from '../base/formato';
import EnFinanzas from '../piezas/EnFinanzas';
import EscogerCuenta from '../piezas/EscogerCuenta';
import Hoja from '../piezas/Hoja';
import { MontoGrande, TeclasMonto, useMonto } from '../piezas/Monto';
import { useConQuePagar, type Pago } from './gastos';

interface Props {
  /** Las del módulo que la abre */
  clase: string;
  pago: Pago;
  /** Lo que costó la vez pasada, o 0 */
  laUltima?: number;
  categoria: string;
  /** El módulo no guarda cuánto fue: queda solo en Finanzas */
  soloAlla?: boolean;
  alListo: (p: Pago) => void;
  alCerrar: () => void;
}

/** Cuánto costó y, si se quiere, con qué se pagó. */
export default function HojaCosto({ clase, pago, laUltima = 0, categoria, soloAlla, alListo, alCerrar }: Props) {
  const conQue = useConQuePagar(categoria);
  const escrito = useMonto(pago.costo || laUltima);
  const [anotar, setAnotar] = useState(soloAlla || pago.cuenta !== null);
  const [cuenta, setCuenta] = useState(pago.cuenta ?? conQue?.ultima ?? '');
  const campo = useRef<HTMLInputElement>(null);
  const listo = () => {
    alListo({ costo: escrito.monto, cuenta: conQue && anotar ? cuenta : null });
    alCerrar();
  };
  return (
    <Hoja
      titulo="¿Cuánto costó?"
      subtitulo={laUltima > 0 ? `La vez pasada, ${dinero(laUltima)}.` : soloAlla && `Queda en Finanzas, como un gasto de ${categoria}.`}
      clase={clase}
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
      {conQue &&
        (soloAlla ? (
          conQue.cuentas.length > 1 && <EscogerCuenta etiqueta="Con qué pagaste" cuentas={conQue.cuentas} valor={cuenta} alCambiar={setCuenta} clase="filtros" />
        ) : (
          <EnFinanzas anotar={anotar} alAnotar={setAnotar} cuentas={conQue.cuentas} cuenta={cuenta} alEscoger={setCuenta}>
            {anotar ? `Como un gasto de ${categoria}.` : 'Queda anotado solo aquí.'}
          </EnFinanzas>
        ))}
    </Hoja>
  );
}
