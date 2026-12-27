import { modulo, type IdModulo } from '../../modulos/catalogo';
import type { Puerta } from '../../modulos/ficha';
import Hoja from '../../piezas/Hoja';
import Icono from '../../piezas/Icono';

interface Props {
  de: IdModulo;
  puertas: readonly Puerta[];
  alEntrar: (vista?: string) => void;
  alCerrar: () => void;
}

/** Un módulo que se puede empezar por más de un lado: se escoge por cuál. */
export default function HojaPuertas({ de, puertas, alEntrar, alCerrar }: Props) {
  return (
    <Hoja titulo={modulo(de).nombre} subtitulo="¿Por dónde empiezas?" clase={`modulo-${de}`} alCerrar={alCerrar}>
      <ul className="puertas">
        {puertas.map((p) => (
          <li key={p.texto}>
            <button type="button" onClick={() => alEntrar(p.vista)}>
              <span>
                <b>{p.texto}</b>
                <small>{p.dice}</small>
              </span>
              <Icono nombre="adelante" />
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
