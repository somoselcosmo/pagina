import { diaCercano, mesEnFrase } from '../../base/fechas';
import { conSigno, cuantos, dinero, enLista } from '../../base/formato';
import Icono from '../../piezas/Icono';
import Segmento from '../../piezas/Segmento';
import SelectorMes from '../../piezas/SelectorMes';
import { delMes, filtrar, porDia, total, type Filtro } from './cuentas';
import type { Abrir } from './hojas';
import FilaMovimiento from './Movimiento';
import type { DatosFinanzas } from './tipos';

interface Props {
  datos: DatosFinanzas;
  hoy: string;
  mes: string;
  alCambiarMes: (mes: string) => void;
  filtro: Filtro;
  alFiltrar: (f: Filtro) => void;
  busqueda: string;
  alBuscar: (t: string) => void;
  abrir: Abrir;
  /** El movimiento que se acaba de guardar */
  recien: string;
}

const FILTROS = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'gasto', texto: 'Gastos' },
  { valor: 'ingreso', texto: 'Ingresos' },
] as const;

export default function Movimientos({ datos, hoy, mes, alCambiarMes, filtro, alFiltrar, busqueda, alBuscar, abrir, recien }: Props) {
  const todos = delMes(datos, mes);
  const vistos = filtrar(todos, filtro, busqueda);
  const ingresos = total(vistos, 'ingreso');
  const gastos = total(vistos, 'gasto');

  return (
    <>
      <section className="panel" aria-label="Mes y filtros">
        <SelectorMes mes={mes} hoy={hoy} alCambiar={alCambiarMes} />
        <Segmento etiqueta="Qué movimientos ver" opciones={FILTROS} valor={filtro} alCambiar={alFiltrar} />
        <div className="buscador">
          <Icono nombre="buscar" tamano={20} />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            aria-label="Buscar en este mes"
            placeholder="Buscar categoría o nota"
            autoComplete="off"
            value={busqueda}
            onChange={(e) => alBuscar(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {busqueda && (
            <button type="button" className="boton-icono" onClick={() => alBuscar('')} aria-label="Borrar la búsqueda">
              <Icono nombre="cerrar" tamano={20} />
            </button>
          )}
        </div>
      </section>

      {vistos.length === 0 ? (
        <section className="panel">
          {todos.length === 0 ? (
            <p className="vacio">No hay movimientos en {mesEnFrase(mes, hoy)}. Toca «Anotar» para agregar uno.</p>
          ) : (
            <>
              <p className="vacio">Ningún movimiento de este mes coincide.</p>
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => {
                  alFiltrar('todos');
                  alBuscar('');
                }}
              >
                Ver todos
              </button>
            </>
          )}
        </section>
      ) : (
        <section className="panel" aria-label="Movimientos">
          <p className="resumen-lista" aria-live="polite">
            {cuantos(vistos.length, 'movimiento', 'movimientos')}:{' '}
            {enLista([...(ingresos ? [`entraron ${dinero(ingresos)}`] : []), ...(gastos ? [`salieron ${dinero(gastos)}`] : [])])}
          </p>
          {porDia(vistos).map((d) => (
            <div key={d.fecha} className="dia">
              <h2>
                <span>{diaCercano(d.fecha, hoy)}</span>
                <span className="suave">{conSigno(d.neto)}</span>
              </h2>
              <ul className="filas">
                {d.movimientos.map((m) => (
                  <FilaMovimiento key={m.id} m={m} nueva={m.id === recien} alTocar={() => abrir({ que: 'movimiento', id: m.id })} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
