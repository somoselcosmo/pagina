import { hoyISO } from '../../base/fechas';
import { useMetaDeAgua } from './metaDeAgua';
import TarjetaDeAvocado from './avocado/componentes/Agua';
import Icono from './avocado/componentes/Icono';
import { VASO_ML } from './avocado/lib/agua';

/** La tarjeta «Agua» de Avocado, solo si se sembró el hábito de tomar agua y con la meta que se puso allá. */
export default function TarjetaAgua({ fecha, ml, alCambiar }: { fecha: string; ml: number; alCambiar: (ml: number) => void }) {
  const metaMl = useMetaDeAgua(fecha);
  return metaMl > 0 && <TarjetaDeAvocado ml={ml} metaMl={metaMl} alCambiar={alCambiar} />;
}

/** En los ajustes de Avocado, en vez de su meta de agua: dice dónde se pone. */
export function AguaEnAjustes() {
  const vasos = useMetaDeAgua(hoyISO()) / VASO_ML;
  return (
    <section className="grupo" aria-labelledby="titulo-agua-de-habitos">
      <h2 id="titulo-agua-de-habitos">Agua</h2>
      <ul className="filas">
        <li>
          <div className="fila">
            <Icono nombre="gota" tamano={20} />
            <span className="fila-etiqueta">
              {vasos ? 'Meta de agua' : 'Sin activar'}
              <small>{vasos ? 'Se cambia en Hábitos' : 'Siembra «Tomar agua» en Hábitos, y sale en tu diario'}</small>
            </span>
            {vasos > 0 && <span className="fila-valor">{vasos === 1 ? '1 vaso' : `${vasos} vasos`}</span>}
          </div>
        </li>
      </ul>
    </section>
  );
}
