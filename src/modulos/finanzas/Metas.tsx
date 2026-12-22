import { mesDe, nombreMes } from '../../base/fechas';
import { dinero, porciento } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { avanceMeta, deudasDe } from './cuentas';
import type { Abrir } from './hojas';
import { Estado, Medidor } from './Medidor';
import type { DatosFinanzas, TipoDeuda } from './tipos';

export default function Metas({ datos, hoy, abrir }: { datos: DatosFinanzas; hoy: string; abrir: Abrir }) {
  return (
    <>
      <section className="panel">
        <h2>Metas de ahorro</h2>
        {datos.metas.length === 0 && (
          <p className="vacio">Pon una meta, como un viaje o un fondo para emergencias, y ve anotando lo que apartas.</p>
        )}
        <ul className="avances">
          {datos.metas.map((m) => {
            const a = avanceMeta(m, hoy);
            return (
              <li key={m.id}>
                <button type="button" className="avance-datos" onClick={() => abrir({ que: 'meta', id: m.id })} aria-label={`${m.nombre}: ${dinero(a.ahorrado)} de ${dinero(m.objetivo)}. Ver o cambiar la meta`}>
                  <span className="limite-nombre">
                    {m.nombre} <Icono nombre="lapiz" tamano={16} />
                  </span>
                  <span className="limite-cifras">{porciento(a.parte)}</span>
                  <Medidor etiqueta={m.nombre} parte={a.parte} tono={a.cumplida ? 'bien' : 'normal'} />
                  <span className="avance-detalle">
                    {dinero(a.ahorrado)} de {dinero(m.objetivo)}
                  </span>
                  {a.cumplida ? (
                    <Estado estado="bien">Meta cumplida</Estado>
                  ) : (
                    <span className="avance-detalle">
                      {a.porMes !== null
                        ? `Aparta ${dinero(a.porMes)} al mes y llegas en ${nombreMes(mesDe(m.fechaLimite)).toLowerCase()}`
                        : a.vencida
                          ? `Faltan ${dinero(a.falta)} y la fecha ya pasó`
                          : `Faltan ${dinero(a.falta)}`}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className="boton boton-suave boton-corto"
                  onClick={() => abrir({ que: 'aporte', id: m.id, retirar: a.cumplida })}
                  aria-label={a.cumplida ? `Retirar de ${m.nombre}` : `Aportar a ${m.nombre}`}
                >
                  {a.cumplida ? 'Retirar' : 'Aportar'}
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="boton boton-suave boton-con-icono" onClick={() => abrir({ que: 'meta' })}>
          <Icono nombre="mas" tamano={20} /> Nueva meta
        </button>
      </section>

      <section className="panel">
        <h2>Deudas y préstamos</h2>
        {datos.deudas.length === 0 && <p className="vacio">Lleva la cuenta de lo que debes, de lo que te deben y de cada pago.</p>}
        <Lado datos={datos} tipo="debo" titulo="Lo que debo" abrir={abrir} />
        <Lado datos={datos} tipo="medeben" titulo="Lo que me deben" abrir={abrir} />
        <button type="button" className="boton boton-suave boton-con-icono" onClick={() => abrir({ que: 'deuda' })}>
          <Icono nombre="mas" tamano={20} /> Nueva deuda
        </button>
      </section>
    </>
  );
}

function Lado({ datos, tipo, titulo, abrir }: { datos: DatosFinanzas; tipo: TipoDeuda; titulo: string; abrir: Abrir }) {
  const { lista, pendiente } = deudasDe(datos, tipo);
  if (!lista.length) return null;
  return (
    <>
      <h3 className="lado">
        <span>{titulo}</span>
        <span>{pendiente > 0 ? `Pendiente ${dinero(pendiente)}` : 'Todo pagado'}</span>
      </h3>
      <ul className="avances">
        {lista.map(({ deuda: d, avance: a }) => (
          <li key={d.id}>
            <button type="button" className="avance-datos" onClick={() => abrir({ que: 'deuda', id: d.id })} aria-label={`${d.nombre}: ${dinero(a.pagado)} de ${dinero(d.monto)}. Ver o cambiar la deuda`}>
              <span className="limite-nombre">
                {d.nombre} <Icono nombre="lapiz" tamano={16} />
              </span>
              <span className="limite-cifras">{porciento(a.parte)}</span>
              <Medidor etiqueta={d.nombre} parte={a.parte} tono={a.pagada ? 'bien' : 'normal'} />
              <span className="avance-detalle">
                {dinero(a.pagado)} de {dinero(d.monto)}
              </span>
              {a.pagada ? <Estado estado="bien">Pagada</Estado> : <span className="avance-detalle">Faltan {dinero(a.falta)}</span>}
              {d.nota && <span className="avance-detalle suave">{d.nota}</span>}
            </button>
            {!a.pagada && (
              <button type="button" className="boton boton-suave boton-corto" onClick={() => abrir({ que: 'pago', id: d.id })} aria-label={`Anotar un pago de ${d.nombre}`}>
                Anotar pago
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
