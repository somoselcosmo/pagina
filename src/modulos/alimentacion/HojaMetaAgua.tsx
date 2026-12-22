import { useState } from 'react';
import { paraCampo } from '../../base/formato';
import Contador from '../../piezas/Contador';
import Escoger from '../../piezas/Escoger';
import Hoja from '../../piezas/Hoja';
import { aguaDe, metaAgua, pesoDe, VASO, VASOS } from './cuentas';
import { dentro, type DatosAlimentacion } from './tipos';

const LIMITES_VASOS = [VASOS.min, VASOS.max] as const;

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  /** null: la de siempre, la que calcula la app */
  alGuardar: (ml: number | null) => void;
  alCerrar: () => void;
}

export default function HojaMetaAgua({ datos, hoy, alGuardar, alCerrar }: Props) {
  const kg = pesoDe(datos, hoy);
  const [forma, setForma] = useState<'app' | 'propia'>(datos.metaAguaMl === null ? 'app' : 'propia');
  const [vasos, setVasos] = useState(() => paraCampo(Math.round(metaAgua(datos, hoy) / VASO)));
  const [error, setError] = useState('');
  const n = Number(vasos);

  const guardar = () => {
    if (forma === 'app') return alGuardar(null);
    if (Number.isInteger(n) && dentro(n, LIMITES_VASOS)) return alGuardar(n * VASO);
    setError(`Escribe un número entre ${VASOS.min} y ${VASOS.max}, sin decimales.`);
  };

  return (
    <Hoja
      titulo="Meta de agua"
      subtitulo="Cada vaso es de 250 ml."
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton" onClick={guardar}>
          Guardar meta
        </button>
      }
    >
      <Escoger
        etiqueta="Cómo poner la meta de agua"
        opciones={[
          {
            valor: 'app',
            titulo: `${aguaDe(kg) / VASO} vasos al día`,
            detalle: kg === null ? 'Una referencia para empezar.' : 'Según tu peso: unos 35 ml por kilo. Se ajusta sola cuando cambia.',
          },
          { valor: 'propia', titulo: 'Poner la mía', detalle: 'Por ejemplo, la que te dio tu médico o tu nutricionista.' },
        ]}
        valor={forma}
        alCambiar={setForma}
      />
      {forma === 'propia' && (
        <Contador
          etiqueta="Vasos al día"
          valor={vasos}
          alCambiar={(v) => {
            setVasos(v);
            setError('');
          }}
          unidad="vasos al día"
          paso={1}
          limites={LIMITES_VASOS}
          error={error}
        />
      )}
      <p className="ayuda">Es una cuenta aproximada. Si entrenas o hace mucho calor, toma un poco más.</p>
    </Hoja>
  );
}
