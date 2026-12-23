import type { CSSProperties } from 'react';
import { fechaCercana, mesEnFrase } from '../../base/fechas';
import { conSigno, dinero, porciento } from '../../base/formato';
import Cifra from '../../piezas/Cifra';
import Contando from '../../piezas/Contando';
import Icono from '../../piezas/Icono';
import SelectorMes from '../../piezas/SelectorMes';
import { delMes, gastosPorCategoria, ordenar, presupuestosDelMes, resumenMes, saldo, ultimosMeses } from './cuentas';
import Estado from './Estado';
import Grafica from './Grafica';
import type { Abrir } from './hojas';
import { estaVacio } from './leer';
import FilaMovimiento from './Movimiento';
import type { DatosFinanzas } from './tipos';

interface Props {
  datos: DatosFinanzas;
  hoy: string;
  mes: string;
  alCambiarMes: (mes: string) => void;
  abrir: Abrir;
  alVer: (vista: 'movimientos' | 'presupuestos') => void;
  alVerCategoria: (categoria: string) => void;
  alTraer: () => void;
  /** El movimiento que se acaba de guardar */
  recien: string;
}

export default function Resumen({ datos, hoy, mes, alCambiarMes, abrir, alVer, alVerCategoria, alTraer, recien }: Props) {
  const movs = delMes(datos, mes);
  const r = resumenMes(datos, mes);
  const mayor = Math.max(r.ingresos, r.gastos, 1);
  const categorias = gastosPorCategoria(movs);
  const alertas = presupuestosDelMes(datos, mes).conLimite.filter((p) => p.estado !== 'bien');
  const nombre = mesEnFrase(mes, hoy);
  const disponible = saldo(datos);
  const parte = (color: 'entro' | 'salio', monto: number) => ({ '--color': `var(--${color})`, '--parte': `${(monto / mayor) * 100}%` }) as CSSProperties;

  return (
    <>
      <section className="franja" aria-label="Saldo">
        <p>Saldo disponible</p>
        <Cifra texto={dinero(disponible)}>
          <Contando valor={disponible} formato={dinero} />
        </Cifra>
      </section>
      <div className="cenefa" aria-hidden="true" />

      {estaVacio(datos) ? (
        <section className="panel bienvenida">
          <h2>Anota tu primer gasto o ingreso</h2>
          <p>Con el primero ya se empieza a mover tu saldo. Lo que escribas se queda en este celular.</p>
          <button type="button" className="boton" onClick={() => abrir({ que: 'anotar' })}>
            Anotar
          </button>
          <button type="button" className="boton boton-suave" onClick={alTraer}>
            Traer mis datos de Mis Finanzas
          </button>
        </section>
      ) : (
        <>
          <section className="panel" aria-label="Cuentas del mes">
            <SelectorMes mes={mes} hoy={hoy} alCambiar={alCambiarMes} />
            <dl className="cuentas-mes">
              <div className="con-barra" style={parte('entro', r.ingresos)}>
                <dt>Ingresos del mes</dt>
                <dd>{dinero(r.ingresos)}</dd>
              </div>
              <div className="con-barra" style={parte('salio', r.gastos)}>
                <dt>Gastos del mes</dt>
                <dd>{dinero(r.gastos)}</dd>
              </div>
              <div className="balance">
                <dt>Balance del mes</dt>
                <dd>{conSigno(r.balance)}</dd>
              </div>
            </dl>
          </section>

          {alertas.length > 0 && (
            <section className="panel">
              <div className="panel-cabeza">
                <h2>Ojo con estos límites</h2>
                <button type="button" className="enlace" onClick={() => alVer('presupuestos')}>
                  Ver presupuestos
                </button>
              </div>
              <ul className="alertas">
                {alertas.map((p) => (
                  <li key={p.categoria}>
                    <span>
                      <strong>{p.categoria}</strong> <span className="suave">{porciento(p.gastado / p.limite)}</span>
                    </span>
                    <Estado estado={p.estado} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="panel">
            <h2>Gastos por categoría</h2>
            {categorias.length === 0 ? (
              <p className="vacio">No hay gastos en {nombre}.</p>
            ) : (
              <>
                <p className="suave">Toca una para ver sus movimientos.</p>
                <ul className="por-categoria">
                  {categorias.map((c) => (
                    <li key={c.categoria}>
                      <button type="button" onClick={() => alVerCategoria(c.categoria)}>
                        <span className="pc-nombre">
                          {c.categoria} <span className="suave">{porciento(c.parte)}</span>
                        </span>
                        <span className="pc-monto">{dinero(c.monto)}</span>
                        <span className="pc-barra" aria-hidden="true">
                          <i className="muestra-salio" style={{ width: `${(c.monto / categorias[0].monto) * 100}%` }} />
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="panel">
            <h2>Últimos seis meses</h2>
            <Grafica meses={ultimosMeses(datos, mes)} hoy={hoy} />
          </section>

          <section className="panel">
            <div className="panel-cabeza">
              <h2>Últimos movimientos</h2>
              {movs.length > 0 && (
                <button type="button" className="enlace" onClick={() => alVer('movimientos')}>
                  Ver todos
                </button>
              )}
            </div>
            {movs.length === 0 ? (
              <p className="vacio">
                <Icono nombre="movimientos" tamano={20} /> No hay movimientos en {nombre}.
              </p>
            ) : (
              <ul className="filas">
                {ordenar(movs)
                  .slice(0, 5)
                  .map((m) => (
                    <FilaMovimiento key={m.id} m={m} nueva={m.id === recien} cuando={fechaCercana(m.fecha, hoy)} alTocar={() => abrir({ que: 'movimiento', id: m.id })} />
                  ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
