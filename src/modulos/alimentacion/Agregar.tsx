import { memo, startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fechaCorta, sumarDias } from '../../base/fechas';
import { cuantos } from '../../base/formato';
import { useALaVista } from '../../base/movimiento';
import { ALIMENTOS, buscar, buscarId, CATEGORIAS, porCategoria, recientes as ultimos, type Grupo } from './base';
import { nuevoRegistro } from './cambios';
import CrearAlimento from './CrearAlimento';
import { metaDe, nutrientesDe, resumenDia } from './cuentas';
import DetalleAlimento from './DetalleAlimento';
import Icono from './Icono';
import { cantidadConPeso, cantidadDe, redondo } from './porciones';
import { COMIDAS, fraseComida, nombreComida, type Alimento, type Comida, type DatosAlimentacion } from './tipos';
import { useCambios } from './useCambios';

interface Props {
  datos: DatosAlimentacion;
  hoy: string;
  fecha: string;
  comida: Comida;
  /** Ya se cerró: se ve mientras sale */
  saliendo: boolean;
  alCambiarComida: (c: Comida) => void;
  alCerrar: () => void;
}

const PROPIOS = 'propios';
/** Los que se ven sin deslizar: los demás se dibujan cuando la pantalla ya entró, para que entre suave. */
const PRIMEROS = 24;

/** Anotar lo que se comió: escoger la comida, buscar y tocar «+». Entra encima del diario. */
export default function Agregar({ datos, hoy, fecha, comida, saliendo, alCambiarComida, alCerrar }: Props) {
  const { agregar, guardarPropio, borrarPropio } = useCambios(datos, hoy);
  const { propios } = datos;
  const [texto, setTexto] = useState('');
  const [elegido, setElegido] = useState<Alimento | null>(null);
  /** El formulario abierto: para crear un alimento ('nuevo') o para cambiar uno propio */
  const [formulario, setFormulario] = useState<Alimento | 'nuevo' | null>(null);
  /** Lo que se ve debajo del buscador: 'todos', 'recientes', 'propios' o una categoría */
  const [filtro, setFiltro] = useState('todos');
  const [entro, setEntro] = useState(false);
  const pantalla = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pantalla.current?.focus({ preventScroll: true });
    const t = window.setTimeout(() => startTransition(() => setEntro(true)), 300);
    return () => window.clearTimeout(t);
  }, []);

  // Para anotar más rápido. El orden se queda quieto mientras se anota: si no, los renglones se moverían bajo el dedo.
  const [usados] = useState(() => ultimos(datos));
  const recientes = useMemo(() => usados.map((a) => buscarId(datos, a.id) ?? a), [usados, datos]);
  const resultados = useMemo(() => buscar([...propios, ...ALIMENTOS], texto), [propios, texto]);
  const grupos = useMemo(() => porCategoria(propios), [propios]);
  const buscando = texto.trim() !== '';

  const filtros = [
    { id: 'todos', nombre: 'Todos' },
    ...(recientes.length ? [{ id: 'recientes', nombre: 'Recientes' }] : []),
    // «Creados por ti» trae todos los propios, tengan o no categoría.
    ...(propios.length ? [{ id: PROPIOS, nombre: 'Creados por ti' }] : []),
    ...grupos.filter((g) => g.categoria).map((g) => ({ id: g.categoria, nombre: g.categoria })),
  ];
  // Si el filtro ya no existe (por ejemplo, se borró el último alimento propio), vuelve a «Todos».
  const actual = filtros.some((f) => f.id === filtro) ? filtro : 'todos';

  const filaComidas = useALaVista(comida);
  const filaFiltros = useALaVista(buscando ? '' : actual);

  const elegirFiltro = (id: string) => {
    setFiltro(id);
    lista.current?.scrollTo({ top: 0 });
  };

  /** El «+» de cada renglón: una porción de una vez. Se pueden tocar varios seguidos. */
  const sumar = (a: Alimento) => {
    const [porcion, cantidad] = a.porciones.length ? [a.porciones[0].nombre, 1] : ['g', 100];
    agregar(nuevoRegistro(a, fecha, comida, porcion, cantidad), { seguidos: true });
  };
  // Siempre las mismas funciones para los renglones: así solo se vuelve a dibujar el que cambió.
  const ultimoSumar = useRef(sumar);
  ultimoSumar.current = sumar;
  const alSumar = useCallback((a: Alimento) => ultimoSumar.current(a), []);

  const filas = (l: readonly Alimento[], decirPropio = true) => (
    <ul>
      {l.map((a) => (
        <Fila key={a.id} a={a} propio={!!a.propio && decirPropio} alAbrir={setElegido} alSumar={alSumar} />
      ))}
    </ul>
  );
  /** Los alimentos de cada categoría, con su título. */
  const secciones = (l: Grupo[], sinCategoria: string, decirPropio = true) => {
    let van = 0;
    return l.flatMap((g) => {
      const caben = entro ? g.alimentos : g.alimentos.slice(0, Math.max(0, PRIMEROS - van));
      van += caben.length;
      if (!caben.length) return [];
      return (
        <section key={g.categoria} aria-label={g.categoria || sinCategoria}>
          <h2>{g.categoria || sinCategoria}</h2>
          {filas(caben, decirPropio)}
        </section>
      );
    });
  };

  const deEstaComida = resumenDia(datos, fecha).comidas.find((c) => c.comida === comida)!;
  const nombre = texto.trim();

  return (
    <div
      className={`av-pantalla-completa ${saliendo ? 'av-saliendo' : ''}`}
      ref={pantalla}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Agregar alimento"
      inert={saliendo}
      aria-hidden={saliendo || undefined}
    >
      <div className="av-agregar-cabeza">
        <div className="av-fila-cabeza">
          <button type="button" className="av-boton-icono" onClick={alCerrar} aria-label="Volver">
            <Icono nombre="atras" />
          </button>
          <h1>
            Agregar {fraseComida(comida)}
            {fecha !== hoy && <small>{fecha === sumarDias(hoy, -1) ? 'De ayer' : `Del ${fechaCorta(fecha, hoy)}`}</small>}
          </h1>
        </div>
        <div className="av-chips" role="radiogroup" aria-label="Comida" ref={filaComidas}>
          {COMIDAS.map((c) => (
            <button
              type="button"
              key={c.id}
              role="radio"
              aria-checked={comida === c.id}
              className={`av-chip ${comida === c.id ? 'av-activa' : ''}`}
              onClick={() => alCambiarComida(c.id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
        <div className="av-buscador">
          <Icono nombre="buscar" tamano={20} />
          <input
            type="search"
            placeholder="Arepa, fríjoles, pollo…"
            aria-label="Buscar un alimento"
            value={texto}
            enterKeyHint="search"
            autoComplete="off"
            onChange={(e) => {
              setTexto(e.target.value);
              lista.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          {texto && (
            <button type="button" className="av-boton-icono av-chico" onClick={() => setTexto('')} aria-label="Borrar la búsqueda">
              <Icono nombre="cerrar" tamano={18} />
            </button>
          )}
        </div>
        {!buscando && (
          <div className="av-filtros" role="radiogroup" aria-label="Qué alimentos ver" ref={filaFiltros}>
            {filtros.map((f) => (
              <button
                type="button"
                key={f.id}
                role="radio"
                aria-checked={actual === f.id}
                className={`av-filtro ${actual === f.id ? 'av-activa' : ''}`}
                onClick={() => elegirFiltro(f.id)}
              >
                {f.nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="av-agregar-lista" ref={lista}>
        {buscando ? (
          resultados.length > 0 ? (
            filas(resultados)
          ) : (
            <div className="av-sin-resultados">
              <p aria-live="polite">No encontramos «{nombre}». Puedes crearlo con los datos de la etiqueta.</p>
            </div>
          )
        ) : actual === 'todos' ? (
          secciones(grupos, 'Creados por ti, sin categoría')
        ) : actual === 'recientes' ? (
          filas(recientes)
        ) : actual === PROPIOS ? (
          secciones(porCategoria(propios, []), 'Sin categoría', false)
        ) : (
          filas(grupos.find((g) => g.categoria === actual)?.alimentos ?? [])
        )}
        <button type="button" className="av-boton-secundario av-crear" onClick={() => setFormulario('nuevo')}>
          <Icono nombre="mas" tamano={20} />
          {buscando ? `Crear «${nombre}»` : 'Crear un alimento'}
        </button>
      </div>

      <footer className="av-agregar-pie">
        <div aria-live="polite">
          <strong>{nombreComida(comida)}</strong>
          <span>
            {deEstaComida.registros.length
              ? `${cuantos(deEstaComida.registros.length, 'alimento', 'alimentos')}, ${redondo(deEstaComida.total.kcal)} kcal`
              : 'Nada todavía'}
          </span>
        </div>
        <button type="button" className="av-boton-principal av-compacto" onClick={alCerrar}>
          Listo
        </button>
      </footer>

      {elegido && (
        <DetalleAlimento
          key={elegido.id}
          alimento={elegido}
          comida={comida}
          metaKcal={metaDe(datos, hoy)?.kcal ?? null}
          alConfirmar={async (porcion, cantidad) => {
            if (await agregar(nuevoRegistro(elegido, fecha, comida, porcion, cantidad))) setElegido(null);
          }}
          alCambiarAlimento={
            elegido.propio &&
            (() => {
              setFormulario(elegido);
              setElegido(null);
            })
          }
          alBorrarAlimento={
            elegido.propio &&
            (async () => {
              if (await borrarPropio(elegido)) setElegido(null);
            })
          }
          alCerrar={() => setElegido(null)}
        />
      )}

      {formulario && (
        <CrearAlimento
          alimento={formulario === 'nuevo' ? undefined : formulario}
          nombreInicial={nombre}
          // Si se estaba viendo una categoría, el alimento nuevo ya viene con ella.
          categoriaInicial={!buscando && CATEGORIAS.includes(actual) ? actual : ''}
          alGuardar={async (a) => {
            const quedo = await guardarPropio(a, () => setElegido((e) => (e?.id === a.id ? null : e)));
            if (!quedo) return;
            // Lo que sigue casi siempre es anotarlo: queda abierto para decir cuánto.
            if (formulario === 'nuevo') setTexto('');
            setFormulario(null);
            setElegido(a);
          }}
          alCerrar={() => {
            // Si no se guardan los cambios, vuelve al detalle de ese alimento.
            if (formulario !== 'nuevo') setElegido(formulario);
            setFormulario(null);
          }}
        />
      )}
    </div>
  );
}

interface PropsFila {
  a: Alimento;
  propio: boolean;
  alAbrir: (a: Alimento) => void;
  alSumar: (a: Alimento) => void;
}

/** Son más de 500: solo se vuelve a dibujar el que cambió. */
const Fila = memo(function Fila({ a, propio, alAbrir, alSumar }: PropsFila) {
  const p = a.porciones[0] ?? { nombre: 'g', gramos: 100 };
  return (
    <li className="av-fila-alimento">
      <button type="button" className="av-fila-alimento-info" onClick={() => alAbrir(a)}>
        <span className="av-fila-alimento-nombre">{a.nombre}</span>
        <span className="av-fila-alimento-detalle">
          {cantidadConPeso(p.nombre, 1, p.gramos)}
          {propio && ', creado por ti'}
        </span>
      </button>
      <span className="av-fila-alimento-kcal">{redondo(nutrientesDe(a, p.gramos).kcal)} kcal</span>
      <button type="button" className="av-boton-rapido" onClick={() => alSumar(a)} aria-label={`Agregar ${cantidadDe(p.nombre, 1, p.gramos)} de ${a.nombre}`}>
        <Icono nombre="mas" tamano={20} />
      </button>
    </li>
  );
});
