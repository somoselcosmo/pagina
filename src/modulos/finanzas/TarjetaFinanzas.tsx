import { useCajon } from '../../base/cajon';
import { mesDe, mesEnFrase } from '../../base/fechas';
import { dinero, porciento } from '../../base/formato';
import Cifra from '../../piezas/Cifra';
import { presupuestosDelMes, resumenMes, saldo } from './cuentas';
import { finanzas } from './datos';
import { estaVacio } from './leer';
import { Estado } from './Medidor';

/** Lo de Finanzas que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaFinanzas({ hoy, alAbrir, alAnotar }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(finanzas);
  const mes = mesDe(hoy);
  const r = resumenMes(datos, mes);
  const apretado = presupuestosDelMes(datos, mes).conLimite.find((p) => p.estado !== 'bien');
  return (
    <section className="panel tarjeta-modulo modulo-finanzas" aria-labelledby="t-finanzas">
      <h2 id="t-finanzas" className="tarjeta-abrir">
        <button type="button" onClick={alAbrir}>
          <span className="baldosas" aria-hidden="true" />
          Finanzas
        </button>
      </h2>
      {estaVacio(datos) ? (
        <p>Todavía no has anotado nada.</p>
      ) : (
        <>
          <p className="suave">Saldo disponible</p>
          <Cifra texto={dinero(saldo(datos))} tamano={46} />
          <p>
            Gastos de {mesEnFrase(mes, hoy)}: <strong>{dinero(r.gastos)}</strong>
          </p>
          {apretado && (
            <Estado estado={apretado.estado}>
              {apretado.categoria} va en {porciento(apretado.gastado / apretado.limite)} de su límite
            </Estado>
          )}
        </>
      )}
      <div className="fila-botones">
        <button type="button" className="boton" onClick={alAnotar}>
          Anotar
        </button>
        <button type="button" className="boton boton-suave" onClick={alAbrir}>
          Abrir Finanzas
        </button>
      </div>
    </section>
  );
}
