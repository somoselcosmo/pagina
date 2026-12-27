import { useState } from 'react';
import { dinero } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useConQuePagar, type Pago } from '../../gastos';
import { conLasNuevas } from '../cambios';
import { CATEGORIA, guardarCompra } from '../conOtros';
import { useSalud } from '../contexto';
import { MasMenos } from '../piezas';
import { TOPE } from '../tipos';

interface Props {
  id: string;
  borrador?: { trae: number; pago: Pago };
  alCerrar: () => void;
}
/** Compró más de algo que toma: se suman a las que quedaban y, si quiere, queda el gasto. */
export default function HojaCompre({ id, borrador, alCerrar }: Props) {
  const { datos, hoy, abrir, dejar, conOtro } = useSalud();
  const conQue = useConQuePagar(CATEGORIA);
  const [r] = useState(() => datos.remedios.find((x) => x.id === id)!);
  const [trae, setTrae] = useState(borrador?.trae ?? r.trae);
  const [pago, setPago] = useState<Pago>(borrador?.pago ?? { costo: 0, cuenta: conQue && conQue.ultima });
  const aMedias = trae !== r.trae || !!pago.costo;
  const cerrar = () => {
    if (aMedias) dejar({ que: 'compre', id, borrador: { trae, pago } });
    alCerrar();
  };
  const guardar = async () => {
    const conGasto = !!conQue && pago.costo > 0;
    const quedo = `Ahora te quedan ${conLasNuevas(r, trae)}`;
    if (await conOtro(() => guardarCompra(id, trae, hoy, conGasto ? pago : null), conGasto ? `${quedo}. El gasto quedó en Finanzas` : quedo)) alCerrar();
  };
  return (
    <Hoja
      titulo="¿Cuántas compraste?"
      subtitulo={r.quedan ? `${r.nombre}. Te ${r.quedan === 1 ? 'quedaba' : 'quedaban'} ${r.quedan}.` : `${r.nombre}.`}
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={aMedias}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Sumar {trae}
        </button>
      }
    >
      <MasMenos n={trae} de="" que="una" escribir="Cuántas compraste" min={TOPE.trae[0]} max={TOPE.trae[1]} alCambiar={setTrae} />
      {conQue && (
        <button type="button" className="sa-fila sa-costo-fila" onClick={() => abrir({ que: 'costo', pago, alListo: setPago })}>
          <strong>{pago.costo ? dinero(pago.costo) : '¿Cuánto costó?'}</strong>
          {pago.costo ? 'Queda en Finanzas' : 'Si quieres, queda en Finanzas'}
          <Icono nombre={pago.costo ? 'lapiz' : 'mas'} tamano={20} />
        </button>
      )}
    </Hoja>
  );
}
