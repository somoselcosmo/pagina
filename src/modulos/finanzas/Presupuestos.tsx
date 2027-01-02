import { diasDelMes, mesDe } from '../../base/fechas';
import { porciento } from '../../base/formato';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import Seccion from '../../piezas/Seccion';
import { FichaCategoria } from './categorias';
import { useFinanzas } from './contexto';
import { estadoPresupuesto, presupuestosDelMes, topePorCategorias } from './cuentas';
import { ponerTope } from './cambios';
import { alMes, nombreFijo, proxima } from './fijos';
import { cuandoToca, delMesSeDice, nombreCada } from './frases';
import Barra from './piezas/Barra';
import Grande from './piezas/Grande';
import { BotonNuevo, Corta, Estado, Fila, Vacio } from './piezas/partes';
import SelectorMes from './piezas/SelectorMes';
import { marcha, paraDecir, promedio } from './ritmo';

export default function Presupuestos() {
  return (
    <>
      <SelectorMes />
      <Tope />
      <Limites />
      <Fijos />
    </>
  );
}

/** Qué parte del mes ya pasó, de 0 a 1. Solo sirve en el que va corriendo. */
function usePasado() {
  const { hoy, mes } = useFinanzas();
  return mes === mesDe(hoy) ? Number(hoy.slice(8)) / diasDelMes(mes) : undefined;
}

/** Lo que se dice mientras el mes no tiene tope: un solo camino, y el otro al lado. */
function SinTope() {
  const { datos, mes, abrir, cambiar } = useFinanzas();
  const p = usePlata();
  const suman = Object.values(datos.presupuestos).reduce((t, v) => t + v, 0);
  const suele = promedio(datos, mes);
  return (
    <section className="tarjeta tope">
      <h2>{suman ? 'Ponle un tope al mes' : 'Ponle topes a tu mes'}</h2>
      <p>
        {suman ? (
          <>
            Tus topes por categoría suman <b>{p.plata(suman)}</b>. Si ese es el del mes, el marranito te va mostrando cuánto te queda por día.
          </>
        ) : (
          <>
            Desliza en lo que quieras cuidar: lo que sumen es el tope del mes, y la app te avisa cuando te estés acercando.
            {!!suele && (
              <>
                {' '}
                En promedio gastas <b>{p.plata(paraDecir(suele))}</b> al mes.
              </>
            )}
          </>
        )}
      </p>
      <button type="button" className="boton" onClick={() => (suman ? void cambiar((d) => ponerTope(d, suman), 'Tope guardado') : abrir({ que: 'topes' }))}>
        {suman ? 'Usar esa suma' : 'Poner topes'}
      </button>
      <button type="button" className="enlace otro-tope" onClick={() => abrir({ que: 'tope' })}>
        {suman ? 'Escribir otro' : 'Prefiero uno solo para todo'}
      </button>
    </section>
  );
}

/** Lo máximo que se quiere gastar en todo el mes. */
function Tope() {
  const { datos, hoy, mes, abrir } = useFinanzas();
  const p = usePlata();
  const pasado = usePasado();
  const { tope } = datos;
  if (!tope) return <SinTope />;
  const { gastos: todos, fueraDelTope, queda } = marcha(datos, mes, hoy);
  const gastos = todos - fueraDelTope;
  const seDice = delMesSeDice(mes, hoy);
  const estado = estadoPresupuesto(gastos, tope);
  const va = gastos / tope;
  const rapido = pasado !== undefined && va > pasado + 0.05;
  return (
    <section className="tarjeta tope" aria-label="Tope del mes">
      <div className="seccion-cabeza">
        <h2>Tope del mes</h2>
        <button type="button" className="enlace" onClick={() => abrir({ que: 'tope' })}>
          Cambiar
        </button>
      </div>
      <div>
        <p className="suave">{queda < 0 ? seDice.pasado : seDice.quedan}</p>
        <Grande valor={Math.abs(queda)} tope="2.25rem" />
      </div>
      <Barra parte={va} tono={estado} marca={pasado} />
      <p className="suave">
        {seDice.gastado} <b>{p.plata(gastos)}</b> de {p.plata(tope)}.{topePorCategorias(datos) && ' Es la suma de tus topes: lo que no tiene tope no cuenta.'}
      </p>
      {estado !== 'pasado' && pasado !== undefined && (
        <Estado estado={rapido || estado === 'cerca' ? 'cerca' : 'bien'}>
          {rapido
            ? `Vas más rápido que el mes: ha pasado el ${porciento(pasado)} y gastaste el ${porciento(va)}.`
            : `Vas al paso del mes: ha pasado el ${porciento(pasado)} y gastaste el ${porciento(va)}.`}
        </Estado>
      )}
    </section>
  );
}

function Limites() {
  const { datos, hoy, mes, abrir } = useFinanzas();
  const p = usePlata();
  const pasado = usePasado();
  const seDice = delMesSeDice(mes, hoy);
  const { total, conLimite, sinLimite } = presupuestosDelMes(datos, mes);
  const detalle = (nombre: string) => abrir({ que: 'categoria', tipo: 'gasto', nombre });
  const sueltas = sinLimite.sort((a, b) => b.gastado - a.gastado);
  // Sin ninguno, ya lo dice la tarjeta de arriba.
  if (!total && !datos.tope) return null;
  return (
    <Seccion titulo="Topes por categoría" accion={total ? { texto: 'Ajustar', alTocar: () => abrir({ que: 'topes' }) } : undefined}>
      {total ? (
        <>
          <p className="total-limites">
            Entre todos, <b>{p.plata(total.gastado)}</b> de {p.plata(total.limite)}.{datos.tope > 0 && total.limite > datos.tope && ' Suman más que el tope del mes.'}
          </p>
          <ul className="filas limites">
            {conLimite.map((x) => (
              <li key={x.categoria}>
                <button type="button" className="fila" onClick={() => detalle(x.categoria)}>
                  <FichaCategoria tipo="gasto" nombre={x.categoria} />
                  <span className="fila-texto">
                    <span className="fila-titulo limite-nombre">{x.categoria}</span>
                  </span>
                  <span className="fila-monto">{p.plata(x.gastado)}</span>
                  <Barra parte={x.gastado / x.limite} tono={x.estado} marca={pasado} />
                  <span className="limite-pie">
                    <Estado estado={x.estado}>{x.queda >= 0 ? `${seDice.sobran} ${p.plata(x.queda)}` : `${seDice.pasado} ${p.plata(-x.queda)}`}</Estado>
                    <span className="suave">de {p.plata(x.limite)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {pasado !== undefined && <p className="ayuda">La rayita muestra por dónde va el mes. Si la barra la pasó, vas gastando rápido.</p>}
        </>
      ) : (
        <>
          <p className="vacio">Ponle un tope a lo que más te gasta, y la app te avisa cuando te estés acercando.</p>
          <button type="button" className="boton boton-suave" onClick={() => abrir({ que: 'topes' })}>
            Poner topes
          </button>
        </>
      )}
      {total && sueltas.length > 0 && (
        <div>
          <h3>Sin tope</h3>
          <Corta lista={sueltas} maximo={3} verMas={`Ver las ${sueltas.length}`} clase="sin-limite">
            {(c) => (
              <li key={c.categoria} className="con-boton">
                <Fila
                  ficha={<FichaCategoria tipo="gasto" nombre={c.categoria} />}
                  titulo={c.categoria}
                  monto={c.gastado > 0 ? p.plata(c.gastado) : undefined}
                  alTocar={() => detalle(c.categoria)}
                />
                <button type="button" className="boton-mas" onClick={() => abrir({ que: 'limite', categoria: c.categoria })} aria-label={`Poner tope a ${c.categoria}`}>
                  <Icono nombre="mas" tamano={22} grosor={2.4} />
                </button>
              </li>
            )}
          </Corta>
        </div>
      )}
    </Seccion>
  );
}

/** Lo que se paga o entra cada tanto. */
function Fijos() {
  const { datos, hoy, abrir } = useFinanzas();
  const p = usePlata();
  const cuando = (f: (typeof datos.fijos)[number]) => proxima(datos, f, hoy) || '9999';
  const l = datos.fijos.map((f) => ({ f, toca: cuando(f) })).sort((a, b) => (a.toca < b.toca ? -1 : a.toca > b.toca ? 1 : 0));
  const suman = (tipo: 'gasto' | 'ingreso') => l.reduce((t, { f, toca }) => (f.tipo === tipo && toca !== '9999' ? t + alMes(f) : t), 0);
  const [salen, entran] = [suman('gasto'), suman('ingreso')];
  return (
    <Seccion titulo="Pagos fijos">
      {l.length === 0 ? (
        <Vacio>El arriendo, el internet, el salario: lo que se repite. La app te lo recuerda cuando toca y lo anotas con un toque.</Vacio>
      ) : (
        <>
          {salen + entran > 0 && (
            <p className="total-limites">
              En un mes normal{' '}
              {salen > 0 && (
                <>
                  salen <b>{p.plata(salen)}</b>
                </>
              )}
              {salen > 0 && entran > 0 && ' y '}
              {entran > 0 && (
                <>
                  entran <b>{p.plata(entran)}</b>
                </>
              )}
              .
            </p>
          )}
          <ul className="filas">
            {l.map(({ f, toca }) => (
              <li key={f.id}>
                <Fila
                  ficha={<FichaCategoria tipo={f.tipo} nombre={f.categoria} />}
                  titulo={nombreFijo(f)}
                  nota={toca === '9999' ? 'Ya terminó' : `${nombreCada(f.cada)}. ${cuandoToca(toca, hoy)}`}
                  monto={p.conSigno(f.tipo === 'ingreso' ? f.monto : -f.monto)}
                  tonoMonto={f.tipo === 'ingreso' ? 'entro' : undefined}
                  alTocar={() => abrir({ que: 'fijo', id: f.id })}
                />
              </li>
            ))}
          </ul>
        </>
      )}
      <BotonNuevo alTocar={() => abrir({ que: 'fijo' })}>Nuevo pago fijo</BotonNuevo>
    </Seccion>
  );
}
