import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { diaCercano, mesEnFrase, sumarMeses } from '../../base/fechas';
import { cuantos, enLista } from '../../base/formato';
import { useDespedir, useGiro } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import Marranito from '../dibujos/Marranito';
import { SIN_FILTRO, useFinanzas } from './contexto';
import { filtrar, porDia, total, esTraslado, type Dia } from './cuentas';
import { seElimino } from './datos';
import FilaRenglon from './FilaRenglon';
import OpcionLista from './piezas/OpcionLista';
import { Vacio } from './piezas/partes';
import { usePasar } from './piezas/pasar';
import SelectorMes from './piezas/SelectorMes';
import { porUso } from './sugerencias';
import type { Movimiento, TipoMovimiento } from './tipos';

/** Cuántos se dibujan. Una búsqueda en varios años puede traer miles. */
const TANDA = 100;
/** Los que alcanzan a verse apenas abre: los demás se dibujan un instante después. */
const PRIMEROS = 14;

export default function Movimientos() {
  const { datos, hoy, mes, alCambiarMes, buscado, buscar } = useFinanzas();
  const p = usePlata();
  const [caben, setCaben] = useState(TANDA);
  const { busqueda, filtro, categoria, cuenta } = buscado;
  // Con algo escrito se busca en todos los meses: casi nunca se sabe en cuál fue.
  const buscando = busqueda.trim() !== '';
  const vistos = useMemo(() => filtrar(datos, buscado, buscando ? '' : mes), [datos, buscado, buscando, mes]);
  const dias = useMemo(() => porDia(vistos), [vistos]);
  const giro = useGiro(mes);
  const pasar = usePasar((hacia) => alCambiarMes(sumarMeses(mes, hacia)));

  const movimientos = vistos.filter((r) => !esTraslado(r)) as Movimiento[];
  const [entraron, salieron] = [total(movimientos, 'ingreso'), total(movimientos, 'gasto')];
  const conFiltros = filtro !== 'todos' || categoria !== '' || cuenta !== '';

  return (
    <>
      <Buscador
        alCambiar={(texto) => {
          setCaben(TANDA);
          buscar({ busqueda: texto });
        }}
      />
      {buscando ? <p className="en-todos aparece">En todos los meses</p> : <SelectorMes />}
      <Filtros />

      {dias.length === 0 ? (
        <section className="tarjeta nada" aria-live="polite">
          {conFiltros || buscando ? (
            <>
              <Vacio>{buscando ? `No hay nada con «${busqueda.trim()}».` : 'Ningún movimiento de este mes coincide.'}</Vacio>
              <button type="button" className="boton boton-suave" onClick={() => buscar(SIN_FILTRO)}>
                Ver todos
              </button>
            </>
          ) : (
            <>
              <Marranito parte={0} cara="dormido" />
              <Vacio>No hay movimientos en {mesEnFrase(mes, hoy)}. Toca «Anotar» para agregar uno.</Vacio>
            </>
          )}
        </section>
      ) : (
        <div className="lista-dias" key={buscando ? '' : mes} data-giro={buscando ? undefined : giro} {...(!buscando && pasar)}>
          <p className="resumen-lista" aria-live="polite">
            {cuantos(vistos.length, 'movimiento', 'movimientos')}
            {(entraron > 0 || salieron > 0) &&
              `: ${enLista([...(entraron ? [`entraron ${p.plata(entraron)}`] : []), ...(salieron ? [`salieron ${p.plata(salieron)}`] : [])])}`}
          </p>
          <Dias dias={dias} caben={caben} />
          {vistos.length > caben && (
            <button type="button" className="boton boton-suave ver-mas" onClick={() => setCaben(caben + TANDA)}>
              Ver más
            </button>
          )}
        </div>
      )}
    </>
  );
}

function Dias({ dias, caben }: { dias: Dia[]; caben: number }) {
  const hasta = useDeferredValue(caben, PRIMEROS);
  return hastaCaber(dias, hasta).map((d) => <UnDia key={d.fecha} d={d} />);
}

function UnDia({ d }: { d: Dia }) {
  const { hoy } = useFinanzas();
  const p = usePlata();
  const yo = useRef<HTMLElement>(null);
  // Si se elimina lo único que tenía, se va el día completo.
  useDespedir(yo, () => d.renglones.every((r) => seElimino(r.id)));
  return (
    <section ref={yo} className="dia">
      <h2>
        <span>
          {diaCercano(d.fecha, hoy)}
          {d.fecha.slice(0, 4) !== hoy.slice(0, 4) && ` de ${d.fecha.slice(0, 4)}`}
        </span>
        {d.neto !== 0 && <span className="suave">{p.conSigno(d.neto)}</span>}
      </h2>
      <div className="tarjeta">
        <ul className="filas">
          {d.renglones.map((r) => (
            <FilaRenglon key={r.id} r={r} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Los primeros días, completos, hasta pasar de `n` renglones. */
function hastaCaber(dias: Dia[], n: number): Dia[] {
  let van = 0;
  return dias.filter((d) => {
    const cabe = van < n;
    van += d.renglones.length;
    return cabe;
  });
}

function Buscador({ alCambiar }: { alCambiar: (texto: string) => void }) {
  const { buscado } = useFinanzas();
  return (
    <div className="buscador">
      <Icono nombre="buscar" tamano={20} />
      <input
        type="text"
        inputMode="search"
        enterKeyHint="search"
        aria-label="Buscar en tus movimientos"
        placeholder="Buscar nota, categoría o monto"
        autoComplete="off"
        value={buscado.busqueda}
        onChange={(e) => alCambiar(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {buscado.busqueda && (
        <button type="button" className="boton-icono" onClick={() => alCambiar('')} aria-label="Borrar la búsqueda">
          <Icono nombre="cerrar" tamano={20} />
        </button>
      )}
    </div>
  );
}

const TIPOS: readonly { valor: TipoMovimiento; texto: string }[] = [
  { valor: 'gasto', texto: 'Gastos' },
  { valor: 'ingreso', texto: 'Ingresos' },
];

/** Todo en un renglón que se corre de lado: así la lista empieza más arriba. */
function Filtros() {
  const { datos, hoy, buscado, buscar } = useFinanzas();
  const { filtro, categoria, cuenta } = buscado;
  const tipos = TIPOS.map((t) => t.valor).filter((t) => filtro === 'todos' || filtro === t);
  // También las que ya se quitaron de la lista, si tienen movimientos.
  const categorias = [...new Set([...tipos.flatMap((t) => porUso(datos, t, hoy)), ...datos.movimientos.filter((m) => tipos.includes(m.tipo)).map((m) => m.categoria)])];
  const deTipo = (t: TipoMovimiento) => datos.categorias[t].includes(categoria) || datos.movimientos.some((m) => m.tipo === t && m.categoria === categoria);
  return (
    <div className="filtros" role="group" aria-label="Qué movimientos ver">
      {(filtro !== 'todos' || categoria || cuenta) && (
        <button type="button" className="opcion opcion-quitar aparece" onClick={() => buscar({ ...SIN_FILTRO, busqueda: buscado.busqueda })} aria-label="Quitar los filtros">
          <Icono nombre="cerrar" tamano={18} />
        </button>
      )}
      {TIPOS.map((t) => (
        <button
          type="button"
          key={t.valor}
          className="opcion"
          aria-pressed={filtro === t.valor}
          onClick={() => buscar(filtro === t.valor ? { filtro: 'todos' } : { filtro: t.valor, categoria: deTipo(t.valor) ? categoria : '' })}
        >
          {t.texto}
        </button>
      ))}
      <OpcionLista
        etiqueta="Categoría"
        icono="etiqueta"
        sinEscoger="Categoría"
        opciones={[{ valor: '', texto: 'Todas las categorías' }, ...categorias.map((c) => ({ valor: c, texto: c }))]}
        valor={categoria}
        alCambiar={(c) => buscar({ categoria: c })}
      />
      {datos.cuentas.length > 1 && (
        <OpcionLista
          etiqueta="Cuenta"
          icono="banco"
          sinEscoger="Cuenta"
          opciones={[{ valor: '', texto: 'Todas las cuentas' }, ...datos.cuentas.map((c) => ({ valor: c.id, texto: c.nombre }))]}
          valor={cuenta}
          alCambiar={(c) => buscar({ cuenta: c })}
        />
      )}
    </div>
  );
}
