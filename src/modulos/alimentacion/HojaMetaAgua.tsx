import { useState } from 'react';
import Hoja from '../../piezas/Hoja';
import { aguaDe, metaAgua, pesoDe, VASO } from './cuentas';
import { litros } from './porciones';
import { ListaOpciones, SelectorVasos } from './selectores';
import type { DatosAlimentacion } from './tipos';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  /** null: volver a la calculada */
  alGuardar: (ml: number | null) => void;
  alCerrar: () => void;
}

/** La meta de agua: la que sale del peso, o una puesta a mano. */
export default function HojaMetaAgua({ datos, hoy, alGuardar, alCerrar }: Props) {
  const kg = pesoDe(datos, hoy);
  const [propia, setPropia] = useState(datos.metaAguaMl !== null);
  const [ml, setMl] = useState(() => metaAgua(datos, hoy));
  const calculada = `${aguaDe(kg) / VASO} vasos (${litros(aguaDe(kg))} L)`;

  return (
    <Hoja
      titulo="Tu meta de agua"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="av-boton-principal" onClick={() => alGuardar(propia ? ml : null)}>
          Guardar
        </button>
      }
    >
      <ListaOpciones
        etiqueta="Cómo poner la meta de agua"
        opciones={[
          kg === null
            ? { valor: 'calculada', titulo: `La de siempre: ${calculada}`, detalle: 'Cuando anotes tu peso, se ajusta sola' }
            : { valor: 'calculada', titulo: `Según tu peso: ${calculada}`, detalle: 'Unos 35 ml por kilo. Se ajusta sola si cambias tu peso' },
          { valor: 'propia', titulo: 'Poner mi propia meta', detalle: 'Por ejemplo, la que te dio tu médico o tu nutricionista' },
        ]}
        valor={propia ? 'propia' : 'calculada'}
        alElegir={(v) => setPropia(v === 'propia')}
      />
      {propia && <SelectorVasos valor={ml} alCambiar={setMl} />}
      <p className="av-nota">Cada vaso es de 250 ml. Si entrenas o hace mucho calor, toma un poco más.</p>
    </Hoja>
  );
}
