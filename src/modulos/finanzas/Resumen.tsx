import { useDeferredValue, useState } from 'react';
import { diasDelMes, fechaCercana, mesDe, mesEnFrase, sumarMeses } from '../../base/fechas';
import { porciento } from '../../base/formato';
import { FichaCuenta } from '../../piezas/EscogerCuenta';
import { taparCifras, usePlata } from '../../piezas/plata';
import Seccion from '../../piezas/Seccion';
import Segmento from '../../piezas/Segmento';
import Marranito from '../dibujos/Marranito';
import { aspectoDe, Ficha, FichaCategoria } from './categorias';
import { useFinanzas } from './contexto';
import { avanceMeta, delMes, ordenar, porCategoria, presupuestosDelMes, saldo, ultimosMeses } from './cuentas';
import FilaRenglon from './FilaRenglon';
import { delMesSeDice } from './frases';
import Grafica from './Grafica';
import { estaVacio } from './leer';
import Linea from './Linea';
import Pendientes from './Pendientes';
import Barra from './piezas/Barra';
import Dibujo from './piezas/Dibujo';
import Grande from './piezas/Grande';
import { Corta, Estado, Fila } from './piezas/partes';
import { usePasar } from './piezas/pasar';
import SelectorMes from './piezas/SelectorMes';
import { loQueHay, marcha, paraDecir, type Marcha } from './ritmo';
import { PRINCIPAL, type TipoMovimiento } from './tipos';

export default function Resumen({ alTraer }: { alTraer: () => void }) {
  const { datos, hoy, mes } = useFinanzas();
  // Lo de más abajo se dibuja apenas se ve lo de arriba: así abre rápido también en un celular lento.
  const completa = useDeferredValue(true, false);
  if (estaVacio(datos)) return <Comienzo alTraer={alTraer} />;
  return (
    <>
      <Tengo />
      <SelectorMes />
      <ElMes />
      {mes === mesDe(hoy) && <Pendientes dias={10} maximo={4} />}
      {completa && (
        <>
          <Apretados />
          <PorCategoria tipo="gasto" titulo="En qué se va" />
          <PorCategoria tipo="ingreso" titulo="De dónde llega" />
          <ComoVas />
          <Ultimos />
        </>
      )}
    </>
  );
}

/** Lo que hay hoy, en todas las cuentas y en cada una. */
function Tengo() {
  const { datos, hoy, abrir } = useFinanzas();
  const p = usePlata();
  const hay = saldo(datos, hoy);
  const despues = saldo(datos) - hay;
  const enMetas = datos.metas.reduce((t, m) => t + avanceMeta(m, hoy).ahorrado, 0);
  return (
    <section className="tengo" aria-label="Lo que tienes hoy">
      <div className="tengo-cabeza">
        <p>Tienes hoy</p>
        <button type="button" className="boton-icono" aria-pressed={p.tapada} aria-label="Esconder las cifras" onClick={() => taparCifras(!p.tapada)}>
          <Dibujo nombre={p.tapada ? 'ojo-cerrado' : 'ojo'} tamano={22} />
        </button>
        <button type="button" className="boton boton-suave boton-corto" onClick={() => abrir({ que: 'cuentas' })}>
          Cuentas
        </button>
      </div>
      <p className="franja">
        <Grande valor={hay} tope="2.75rem" />
      </p>
      {/* Quien empieza anotando solo gastos queda en menos de cero: falta decir de cuánto empezó. */}
      {hay < 0 && datos.cuentas.length < 2 && (
        <button type="button" className="enlace" onClick={() => abrir({ que: 'saldo', cuenta: PRINCIPAL })}>
          Decir cuánta plata tengo hoy
        </button>
      )}
      {datos.cuentas.length > 1 && (
        <ul className="filtros en-cuentas">
          {datos.cuentas.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => abrir({ que: 'cuenta', id: c.id })}>
                <FichaCuenta clase={c.clase} tamano={18} />
                <span>
                  {c.nombre} <strong>{p.plata(saldo(datos, hoy, c.id))}</strong>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {enMetas > 0 && (
        <p className="suave">
          Llevas <b>{p.plata(enMetas)}</b> en tus metas.
        </p>
      )}
      {despues !== 0 && (
        <p className="suave">
          Con lo anotado para después de hoy quedarían <b>{p.plata(hay + despues)}</b>.
        </p>
      )}
    </section>
  );
}

/** El mes en un marranito: su contorno es la plata que queda. */
function ElMes() {
  const { datos, hoy, mes, alCambiarMes, abrir, recien } = useFinanzas();
  const p = usePlata();
  const m = marcha(datos, mes, hoy);
  const pasar = usePasar((hacia) => alCambiarMes(sumarMeses(mes, hacia)));
  const corre = mes === mesDe(hoy);
  const explicar = () => abrir({ que: 'cuentas-claras' });
  const { etiqueta, valor } = enLaBarriga(m, delMesSeDice(mes, hoy));
  return (
    <section className="tarjeta mes" aria-label="El mes" {...pasar}>
      <Marranito
        parte={m.estado === 'pasado' ? 1 : m.parte}
        cara={m.estado === 'vacio' ? 'dormido' : m.estado === 'pasado' ? 'mal' : 'bien'}
        moneda={recien?.va && { id: recien.id, va: recien.va }}
        alTocar={m.estado === 'vacio' ? undefined : explicar}
      >
        <span className="m-etiqueta">{etiqueta}</span>
        {valor !== null && <Grande valor={valor} tope="2.25rem" />}
        {valor !== null && m.base > 0 && <span className="m-de">{m.conTope ? `de tu tope de ${p.plata(m.base)}` : `de lo que entró en ${mesEnFrase(mes, hoy).split(' ')[0]}`}</span>}
      </Marranito>
      {m.estado !== 'vacio' && (
        <dl className="cuentas-mes">
          <div>
            <dt>
              <Ficha nombre="" icono="entra" color="verde" tamano={18} /> Entró
            </dt>
            <dd>{p.plata(m.ingresos)}</dd>
          </div>
          <div>
            <dt>
              <Ficha nombre="" icono="sale" color="naranja" tamano={18} /> Salió
            </dt>
            <dd>{p.plata(m.gastos)}</dd>
          </div>
          {m.conTope && (
            <div className="cuenta-final">
              <dt>Balance</dt>
              <dd>{p.conSigno(m.balance)}</dd>
            </div>
          )}
        </dl>
      )}
      <Consejo m={m} />
      {corre && !m.conTope && m.estado === 'bien' && <Aparte />}
      {m.estado !== 'vacio' && (
        <button type="button" className="enlace" onClick={explicar}>
          ¿De dónde salen estas cifras?
        </button>
      )}
      {corre && !m.conTope && (m.estado === 'sinbase' || m.estado === 'pasado') && (
        <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'tope' })}>
          Poner un tope al mes
        </button>
      )}
    </section>
  );
}

function enLaBarriga(m: Marcha, seDice: ReturnType<typeof delMesSeDice>): { etiqueta: string; valor: number | null } {
  if (m.estado === 'vacio') return { etiqueta: 'Sin movimientos', valor: null };
  if (m.estado === 'sinbase') return { etiqueta: seDice.gastado, valor: m.gastos };
  if (m.estado === 'pasado') return { etiqueta: seDice.pasado, valor: -m.queda };
  return { etiqueta: seDice.quedan, valor: m.queda };
}

/** Lo que hay y no entró este mes: sin decirlo, el marranito no cuadra con lo que se tiene hoy. */
function Aparte() {
  const { datos, hoy, mes } = useFinanzas();
  const p = usePlata();
  const { antes, ajustes } = loQueHay(datos, hoy);
  if (antes + ajustes <= 0) return null;
  const deDonde = !ajustes ? `de antes de ${mesEnFrase(mes, hoy)}` : !antes ? 'de saldos que pusiste' : 'de antes y de saldos que pusiste';
  return (
    <p className="consejo">
      Aparte tienes <b>{p.plata(antes + ajustes)}</b> {deDonde}.
    </p>
  );
}

/** Una frase con lo que sirve saber de ese mes. */
function Consejo({ m }: { m: Marcha }) {
  const { hoy, mes } = useFinanzas();
  const p = usePlata();
  const corre = mes === mesDe(hoy);
  if (m.estado === 'vacio') return <p className="consejo">No hay nada anotado en {mesEnFrase(mes, hoy)}.</p>;
  if (!corre) {
    return m.gastos > 0 && mes < mesDe(hoy) ? (
      <p className="consejo">
        En promedio gastaste <b>{p.plata(paraDecir(m.gastos / diasDelMes(mes)))}</b> al día.
      </p>
    ) : null;
  }
  if (m.estado === 'sinbase') return <p className="consejo">Di cuánto quieres gastar en el mes y aquí verás cuánto te queda.</p>;
  if (m.estado === 'pasado') {
    return (
      <p className="consejo">
        {m.conTope ? 'Ya gastaste más que tu tope del mes.' : 'Este mes ha salido más de lo que entró. Si te pagan a fin de mes, ponle un tope y mira cuánto te queda.'}
      </p>
    );
  }
  if (m.alDia === null) {
    return m.porPagar > 0 ? (
      <p className="consejo">
        Todavía faltan <b>{p.plata(m.porPagar)}</b> de pagos fijos este mes.
      </p>
    ) : null;
  }
  return (
    <p className="consejo">
      Puedes gastar <b>{p.plata(m.alDia)}</b> {m.dias > 1 ? `al día hasta el ${diasDelMes(mes)}` : 'hoy, el último día del mes'}
      {m.porPagar > 0 && (
        <>
          , dejando aparte <b>{p.plata(m.porPagar)}</b> para tus pagos fijos
        </>
      )}
      .
    </p>
  );
}

/** Los límites que ya se pasaron o están por pasarse. */
function Apretados() {
  const { datos, hoy, mes, abrir, ir } = useFinanzas();
  const p = usePlata();
  const seDice = delMesSeDice(mes, hoy);
  const l = presupuestosDelMes(datos, mes).conLimite.filter((x) => x.estado !== 'bien');
  if (!l.length) return null;
  return (
    <Seccion titulo="Ojo con estos límites" accion={{ texto: 'Ver presupuesto', alTocar: () => ir('presupuestos') }}>
      <ul className="filas alertas">
        {l.map((x) => (
          <li key={x.categoria}>
            <Fila
              ficha={<FichaCategoria tipo="gasto" nombre={x.categoria} />}
              titulo={x.categoria}
              nota={<Estado estado={x.estado}>{x.queda < 0 ? `${seDice.pasado} ${p.plata(-x.queda)}` : `${seDice.sobran} ${p.plata(x.queda)}`}</Estado>}
              monto={porciento(x.gastado / x.limite)}
              alTocar={() => abrir({ que: 'categoria', tipo: 'gasto', nombre: x.categoria })}
            />
          </li>
        ))}
      </ul>
    </Seccion>
  );
}

/** Las categorías del mes, de la que más pesa a la que menos. Los ingresos salen solo si llegan de varias partes. */
function PorCategoria({ tipo, titulo }: { tipo: TipoMovimiento; titulo: string }) {
  const { datos, mes, abrir } = useFinanzas();
  const p = usePlata();
  const l = porCategoria(delMes(datos, mes), tipo);
  if (l.length < (tipo === 'gasto' ? 1 : 2)) return null;
  return (
    <Seccion titulo={titulo}>
      <Corta lista={l} maximo={5} verMas={`Ver las ${l.length} categorías`} clase={`por-categoria de-${tipo}`}>
        {(c) => (
          <li key={c.categoria} data-color={aspectoDe(datos, tipo, c.categoria).color}>
            <Fila
              ficha={<FichaCategoria tipo={tipo} nombre={c.categoria} />}
              titulo={
                <>
                  <span className="pc-nombre">{c.categoria}</span> <span className="suave">{porciento(c.parte)}</span>
                </>
              }
              monto={<span className="pc-monto">{p.plata(c.monto)}</span>}
              abajo={<Barra parte={c.monto / l[0].monto} />}
              alTocar={() => abrir({ que: 'categoria', tipo, nombre: c.categoria })}
            />
          </li>
        )}
      </Corta>
    </Seccion>
  );
}

const MIRADAS = [
  { valor: 'mes', texto: 'Este mes' },
  { valor: 'meses', texto: 'Seis meses' },
] as const;

function ComoVas() {
  const { datos, hoy, mes } = useFinanzas();
  const [mirada, setMirada] = useState<'mes' | 'meses'>('mes');
  const meses = ultimosMeses(datos, mes);
  // De un mes que no ha llegado, o si no hay nada en los seis, no hay qué comparar.
  if (mes > mesDe(hoy) || meses.every((m) => !m.ingresos && !m.gastos)) return null;
  const hayGastos = [mes, sumarMeses(mes, -1)].some((x) => delMes(datos, x).some((m) => m.tipo === 'gasto'));
  const opciones = mes === mesDe(hoy) ? MIRADAS : ([{ valor: 'mes', texto: 'Ese mes' }, MIRADAS[1]] as const);
  return (
    <Seccion titulo="Cómo vas" clase="como-vas">
      {hayGastos && <Segmento etiqueta="Qué mirar" opciones={opciones} valor={mirada} alCambiar={setMirada} />}
      <div className="aparece" key={mirada}>
        {hayGastos && mirada === 'mes' ? <Linea /> : <Grafica meses={meses} hoy={hoy} />}
      </div>
    </Seccion>
  );
}

function Ultimos() {
  const { datos, hoy, mes, ver } = useFinanzas();
  const l = ordenar([...delMes(datos, mes), ...datos.traslados.filter((t) => t.fecha.startsWith(mes))]);
  if (!l.length) return null;
  return (
    <Seccion titulo="Últimos movimientos" accion={{ texto: 'Ver todos', alTocar: () => ver({}) }}>
      <ul className="filas">
        {l.slice(0, 5).map((r) => (
          <FilaRenglon key={r.id} r={r} cuando={fechaCercana(r.fecha, hoy)} />
        ))}
      </ul>
    </Seccion>
  );
}

/** La primera vez: el marranito duerme hasta que se anota algo. */
function Comienzo({ alTraer }: { alTraer: () => void }) {
  const { abrir } = useFinanzas();
  return (
    <section className="tarjeta comienzo">
      <Marranito parte={0} cara="dormido" />
      <h2>Despierta al marranito</h2>
      <p>Anota tu primer gasto o ingreso y aquí verás cuánto te queda en el mes. Todo se queda en este celular.</p>
      <button type="button" className="boton" onClick={() => abrir({ que: 'anotar' })}>
        Anotar
      </button>
      <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'saldo', cuenta: PRINCIPAL })}>
        Decir cuánta plata tengo hoy
      </button>
      <button type="button" className="enlace" onClick={alTraer}>
        Traer mis datos de Mis Finanzas
      </button>
    </section>
  );
}
