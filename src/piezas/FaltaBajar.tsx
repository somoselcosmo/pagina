import { modulo, type IdModulo } from '../modulos/catalogo';
import { cargar, useEstado } from '../modulos/paquetes';
import { useGuardar } from './avisos';
import Recado from './Recado';

/** El módulo está agregado, pero a este celular le falta bajarlo. Sus datos sí están. */
export default function FaltaBajar({ id }: { id: IdModulo }) {
  const bajando = useEstado(id) === 'bajando';
  const guardar = useGuardar();
  const { nombre } = modulo(id);
  return (
    <Recado
      icono="descargar"
      titulo={bajando ? `Bajando ${nombre}…` : `Falta bajar ${nombre}`}
      etiqueta={nombre}
      botones={
        <button type="button" className="boton boton-corto" disabled={bajando} onClick={() => guardar(() => cargar(id))}>
          Bajar
        </button>
      }
    >
      <p>Tus datos están aquí, completos. Solo falta el módulo, y para traerlo hace falta internet.</p>
    </Recado>
  );
}
