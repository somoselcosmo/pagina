import { modulo, type IdModulo } from '../modulos/catalogo';
import { cargar, useEstado } from '../modulos/paquetes';
import Icono from './Icono';
import { useGuardar } from './avisos';

/** El módulo está agregado, pero a este celular le falta bajarlo. Sus datos sí están. */
export default function FaltaBajar({ id }: { id: IdModulo }) {
  const bajando = useEstado(id) === 'bajando';
  const guardar = useGuardar();
  const { nombre } = modulo(id);
  return (
    <section className="panel nota-panel" aria-label={nombre}>
      <Icono nombre="descargar" />
      <div>
        <h2>{bajando ? `Bajando ${nombre}…` : `Falta bajar ${nombre}`}</h2>
        <p>Tus datos están aquí, completos. Solo falta el módulo, y para traerlo hace falta internet.</p>
        <div className="fila-botones">
          <button type="button" className="boton boton-corto" disabled={bajando} onClick={() => guardar(() => cargar(id))}>
            Bajar
          </button>
        </div>
      </div>
    </section>
  );
}
