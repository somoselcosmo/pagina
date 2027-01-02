import type { ReactNode } from 'react';
import { mesDe, mesEnFrase } from '../../../base/fechas';
import { cuantos } from '../../../base/formato';
import Hoja from '../../../piezas/Hoja';
import { usePlata } from '../../../piezas/plata';
import { useFinanzas } from '../contexto';
import { efecto } from '../cuentas';
import { delMesSeDice } from '../frases';
import { loQueHay, marcha } from '../ritmo';

/** De dónde salen las cifras del mes, como una cuenta hecha a mano y con lo que está anotado. */
export default function HojaCuentasClaras({ alCerrar }: { alCerrar: () => void }) {
  const { datos, hoy, mes, abrir } = useFinanzas();
  const p = usePlata();
  const m = marcha(datos, mes, hoy);
  const corre = mes === mesDe(hoy);
  const seDice = delMesSeDice(mes, hoy);
  const enElMes = mesEnFrase(mes, hoy);
  const { hay, despues } = loQueHay(datos, hoy);
  const ajustes = datos.traslados.filter((t) => t.fecha.startsWith(mes)).reduce((t, x) => t + efecto(x), 0);
  const antes = m.empezo - ajustes;
  const empezo: (Renglon | false)[] = [antes !== 0 && [`Con lo que empezó ${enElMes}`, p.conSigno(antes)], ajustes !== 0 && ['Saldos que pusiste o corregiste', p.conSigno(ajustes)]];
  const entro: Renglon = [`Entró en ${enElMes}`, p.conSigno(m.ingresos)];
  const salio: Renglon = [`Salió en ${enElMes}`, p.conSigno(-m.gastos)];
  return (
    <Hoja
      titulo="De dónde salen las cifras"
      alCerrar={alCerrar}
      pie={
        corre && (
          <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'tope' })}>
            {m.conTope ? 'Cambiar el tope del mes' : 'Ponerle un tope al mes'}
          </button>
        )
      }
    >
      {m.estado === 'sinbase' ? (
        <Cuenta renglones={[]} da={[seDice.gastado, p.plata(m.gastos)]}>
          No hay nada anotado que haya entrado, ni plata de antes. Por eso el marranito no sabe cuánto te queda.
        </Cuenta>
      ) : (
        <Cuenta renglones={m.conTope ? [['Tu tope del mes', p.plata(m.base)], salio, m.fueraDelTope > 0 && ['De eso, en categorías sin tope, que no cuentan', p.conSigno(m.fueraDelTope)]] : [...empezo, entro, salio]} da={[m.queda < 0 ? seDice.pasado : seDice.quedan, p.plata(Math.abs(m.queda))]}>
          {m.conTope ? 'El marranito mide contra el tope que pusiste, no contra lo que tienes.' : 'Cada mes empieza con lo que quedó del anterior, en todas tus cuentas.'}
        </Cuenta>
      )}
      {m.alDia !== null && (
        <Cuenta
          renglones={[[seDice.quedan, p.plata(m.queda)], m.porPagar > 0 && ['Pagos fijos que faltan', p.conSigno(-m.porPagar)], ['Días que faltan, con hoy', `÷ ${m.dias}`]]}
          da={[m.dias > 1 ? 'Puedes gastar al día' : 'Puedes gastar hoy', p.plata(m.alDia)]}
        >
          Es lo máximo para {m.conTope ? 'no pasarte del tope' : 'no gastar más de lo que tienes'}. Va redondeado hacia abajo.
        </Cuenta>
      )}
      {corre && (m.conTope || m.estado === 'sinbase' || despues !== 0) && (
        <Cuenta
          renglones={[
            ...empezo,
            m.ingresos > 0 && entro,
            m.gastos > 0 && salio,
            despues !== 0 && ['Lo anotado para después de hoy, que aún no cuenta', p.conSigno(-despues)],
          ]}
          da={['Tienes hoy', p.plata(hay)]}
        >
          Es toda tu plata, sin importar cuándo llegó{datos.cuentas.length > 1 && `, entre ${cuantos(datos.cuentas.length, 'cuenta', 'cuentas')}`}.
        </Cuenta>
      )}
    </Hoja>
  );
}

type Renglon = [que: string, cuanto: string];

/** Unos renglones, la raya y lo que da. */
function Cuenta({ renglones, da, children }: { renglones: (Renglon | false)[]; da: Renglon; children: ReactNode }) {
  return (
    <section className="cuenta-clara" aria-label={da[0]}>
      <dl>
        {[...renglones.filter((r) => r !== false), da].map(([que, cuanto]) => (
          <div key={que}>
            <dt>{que}</dt>
            <dd>{cuanto}</dd>
          </div>
        ))}
      </dl>
      <p className="suave">{children}</p>
    </section>
  );
}
