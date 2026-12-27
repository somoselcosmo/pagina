import { useState } from 'react';
import { limpiar } from '../../../base/formato';
import { CampoTexto } from '../../../piezas/Campo';
import Hoja from '../../../piezas/Hoja';
import { conEstaEmergencia } from '../cambios';
import { enMayuscula } from '../consulta';
import { useSalud } from '../contexto';
import { Chips } from '../piezas';
import { LARGO, SANGRES, type Emergencia } from '../tipos';

const SANGRE = SANGRES.map((s) => [s, s] as const);

/** Lo que hay que saber en una emergencia. Nada es obligatorio. */
export default function HojaEmergencia({ borrador, alCerrar }: { borrador?: Emergencia; alCerrar: () => void }) {
  const { datos, cambiar, dejar } = useSalud();
  const [era] = useState(datos.emergencia);
  const [x, setX] = useState(borrador ?? era);
  const pon = (y: Partial<Emergencia>) => setX((antes) => ({ ...antes, ...y }));
  const aMedias = JSON.stringify(x) !== JSON.stringify(era);
  const cerrar = () => {
    if (aMedias) dejar({ que: 'emergencia', borrador: x });
    alCerrar();
  };
  const guardar = async () => {
    const [alergias, eps, avisar] = [x.alergias, x.eps, x.avisar].map((t) => enMayuscula(limpiar(t)));
    const queda = { sangre: x.sangre, alergias, eps, avisar, telefono: limpiar(x.telefono) };
    if (!aMedias || (await cambiar((d) => conEstaEmergencia(d, queda), 'Quedó guardado'))) alCerrar();
  };
  return (
    <Hoja
      titulo="En una emergencia"
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={aMedias}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Guardar
        </button>
      }
    >
      <div>
        <span className="etiqueta">Tu sangre</span>
        <Chips<Emergencia['sangre']> titulo="Tu sangre" opciones={SANGRE} valor={x.sangre} alCambiar={(s) => pon({ sangre: s === x.sangre ? '' : s })} />
      </div>
      <CampoTexto etiqueta="Alergias" valor={x.alergias} alCambiar={(alergias) => pon({ alergias })} maximo={LARGO.alergias} ejemplo="A qué remedio o comida" />
      <CampoTexto etiqueta="EPS" valor={x.eps} alCambiar={(eps) => pon({ eps })} maximo={LARGO.eps} ejemplo="Cómo se llama" />
      <CampoTexto etiqueta="Avisar a" valor={x.avisar} alCambiar={(avisar) => pon({ avisar })} maximo={LARGO.avisar} ejemplo="Cómo se llama" />
      <CampoTexto etiqueta="Su teléfono" valor={x.telefono} alCambiar={(telefono) => pon({ telefono })} maximo={LARGO.telefono} ejemplo="300 000 0000" esTelefono />
    </Hoja>
  );
}
