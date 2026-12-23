import { useMemo, useRef, useState } from 'react';
import { CATEGORIAS, CREADOS_POR_TI } from '../datos/alimentos';
import { entero } from '../lib/formato';
import { agrupar, buscar, COMIDAS, crearRegistro, nombreComida, nutrientesDe, SIN_CATEGORIA, sumar } from '../lib/nutricion';
import { useCapa } from '../lib/useCapa';
import type { Alimento, Comida, Registro } from '../lib/tipos';
import DetalleAlimento from './DetalleAlimento';
import CrearAlimento from './CrearAlimento';
import Icono from './Icono';
import { useAviso, vibrar } from './aviso';

interface Props {
  alimentos: Alimento[];
  registros: Registro[];
  fecha: string;
  metaKcal: number;
  comidaInicial: Comida;
  alAgregar: (r: Registro) => void;
  alQuitar: (ids: string[]) => void;
  /** Guarda un alimento propio, nuevo o cambiado */
  alGuardarAlimento: (a: Alimento) => void;
  alBorrarAlimento: (a: Alimento) => void;
  alCerrar: () => void;
}

export default function Agregar(props: Props) {
  const { alimentos, registros, fecha, metaKcal, comidaInicial, alAgregar, alQuitar, alGuardarAlimento, alBorrarAlimento, alCerrar } = props;
  const avisar = useAviso();
  const [comida, setComida] = useState<Comida>(comidaInicial);
  const [texto, setTexto] = useState('');
  const [elegido, setElegido] = useState<Alimento | null>(null);
  /** Formulario abierto: para crear un alimento ('nuevo') o para cambiar uno propio */
  const [formulario, setFormulario] = useState<Alimento | 'nuevo' | null>(null);
  /** Qué se ve debajo del buscador: 'todos', 'recientes' o el nombre de un grupo. */
  const [filtro, setFiltro] = useState('todos');
  const listaRef = useRef<HTMLDivElement>(null);
  useCapa(true, alCerrar);

  // Los últimos alimentos usados (sin repetir), para registrar más rápido.
  const recientes = useMemo(() => {
    const vistos = new Set<string>();
    const lista: Alimento[] = [];
    for (let i = registros.length - 1; i >= 0 && lista.length < 15; i--) {
      const id = registros[i].alimentoId;
      if (vistos.has(id)) continue;
      vistos.add(id);
      const a = alimentos.find((x) => x.id === id);
      if (a) lista.push(a);
    }
    return lista;
  }, [registros, alimentos]);

  const resultados = useMemo(() => buscar(alimentos, texto), [alimentos, texto]);
  const buscando = texto.trim().length > 0;

  // Los alimentos propios con categoría salen en su grupo, de primeros.
  const grupos = useMemo(() => agrupar(alimentos), [alimentos]);
  const propios = useMemo(() => agrupar(alimentos.filter((a) => a.propio)), [alimentos]);

  const filtros = [
    { id: 'todos', nombre: 'Todos' },
    ...(recientes.length > 0 ? [{ id: 'recientes', nombre: 'Recientes' }] : []),
    // «Creados por ti» trae todos los propios, tengan o no categoría.
    ...(propios.length > 0 ? [{ id: CREADOS_POR_TI, nombre: CREADOS_POR_TI }] : []),
    ...grupos.filter(([g]) => g !== CREADOS_POR_TI).map(([g]) => ({ id: g, nombre: g })),
  ];
  // Si el filtro ya no existe (por ejemplo, borraste tu último alimento propio), vuelve a «Todos».
  const filtroActual = filtros.some((f) => f.id === filtro) ? filtro : 'todos';

  const elegirFiltro = (id: string, boton: HTMLElement) => {
    setFiltro(id);
    listaRef.current?.scrollTo({ top: 0 });
    boton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  };

  const enEstaComida = registros.filter((r) => r.fecha === fecha && r.comida === comida);
  const totalComida = sumar(enEstaComida).kcal;
  const nombre = nombreComida(comida);

  const agregar = (a: Alimento, porcion: string, cantidad: number) => {
    const r = crearRegistro(a, fecha, comida, porcion, cantidad);
    alAgregar(r);
    vibrar();
    avisar({ texto: `${a.nombre}: agregado ${nombre.conArticulo}`, deshacer: () => alQuitar([r.id]) });
  };

  const fila = (a: Alimento, decirPropio = true) => {
    const p = a.porciones[0];
    return (
      <li key={a.id} className="fila-alimento">
        <button className="fila-alimento-info" onClick={() => setElegido(a)}>
          <span className="fila-alimento-nombre">{a.nombre}</span>
          <span className="fila-alimento-detalle">
            1 {p.nombre} ({p.gramos} g){a.propio && decirPropio ? ', creado por ti' : ''}
          </span>
        </button>
        <span className="fila-alimento-kcal">{entero(nutrientesDe(a, p.gramos).kcal)} kcal</span>
        <button className="boton-rapido" onClick={() => agregar(a, p.nombre, 1)} aria-label={`Agregar 1 ${p.nombre} de ${a.nombre}`}>
          <Icono nombre="mas" tamano={20} />
        </button>
      </li>
    );
  };

  /** Los alimentos de cada categoría, con su título. */
  const secciones = (lista: typeof grupos, tituloSinCategoria: string, decirPropio = true) =>
    lista.map(([categoria, deEsta]) => (
      <section key={categoria}>
        <h2>{categoria === CREADOS_POR_TI ? tituloSinCategoria : categoria}</h2>
        <ul>{deEsta.map((a) => fila(a, decirPropio))}</ul>
      </section>
    ));

  return (
    <div className="pantalla-completa" role="dialog" aria-modal="true" aria-label="Agregar alimento">
      <div className="agregar-cabeza">
        <div className="fila-cabeza">
          <button className="boton-icono" onClick={alCerrar} aria-label="Volver">
            <Icono nombre="atras" />
          </button>
          <h1>Agregar {nombre.conArticulo}</h1>
        </div>
        <div className="chips" role="radiogroup" aria-label="Comida">
          {COMIDAS.map((c) => (
            <button
              key={c.id}
              role="radio"
              aria-checked={comida === c.id}
              className={`chip ${comida === c.id ? 'activa' : ''}`}
              onClick={() => setComida(c.id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
        <div className="buscador">
          <Icono nombre="buscar" tamano={20} />
          <input
            type="search"
            placeholder="Arepa, frijoles, pollo…"
            aria-label="Buscar alimento"
            value={texto}
            enterKeyHint="search"
            autoComplete="off"
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          />
          {texto && (
            <button className="boton-icono chico" onClick={() => setTexto('')} aria-label="Borrar búsqueda">
              <Icono nombre="cerrar" tamano={18} />
            </button>
          )}
        </div>
        {!buscando && (
          <div className="filtros" role="radiogroup" aria-label="Mostrar">
            {filtros.map((f) => (
              <button
                key={f.id}
                role="radio"
                aria-checked={filtroActual === f.id}
                className={`filtro ${filtroActual === f.id ? 'activa' : ''}`}
                onClick={(e) => elegirFiltro(f.id, e.currentTarget)}
              >
                {f.nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="agregar-lista" ref={listaRef}>
        {buscando ? (
          resultados.length > 0 ? (
            <ul>{resultados.map((a) => fila(a))}</ul>
          ) : (
            <div className="sin-resultados">
              <p>
                No encontramos «{texto.trim()}». Puedes crearlo con los datos de la etiqueta.
              </p>
            </div>
          )
        ) : filtroActual === 'todos' ? (
          secciones(grupos, 'Creados por ti, sin categoría')
        ) : filtroActual === 'recientes' ? (
          <ul>{recientes.map((a) => fila(a))}</ul>
        ) : filtroActual === CREADOS_POR_TI ? (
          secciones(propios, SIN_CATEGORIA, false)
        ) : (
          <ul>{(grupos.find(([g]) => g === filtroActual)?.[1] ?? []).map((a) => fila(a))}</ul>
        )}
        <button className="boton-secundario crear" onClick={() => setFormulario('nuevo')}>
          <Icono nombre="mas" tamano={20} />
          {buscando ? `Crear «${texto.trim()}»` : 'Crear un alimento'}
        </button>
      </div>

      <footer className="agregar-pie">
        <div>
          <strong>{nombre.nombre}</strong>
          <span>
            {enEstaComida.length === 0
              ? 'Nada todavía'
              : `${enEstaComida.length} ${enEstaComida.length === 1 ? 'alimento' : 'alimentos'}, ${entero(totalComida)} kcal`}
          </span>
        </div>
        <button className="boton-principal compacto" onClick={alCerrar}>
          Listo
        </button>
      </footer>

      {elegido && (
        <DetalleAlimento
          alimento={elegido}
          comida={comida}
          metaKcal={metaKcal}
          alConfirmar={(porcion, cantidad) => {
            agregar(elegido, porcion, cantidad);
            setElegido(null);
          }}
          alCambiarAlimento={
            elegido.propio
              ? () => {
                  setFormulario(elegido);
                  setElegido(null);
                }
              : undefined
          }
          alBorrarAlimento={
            elegido.propio
              ? () => {
                  alBorrarAlimento(elegido);
                  setElegido(null);
                }
              : undefined
          }
          alCerrar={() => setElegido(null)}
        />
      )}

      {formulario && (
        <CrearAlimento
          alimento={formulario === 'nuevo' ? undefined : formulario}
          nombreInicial={texto.trim()}
          // Si estabas viendo una categoría, el alimento nuevo ya viene con ella.
          categoriaInicial={!buscando && CATEGORIAS.includes(filtroActual) ? filtroActual : undefined}
          alGuardar={(a) => {
            alGuardarAlimento(a);
            if (formulario === 'nuevo') setTexto('');
            setFormulario(null);
            setElegido(a);
          }}
          alCerrar={() => {
            // Si no guardas los cambios, vuelves al detalle de ese alimento.
            if (formulario !== 'nuevo') setElegido(formulario);
            setFormulario(null);
          }}
        />
      )}
    </div>
  );
}
