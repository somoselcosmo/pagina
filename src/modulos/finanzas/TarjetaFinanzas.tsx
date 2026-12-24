import { useCajon } from '../../base/cajon';
import { mesDe, mesEnFrase, sumarDias } from '../../base/fechas';
import { porciento } from '../../base/formato';
import Cifra from '../../piezas/Cifra';
import { presupuestosDelMes, saldo } from './cuentas';
import { finanzas } from './datos';
import { pendientes } from './fijos';
import { cuandoToca } from './frases';
import { estaVacio } from './leer';
import Marranito from './piezas/Marranito';
import { Estado } from './piezas/partes';
import { usePlata } from './piezas/plata';
import { marcha } from './ritmo';

/** Lo de Finanzas que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaFinanzas({ hoy, alAbrir, alAnotar }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(finanzas);
  const p = usePlata();
  const mes = mesDe(hoy);
  const m = marcha(datos, mes, hoy);
  const apretado = presupuestosDelMes(datos, mes).conLimite.find((x) => x.estado !== 'bien');
  const [viene] = pendientes(datos, hoy, sumarDias(hoy, 3));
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
          <div className="tarjeta-mes">
            <div>
              <p className="suave">Tienes hoy</p>
              <Cifra texto={p.plata(saldo(datos, hoy))} tamano={46} />
            </div>
            <Marranito parte={m.estado === 'pasado' ? 1 : m.parte} cara={m.estado === 'vacio' ? 'dormido' : m.estado === 'pasado' ? 'mal' : 'bien'} />
          </div>
          <p>
            En {mesEnFrase(mes, hoy)} has gastado <strong>{p.plata(m.gastos)}</strong>.
            {viene && (
              <>
                {' '}
                {viene.fecha < hoy ? 'Falta anotar' : cuandoToca(viene.fecha, hoy)} {viene.nombre}: <strong>{p.plata(viene.monto)}</strong>.
              </>
            )}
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
