import { diaCercano, mesDe, mesEnFrase, nombreMes } from '../../base/fechas';
import { cuantos, dinero } from '../../base/formato';
import Cifra from '../../piezas/Cifra';
import { usePlata } from '../../piezas/plata';
import Bolsa, { BOLSA_LLENA } from '../dibujos/Bolsa';
import { useLoQueQueda } from './conFinanzas';
import { useMercado } from './contexto';
import { comprasDelMes, totalDe } from './cuentas';
import type { Compra } from './tipos';

/** Las compras que se han hecho, por meses. */
export default function Compras() {
  const { datos, hoy } = useMercado();
  const mes = mesDe(hoy);
  const deEste = comprasDelMes(datos, mes);
  const queda = useLoQueQueda();
  const { plata } = usePlata();
  const meses = [...new Set(datos.compras.map((c) => mesDe(c.fecha)))].toSorted().toReversed();
  if (!datos.compras.length)
    return (
      <section className="tarjeta comienzo">
        <Bolsa parte={0} cara="dormido" />
        <h2>Todavía no hay compras</h2>
        <p>Cuando termines una, aquí queda lo que llevaste, dónde fue y cuánto costó.</p>
      </section>
    );
  return (
    <>
      <section className="tarjeta en-bolsa gastado">
        <div className="en-bolsa-texto">
          <p className="suave">En {mesEnFrase(mes, hoy)} has gastado</p>
          <Cifra valor={totalDe(deEste)} escribir={dinero} tope="2rem" />
          <p className="suave">
            en {cuantos(deEste.length, 'compra', 'compras')}
            {queda !== null && queda >= 0 && <>. Para mercado te quedan {plata(queda)}</>}
          </p>
        </div>
        <div className="sitio-bolsa">
          {deEste.length ? <Bolsa parte={1} desde={0} cara="feliz" dentro={BOLSA_LLENA} /> : <Bolsa parte={0} cara="dormido" />}
        </div>
      </section>
      {meses.map((m) => {
        const l = comprasDelMes(datos, m).toReversed().toSorted((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
        return (
          <section key={m} className="dia">
            <h2>
              <span>{nombreMes(m)}</span>
              <span className="suave">{dinero(totalDe(l))}</span>
            </h2>
            <div className="tarjeta">
              <ul className="filas">
                {l.map((c) => (
                  <UnaCompra key={c.id} c={c} />
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </>
  );
}

function UnaCompra({ c }: { c: Compra }) {
  const { hoy, abrir } = useMercado();
  return (
    <li>
      <button type="button" className="fila" onClick={() => abrir({ que: 'compra', id: c.id })}>
        <span className="ficha fecha">
          <b>{Number(c.fecha.slice(8))}</b>
        </span>
        <span className="fila-texto">
          <span className="fila-titulo">{c.lugar}</span>
          <span className="fila-nota">
            {diaCercano(c.fecha, hoy).split(',')[0]}, {cuantos(c.cosas.length, 'cosa', 'cosas')}
          </span>
        </span>
        <span className="fila-monto">{dinero(c.total)}</span>
      </button>
    </li>
  );
}
