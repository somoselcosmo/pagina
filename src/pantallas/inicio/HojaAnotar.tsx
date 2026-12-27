import { modulo, type IdModulo } from '../../modulos/catalogo';
import Personaje from '../../modulos/dibujos/Personaje';
import Hoja from '../../piezas/Hoja';

interface Props {
  modulos: readonly IdModulo[];
  alEscoger: (id: IdModulo) => void;
  alCerrar: () => void;
}

/** Lo que abre el botón del medio: qué se puede anotar, en el mismo orden del panal. */
export default function HojaAnotar({ modulos, alEscoger, alCerrar }: Props) {
  return (
    <Hoja titulo="¿Qué anotas?" alCerrar={alCerrar}>
      <div className="anotar-que">
        {modulos.map((id) => (
          <button type="button" key={id} className={`modulo-${id}`} onClick={() => alEscoger(id)}>
            <Personaje de={id} estado="puesto" />
            {modulo(id).anota}
          </button>
        ))}
      </div>
    </Hoja>
  );
}
