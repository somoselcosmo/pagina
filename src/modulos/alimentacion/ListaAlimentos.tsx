import { memo, useMemo, useRef, useState, type ReactNode } from 'react';
import Icono from '../../piezas/Icono';
import { ALIMENTOS, buscar, buscarId, porCategoria, recientes } from './base';
import { nutrientesDe } from './cuentas';
import { cantidadConPeso, cantidadDe, redondo } from './porciones';
import type { Alimento, DatosAlimentacion } from './tipos';

/** 'todos', 'recientes', 'propios' o el nombre de una categoría */
export type FiltroAlimentos = string;

/** Cuántos recientes salen de primeros en «Todos», antes de las categorías. */
const RECIENTES_ARRIBA = 5;

interface Props {
  datos: DatosAlimentacion;
  busqueda: string;
  alBuscar: (t: string) => void;
  filtro: FiltroAlimentos;
  alFiltrar: (f: FiltroAlimentos) => void;
  alAbrir: (a: Alimento) => void;
  /** Lo que hace el «+» de cada alimento. Sin esto, la lista es solo para mirar. */
  alSumar?: (a: Alimento) => void;
  alCrear: (nombre: string) => void;
  /** Encima del buscador. Se esconde mientras se escribe. */
  arriba?: ReactNode;
  /** Antes de la lista */
  children?: ReactNode;
}

/** Los alimentos: buscarlos, filtrarlos y tocarlos. */
export default function ListaAlimentos({ datos, busqueda, alBuscar, filtro, alFiltrar, alAbrir, alSumar, alCrear, arriba, children }: Props) {
  const lista = useRef<HTMLElement>(null);
  const { propios } = datos;
  // El orden se queda quieto mientras se anota: si no, los renglones se moverían bajo el dedo.
  const [idsRecientes] = useState(() => recientes(datos));
  const ultimos = useMemo(() => idsRecientes.map((a) => buscarId(datos, a.id) ?? a), [idsRecientes, datos]);
  const grupos = useMemo(() => porCategoria(propios), [propios]);
  const encontrados = useMemo(() => buscar([...propios, ...ALIMENTOS], busqueda), [propios, busqueda]);
  const buscando = busqueda.trim() !== '';

  const filtros = [
    { id: 'todos', texto: 'Todos' },
    ...(ultimos.length ? [{ id: 'recientes', texto: 'Recientes' }] : []),
    ...(propios.length ? [{ id: 'propios', texto: 'Creados por ti' }] : []),
    ...grupos.filter((g) => g.categoria).map((g) => ({ id: g.categoria, texto: g.categoria })),
  ];
  // Si se borra el último alimento propio, ese filtro ya no existe.
  const actual = filtros.some((f) => f.id === filtro) ? filtro : 'todos';

  const filas = (l: readonly Alimento[], decirPropio = true) => (
    <ul className="filas">
      {l.map((a) => (
        <FilaAlimento key={a.id} a={a} nota={a.propio && decirPropio ? 'creado por ti' : ''} alAbrir={alAbrir} alSumar={alSumar} />
      ))}
    </ul>
  );
  const seccion = (titulo: string, l: readonly Alimento[], decirPropio = true) => (
    <section key={titulo} className="panel grupo-alimentos" aria-label={titulo}>
      <h2>{titulo}</h2>
      {filas(l, decirPropio)}
    </section>
  );

  return (
    <>
      <div className="zona-buscar">
        {arriba && <div className="sin-teclado">{arriba}</div>}
        <div className="buscador">
          <Icono nombre="buscar" tamano={20} />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            aria-label="Buscar un alimento"
            placeholder="Arepa, fríjoles, pollo…"
            autoComplete="off"
            value={busqueda}
            onChange={(e) => {
              alBuscar(e.target.value);
              lista.current?.scrollTo(0, 0);
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {busqueda && (
            <button type="button" className="boton-icono" onClick={() => alBuscar('')} aria-label="Borrar la búsqueda">
              <Icono nombre="cerrar" tamano={20} />
            </button>
          )}
        </div>
        {!buscando && (
          <div className="filtros" role="group" aria-label="Qué alimentos ver">
            {filtros.map((f) => (
              <button
                type="button"
                key={f.id}
                className="opcion"
                aria-pressed={f.id === actual}
                onClick={(e) => {
                  alFiltrar(f.id);
                  lista.current?.scrollTo(0, 0);
                  e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' });
                }}
              >
                {f.texto}
              </button>
            ))}
          </div>
        )}
      </div>

      <main className="contenido modulo-alimentacion" ref={lista}>
        {!buscando && children}
        {buscando ? (
          encontrados.length > 0 && <section className="panel grupo-alimentos" aria-label="Resultados">{filas(encontrados)}</section>
        ) : actual === 'todos' ? (
          <>
            {alSumar && ultimos.length > 0 && seccion('Recientes', ultimos.slice(0, RECIENTES_ARRIBA))}
            {grupos.map((g) => seccion(g.categoria || 'Creados por ti', g.alimentos, g.categoria !== ''))}
          </>
        ) : actual === 'recientes' ? (
          seccion('Recientes', ultimos)
        ) : actual === 'propios' ? (
          porCategoria(propios, []).map((g) => seccion(g.categoria || 'Sin categoría', g.alimentos, false))
        ) : (
          seccion(actual, grupos.find((g) => g.categoria === actual)!.alimentos)
        )}
        <section className="panel" aria-label="Crear un alimento">
          {buscando && encontrados.length === 0 ? (
            <p aria-live="polite">No encontramos «{busqueda.trim()}». Puedes crearlo con los datos de la etiqueta.</p>
          ) : (
            <p className="suave">¿No está el que buscas? Créalo con los datos de la etiqueta.</p>
          )}
          <button type="button" className="boton boton-suave" onClick={() => alCrear(busqueda.trim())}>
            <Icono nombre="mas" tamano={20} /> {buscando ? `Crear «${busqueda.trim()}»` : 'Crear un alimento'}
          </button>
        </section>
      </main>
    </>
  );
}

interface PropsFila {
  a: Alimento;
  nota: string;
  alAbrir: (a: Alimento) => void;
  alSumar?: (a: Alimento) => void;
}

/** Son más de 500: solo se vuelve a dibujar el que cambió. */
const FilaAlimento = memo(function FilaAlimento({ a, nota, alAbrir, alSumar }: PropsFila) {
  const porcion = a.porciones[0] ?? { nombre: 'g', gramos: 100 };
  return (
    <li className="fila-alimento">
      <button type="button" className="fila" onClick={() => alAbrir(a)}>
        <span className="fila-texto">
          <span className="fila-titulo">{a.nombre}</span>
          <span className="fila-nota">
            {cantidadConPeso(porcion.nombre, 1, porcion.gramos)}
            {nota && `, ${nota}`}
          </span>
        </span>
        <span className="fila-monto">
          {redondo(nutrientesDe(a, porcion.gramos).kcal)} <small>kcal</small>
        </span>
      </button>
      {alSumar && (
        <button type="button" className="boton-mas" onClick={() => alSumar(a)} aria-label={`Agregar ${cantidadDe(porcion.nombre, 1, porcion.gramos)} de ${a.nombre}`}>
          <Icono nombre="mas" tamano={22} />
        </button>
      )}
    </li>
  );
});
