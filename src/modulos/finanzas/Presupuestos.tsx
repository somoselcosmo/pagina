import { mesEnFrase } from '../../base/fechas';
import { dinero } from '../../base/formato';
import Icono from '../../piezas/Icono';
import SelectorMes from '../../piezas/SelectorMes';
import { presupuestosDelMes, type Presupuesto } from './cuentas';
import type { Abrir } from './hojas';
import IconoCategoria from './iconoCategoria';
import { Estado, Medidor } from './Medidor';
import type { DatosFinanzas } from './tipos';

interface Props {
  datos: DatosFinanzas;
  hoy: string;
  mes: string;
  alCambiarMes: (mes: string) => void;
  abrir: Abrir;
}

const queda = (p: Presupuesto) => (p.queda >= 0 ? `Quedan ${dinero(p.queda)}` : `Te pasaste por ${dinero(-p.queda)}`);

export default function Presupuestos({ datos, hoy, mes, alCambiarMes, abrir }: Props) {
  const { total, conLimite, sinLimite } = presupuestosDelMes(datos, mes);
  return (
    <>
      <section className="panel" aria-label="Total del mes">
        <SelectorMes mes={mes} hoy={hoy} alCambiar={alCambiarMes} />
        {total ? (
          <div className="total-limites">
            <p>
              <strong>{dinero(total.gastado)}</strong> <span className="suave">de {dinero(total.limite)}</span>
            </p>
            <Medidor etiqueta="Total" parte={total.gastado / total.limite} tono={total.estado} />
            <Estado estado={total.estado}>{queda(total)}</Estado>
          </div>
        ) : (
          <div className="invitacion">
            <h2>Ponle un límite a lo que más te gasta</h2>
            <p>Escoge una categoría y di cuánto quieres gastar al mes. Aquí vas a ver cuánto llevas y cuánto te queda.</p>
          </div>
        )}
      </section>

      {conLimite.length > 0 && (
        <section className="panel">
          <h2>Con límite</h2>
          <ul className="limites">
            {conLimite.map((p) => (
              <li key={p.categoria}>
                <button type="button" onClick={() => abrir({ que: 'limite', categoria: p.categoria })} aria-label={`${p.categoria}: ${dinero(p.gastado)} de ${dinero(p.limite)}. ${queda(p)}. Cambiar el límite`}>
                  <span className="limite-nombre">
                    {p.categoria} <Icono nombre="lapiz" tamano={16} />
                  </span>
                  <span className="limite-cifras">
                    {dinero(p.gastado)} <span className="suave">de {dinero(p.limite)}</span>
                  </span>
                  <Medidor etiqueta={p.categoria} parte={p.gastado / p.limite} tono={p.estado} />
                  <Estado estado={p.estado}>{queda(p)}</Estado>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sinLimite.length > 0 && (
        <section className="panel">
          <h2>Sin límite</h2>
          <ul className="sin-limite">
            {sinLimite.map((c) => (
              <li key={c.categoria}>
                <span className="ficha-icono">
                  <IconoCategoria nombre={c.categoria} />
                </span>
                <span className="fila-texto">
                  <span className="fila-titulo">{c.categoria}</span>
                  {c.gastado > 0 && (
                    <span className="fila-nota">
                      {dinero(c.gastado)} en {mesEnFrase(mes, hoy)}
                    </span>
                  )}
                </span>
                <button type="button" className="boton boton-suave boton-corto" onClick={() => abrir({ que: 'limite', categoria: c.categoria })} aria-label={`Poner límite a ${c.categoria}`}>
                  Poner límite
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
