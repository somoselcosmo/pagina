import { useCajon } from '../../base/cajon';
import { mesDe, mesEnFrase, sumarDias } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { useLoVisto } from '../../base/movimiento';
import { usePlata } from '../../piezas/plata';
import TarjetaModulo from '../../piezas/TarjetaModulo';
import Marranito from '../dibujos/Marranito';
import { presupuestosDelMes, saldo } from './cuentas';
import { finanzas } from './datos';
import { pendientes } from './fijos';
import { cuandoToca } from './frases';
import { estaVacio } from './leer';
import Grande from './piezas/Grande';
import { Estado } from './piezas/partes';
import { marcha } from './ritmo';

/** Lo de Finanzas que se ve en Inicio, sin entrar al módulo. */
export default function TarjetaFinanzas({ hoy, ...botones }: { hoy: string; alAbrir: () => void; alAnotar: () => void }) {
  const datos = useCajon(finanzas);
  const p = usePlata();
  const mes = mesDe(hoy);
  const m = marcha(datos, mes, hoy);
  const apretado = presupuestosDelMes(datos, mes).conLimite.find((x) => x.estado !== 'bien');
  const [viene] = pendientes(datos, hoy, sumarDias(hoy, 3));
  const tienes = saldo(datos, hoy);
  const parte = m.estado === 'pasado' ? 1 : m.parte;
  const tenias = useLoVisto('finanzas.saldo', tienes);
  const iba = useLoVisto('finanzas.parte', parte, 0);
  const vacio = estaVacio(datos);
  return (
    <TarjetaModulo
      id="finanzas"
      {...botones}
      dibujo={<Marranito parte={parte} desde={iba} cara={m.estado === 'vacio' ? 'dormido' : m.estado === 'pasado' ? 'mal' : 'bien'} />}
      frente={
        vacio ? (
          <p className="suave">Todavía no has anotado nada.</p>
        ) : (
          <>
            <p className="suave">Tienes hoy</p>
            <Grande valor={tienes} desde={tenias} tope="2.25rem" />
          </>
        )
      }
    >
      {!vacio && (
        <>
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
    </TarjetaModulo>
  );
}
