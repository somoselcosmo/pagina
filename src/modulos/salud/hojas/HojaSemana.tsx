import { sumarDias } from '../../../base/fechas';
import Hoja from '../../../piezas/Hoja';
import { useSalud } from '../contexto';
import { cifra, diaMes, lunesDe } from '../cuentas';
import Hechos from '../Hechos';

/** Lo que se hizo en una semana: ahí se corrige, o se anota lo que faltó. */
export default function HojaSemana({ lunes, alCerrar }: { lunes: string; alCerrar: () => void }) {
  const { datos, hoy, abrir } = useSalud();
  const [esta, domingo] = [lunes === lunesDe(hoy), sumarDias(lunes, 6)];
  const suyos = datos.movs.filter((m) => m.fecha >= lunes && m.fecha <= domingo).toReversed();
  const min = suyos.reduce((t, m) => t + m.min, 0);
  return (
    <Hoja
      titulo={esta ? 'Esta semana' : `Semana del ${diaMes(lunes)}`}
      subtitulo={`${cifra(min)} de ${cifra(datos.meta)} minutos`}
      clase="modulo-salud sa-letra"
      alCerrar={alCerrar}
      pie={
        <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'anotar', fecha: esta ? hoy : lunes })}>
          {esta ? 'Anotar algo más' : 'Anotar algo de esa semana'}
        </button>
      }
    >
      {suyos.length ? <Hechos movs={suyos} /> : <p className="sa-bajo">No hay nada anotado.</p>}
    </Hoja>
  );
}
