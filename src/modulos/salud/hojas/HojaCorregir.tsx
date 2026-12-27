import { useState } from 'react';
import { fechaCorta } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import { borrarMedida, medir } from '../cambios';
import { useSalud } from '../contexto';
import Metro from '../Metro';
import { MasMenos } from '../piezas';
import { MEDIDA } from '../textos';
import { TOPE, type Id } from '../tipos';

/** Corregir o borrar lo que se midió un día. */
export default function HojaCorregir({ id, fecha, alCerrar }: { id: Id; fecha: string; alCerrar: () => void }) {
  const { datos, hoy, cambiar } = useSalud();
  const [era] = useState(() => datos.tomas.find((t) => t.id === fecha)?.[id] ?? TOPE[id][0]);
  const [n, setN] = useState(era);
  const m = MEDIDA[id];
  const guardar = async () => {
    if (n === era || (await cambiar((d) => medir(d, fecha, { [id]: n }), 'Quedó corregido'))) alCerrar();
  };
  const quitar = async () => {
    if (await cambiar((d) => borrarMedida(d, fecha, id), 'Quedó borrado')) alCerrar();
  };
  return (
    <Hoja
      titulo={m.titulo}
      subtitulo={`Lo que te mediste el ${fechaCorta(fecha, hoy)}`}
      clase="modulo-salud"
      alCerrar={alCerrar}
      pie={
        <>
          <button type="button" className="boton" onClick={guardar}>
            Guardar
          </button>
          <button type="button" className="enlace sa-borrar" onClick={quitar}>
            Borrar
          </button>
        </>
      }
    >
      <MasMenos n={n} de={m.unidad} que={m.toque} paso={id === 'cintura' ? 0.5 : 1} min={TOPE[id][0]} max={TOPE[id][1]} alCambiar={setN} />
      {id === 'cintura' && <Metro n={n} alCambiar={setN} />}
    </Hoja>
  );
}
