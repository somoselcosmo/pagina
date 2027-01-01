/* Cuánto quiere dormir y a qué hora se levanta: de ahí sale a qué hora dormirse. */
import { useState } from 'react';
import Hoja from '../../../piezas/Hoja';
import { useCartelera } from '../../cartelera';
import { deDormir } from '../../dormir';
import { conSueno } from '../cambios';
import { metaYHabito } from '../conOtros';
import { useSalud } from '../contexto';
import { Fuente, MasMenos } from '../piezas';
import { hm, hora, limiteDe } from '../sueno/cuentas';
import LaHora from '../sueno/LaHora';
import { SUENO_CDC } from '../textos';
import { TOPE, type MetaDeSueno } from '../tipos';

export default function HojaMetaSueno({ borrador, alCerrar }: { borrador?: MetaDeSueno; alCerrar: () => void }) {
  const { datos, hoy, cambiar, conOtro, dejar } = useSalud();
  const [era] = useState(datos.sueno);
  const [x, setX] = useState(borrador ?? era);
  /** El hábito que dice cuántas horas: queda con estas. */
  const conHoras = useCartelera('habitosDeSueno')?.find((h) => {
    const y = h.unido && deDormir(h.nombre);
    return y && y.que === 'horas' && y.min > 0;
  });
  const cambio = x.meta !== era.meta || x.levanta !== era.levanta;
  const guardar = async () => {
    if (!cambio || (await (conHoras && x.meta !== era.meta ? conOtro(() => metaYHabito((d) => conSueno(d, x), x.meta, hoy), `Tu meta y tu hábito quedaron en ${hm(x.meta)}`) : cambiar((d) => conSueno(d, x), `Tu meta quedó en ${hm(x.meta)}`)))) alCerrar();
  };
  const cerrar = () => {
    if (cambio) dejar({ que: 'sueno', borrador: x });
    alCerrar();
  };
  return (
    <Hoja
      titulo="Tu meta de sueño"
      subtitulo="Lo que quieres dormir cada noche"
      clase="modulo-salud sa-letra"
      alCerrar={cerrar}
      aMedias={cambio}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Guardar
        </button>
      }
    >
      <MasMenos n={x.meta} enLetras={hm(x.meta)} que="15 minutos" paso={15} min={TOPE.sueno[0]} max={TOPE.sueno[1]} alCambiar={(meta) => setX({ ...x, meta })} />
      <p className="sa-bajo">Para adultos, lo recomendado son 7 horas o más.{conHoras && ` Tu hábito «${conHoras.nombre}» cambia con esta meta.`}</p>
      <div className="so-horas">
        <LaHora titulo="Me levanto a las" min={x.levanta} alCambiar={(levanta) => setX({ ...x, levanta })} />
        <div className="so-la-hora quieta" aria-live="polite">
          <span>Entonces, dormirme antes de</span>
          <b>{hora(limiteDe(x))}</b>
        </div>
      </div>
      <Fuente de={SUENO_CDC} />
    </Hoja>
  );
}
