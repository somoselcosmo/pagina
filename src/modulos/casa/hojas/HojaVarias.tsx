import Hoja from '../../../piezas/Hoja';
import Icono from '../../../piezas/Icono';
import { useCasa } from '../contexto';
import { porTurno } from '../cuentas';
import Filas from '../Filas';
import { SURTIDO } from '../surtido';
import type { IdCosa } from '../tipos';

/** Todo lo que le toca a una misma cosa. */
export default function HojaVarias({ cosa, alCerrar }: { cosa: IdCosa; alCerrar: () => void }) {
  const { datos, hoy, abrir, agregar } = useCasa();
  return (
    <Hoja titulo={SURTIDO[cosa].nombre} clase="modulo-casa" alCerrar={alCerrar}>
      <Filas
        tareas={porTurno(datos.tareas.filter((t) => t.cosa === cosa), hoy)}
        alTocar={(t) => {
          alCerrar();
          abrir({ que: 'limpiar', tarea: t.id });
        }}
      />
      <button
        type="button"
        className="hueco"
        onClick={() => {
          alCerrar();
          agregar(cosa);
        }}
      >
        <Icono nombre="mas" />
        Agregar otra
      </button>
    </Hoja>
  );
}
