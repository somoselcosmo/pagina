import { useState } from 'react';
import { CampoFecha } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import { CampoMonto } from '../../../piezas/Monto';
import Pie from '../../../piezas/Pie';
import { useSigueAnotado } from '../../gastos';
import { ponerVez, quitarVez } from '../cambios';
import { useCasa } from '../contexto';
import Quien from '../Quien';
import type { Tarea, Vez } from '../tipos';

/** Corregir una vez que se hizo, o borrarla. */
export default function HojaVez({ tarea: t, vez: v, alCerrar }: { tarea: Tarea; vez: Vez; alCerrar: () => void }) {
  const { hoy, cambiar } = useCasa();
  const [fecha, setFecha] = useState(v.fecha);
  const [quien, setQuien] = useState(v.quien);
  const [costo, setCosto] = useState(v.costo);
  // El gasto es de Finanzas: aquí ni se cambia ni se borra, y hay que decirlo.
  const anotado = useSigueAnotado(v.gasto);

  const guardar = async () => {
    const { aprox, era, ...resto } = v;
    const nueva: Vez = { ...resto, ...(aprox && fecha === v.fecha && { aprox }), fecha, quien, ...(era && !quien && { era }), costo };
    if (await cambiar((d) => ponerVez(d, t.id, nueva), 'Quedó corregido')) alCerrar();
  };
  const borrar = async () => {
    if (await cambiar((d) => quitarVez(d, t.id, v.id), anotado ? 'Se borró esa vez. El gasto sigue en Finanzas' : 'Se borró esa vez')) alCerrar();
  };
  return (
    <Hoja
      titulo="Corregir esta vez"
      subtitulo={t.nombre}
      clase="modulo-casa"
      alCerrar={alCerrar}
      aMedias={fecha !== v.fecha || quien !== v.quien || costo !== v.costo}
      pie={<Pie texto="Guardar" alGuardar={guardar} eliminar={{ etiqueta: 'Borrar esta vez', accion: borrar }} />}
    >
      <CampoFecha etiqueta="¿Qué día fue?" valor={fecha} alCambiar={setFecha} hasta={hoy} ayuda={v.aprox && fecha === v.fecha && 'Es más o menos: así lo dijiste al agregarla.'} obligatoria />
      <div>
        <h3>¿Quién lo hizo?</h3>
        <Quien tarea={t} valor={quien} era={v.era} alEscoger={setQuien} />
      </div>
      <CampoMonto etiqueta="Cuánto costó" valor={costo} alCambiar={setCosto} ayuda={anotado && 'El gasto que está en Finanzas no cambia: se corrige allá.'} />
    </Hoja>
  );
}
