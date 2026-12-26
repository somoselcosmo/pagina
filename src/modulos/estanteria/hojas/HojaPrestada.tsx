import Hoja from '../../../piezas/Hoja';
import { volvio } from '../cambios';
import { useEstanteria } from '../contexto';
import { Propio } from '../iconos';
import { enFrase, haceCuanto, lo, recordatorio } from '../textos';
import type { Cosa } from '../tipos';
import { Cabeza, Dato, Sacada } from './Partes';

/** Una que tiene otra persona. */
export default function HojaPrestada({ x, alCerrar }: { x: Cosa; alCerrar: () => void }) {
  const { hoy, cambiar, cerrarTodo } = useEstanteria();
  const { a, desde } = x.prestado!;
  const cuando = !desde ? '' : desde < hoy ? ` ${enFrase(desde, hoy)}: ${haceCuanto(desde, hoy)}` : ' hoy';
  const alVolver = async () => {
    if (await cambiar((d) => volvio(d, x.id), 'Volvió a su sitio', x.id)) cerrarTodo();
  };
  return (
    <Hoja
      titulo={x.titulo}
      clase="modulo-estanteria"
      cabeza={<Cabeza x={x} />}
      alCerrar={alCerrar}
      pie={
        <div className="fila-botones">
          <button type="button" className="boton" onClick={alVolver}>
            Ya me {lo(x)} devolvió
          </button>
          {/* Sin número: en WhatsApp se escoge a quién, y nada sale hasta que la persona lo mande. */}
          <a className="boton boton-suave" href={`https://wa.me/?text=${encodeURIComponent(recordatorio(x))}`} target="_blank" rel="noreferrer">
            Recordárselo
          </a>
        </div>
      }
    >
      <Sacada x={x} />
      <Dato icono={<Propio cual="persona" />}>
        <p>
          Se {lo(x)} prestaste a <b>{a}</b>
          {cuando}.
        </p>
      </Dato>
    </Hoja>
  );
}
