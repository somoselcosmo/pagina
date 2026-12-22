import { useCajon } from '../../base/cajon';
import Cifra from '../../piezas/Cifra';
import { enVasos, loQueQueda, metaDe, resumenDia } from './cuentas';
import { alimentacion } from './datos';
import { estaVacio } from './leer';
import { redondo } from './porciones';

/** Lo de Alimentación que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaAlimentacion({ hoy, alAbrir, alAnotar }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(alimentacion);
  const kcal = Math.round(resumenDia(datos, hoy).total.kcal);
  const meta = metaDe(datos, hoy);
  return (
    <section className="panel tarjeta-modulo modulo-alimentacion" aria-labelledby="t-alimentacion">
      <h2 id="t-alimentacion" className="tarjeta-abrir">
        <button type="button" onClick={alAbrir}>
          <span className="baldosas" aria-hidden="true" />
          Alimentación
        </button>
      </h2>
      {estaVacio(datos) ? (
        <p>Todavía no has anotado nada.</p>
      ) : (
        <>
          <p className="suave">Comido hoy</p>
          <Cifra texto={redondo(kcal)} tamano={46} unidad="kcal" />
          <p>
            {meta && <strong>{loQueQueda(kcal, meta.kcal)}. </strong>}
            Agua: {enVasos(datos, hoy, hoy)}.
          </p>
        </>
      )}
      <div className="fila-botones">
        <button type="button" className="boton" onClick={alAnotar}>
          Anotar
        </button>
        <button type="button" className="boton boton-suave" onClick={alAbrir}>
          Abrir Alimentación
        </button>
      </div>
    </section>
  );
}
