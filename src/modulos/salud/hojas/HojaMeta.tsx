import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import { conMeta } from '../cambios';
import { useSalud } from '../contexto';
import { cifra } from '../cuentas';
import { Fuente, MasMenos } from '../piezas';
import { LA_OMS } from '../textos';
import { TOPE } from '../tipos';

/** Los minutos de la semana que quiere moverse. */
export default function HojaMeta({ alCerrar }: { alCerrar: () => void }) {
  const { datos, cambiar } = useSalud();
  const [meta, setMeta] = useState(datos.meta);
  const guardar = async () => {
    if (meta === datos.meta || (await cambiar((d) => conMeta(d, meta), `Tu meta quedó en ${cifra(meta)} minutos`))) alCerrar();
  };
  return (
    <Hoja
      titulo="Tu meta de la semana"
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Guardar
        </button>
      }
    >
      <MasMenos n={meta} de="min" que="10 minutos" paso={10} min={TOPE.meta[0]} max={TOPE.meta[1]} alCambiar={setMeta} />
      <p>Para adultos, lo mínimo que recomienda la Organización Mundial de la Salud son 150 minutos por semana de ejercicio medio, o 75 si es fuerte.</p>
      <p className="sa-bajo">Si hoy es mucho, pon menos y la vas subiendo.</p>
      <Fuente de={LA_OMS} />
    </Hoja>
  );
}
