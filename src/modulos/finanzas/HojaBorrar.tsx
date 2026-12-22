import { borrarDatos } from '../../base/copia';
import { useCajon } from '../../base/cajon';
import { cuantos, enLista } from '../../base/formato';
import { useGuardar } from '../../piezas/avisos';
import Confirmar from '../../piezas/Confirmar';
import { useCopia } from '../../piezas/useCopia';
import { finanzas } from './datos';

/** Pregunta antes de borrar los datos de Finanzas y dice exactamente qué se va. */
export default function HojaBorrar({ alCerrar }: { alCerrar: () => void }) {
  const d = useCajon(finanzas);
  const guardar = useGuardar();
  const copiar = useCopia();
  const partes = [
    ...(d.movimientos.length ? [cuantos(d.movimientos.length, 'movimiento', 'movimientos')] : []),
    ...(Object.keys(d.presupuestos).length ? [cuantos(Object.keys(d.presupuestos).length, 'límite', 'límites')] : []),
    ...(d.metas.length ? [cuantos(d.metas.length, 'meta', 'metas')] : []),
    ...(d.deudas.length ? [cuantos(d.deudas.length, 'deuda', 'deudas')] : []),
  ];
  const borrar = async () => {
    const eran = finanzas.valor();
    const ok = await guardar(() => borrarDatos('finanzas'), {
      texto: 'Datos de Finanzas borrados',
      deshacer: () => finanzas.cambiar(() => eran),
    });
    if (ok) alCerrar();
  };
  return (
    <Confirmar titulo="Borrar los datos de Finanzas" accion="Borrar los datos" peligro alAceptar={borrar} alCerrar={alCerrar}>
      <p>
        {partes.length ? `Se borra de este celular: ${enLista(partes)}.` : 'No hay movimientos, metas ni deudas. Solo se borran tus categorías.'} Después no hay cómo
        recuperarlo, a menos que tengas una copia.
      </p>
      {partes.length > 0 && (
        <button type="button" className="boton boton-suave" onClick={() => copiar()}>
          Guardar una copia antes
        </button>
      )}
    </Confirmar>
  );
}
