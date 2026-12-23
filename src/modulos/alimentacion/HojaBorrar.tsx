import { ajustes } from '../../base/ajustes';
import { useCajon } from '../../base/cajon';
import { borrarDatos } from '../../base/copia';
import { enLista } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import Confirmar from '../../piezas/Confirmar';
import { useCopia } from '../../piezas/useCopia';
import { alimentacion } from './datos';
import { loQueHay } from './paraTraer';

/** Pregunta antes de borrar los datos de Alimentación y dice exactamente qué se va. */
export default function HojaBorrar({ alCerrar }: { alCerrar: () => void }) {
  const partes = loQueHay(useCajon(alimentacion));
  const { nombre } = useCajon(ajustes);
  const guardar = useGuardar();
  const copiar = useCopia();
  const borrar = async () => {
    const eran = alimentacion.valor();
    const ok = await guardar(() => borrarDatos('alimentacion'), {
      texto: 'Datos de Alimentación borrados',
      deshacer: async () => {
        await alimentacion.cambiar(() => eran);
        await ajustes.cambiar((a) => ({ ...a, nombre }));
      },
    });
    if (ok) alCerrar();
  };
  return (
    <Confirmar titulo="Borrar los datos de Alimentación" accion="Borrar los datos" peligro alAceptar={borrar} alCerrar={alCerrar}>
      <p>
        {partes.length ? `Se borra de este celular: ${enLista(partes)}. También tus metas${nombre && ' y tu nombre'}.` : `No hay nada anotado. Se borran tus metas, si pusiste alguna${nombre && ', y tu nombre'}.`} Después
        no hay cómo recuperarlo, a menos que tengas una copia.
      </p>
      <p>Con esto también quitas el permiso que diste para guardar datos de salud.</p>
      {partes.length > 0 && (
        <button type="button" className="boton boton-suave" onClick={() => copiar()}>
          Guardar una copia antes
        </button>
      )}
    </Confirmar>
  );
}
