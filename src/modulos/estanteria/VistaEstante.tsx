import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { cuantos } from '../../base/formato';
import Icono from '../../piezas/Icono';
import Librito from '../dibujos/Librito';
import { CLASES } from './clases';
import { useEstanteria } from './contexto';
import { Cinta, Lomo, Tapa } from './Cosas';
import { enLugar, laDeAhora, parteDe, sale, SIN_FILTRO, terminadas } from './cuentas';
import { Propio } from './iconos';
import { DE_A, deATres, deFrente, enRepisas, TAPAS } from './medidas';
import { comoSeLee, dondeVa, loQueDice } from './textos';
import { CLASE_IDS, type Cosa } from './tipos';
import { useMudanza } from './useMudanza';

/** Los que se ofrecen de la pila cuando se busca algo que está allá. */
const DE_LA_PILA = 4;

/** Lo que se lee y se ve ahora, arriba; después lo que se acabó, por año; y abajo, la caja de lo que se dejó. */
export default function VistaEstante() {
  const { datos, hoy, alSalir, abrir, llega, filtro, setFiltro } = useEstanteria();
  const { cosas } = datos;
  const [buscando, setBuscando] = useState(!!filtro.busca);
  const rueda = useRef<HTMLElement>(null);
  const mueble = useRef<HTMLDivElement>(null);
  const cabe = useAncho(mueble);
  useMudanza(mueble, datos, llega);

  const vacia = !cosas.length;
  const [voy, caja] = [enLugar(cosas, 'voy'), enLugar(cosas, 'caja')];
  const repisas = enRepisas(terminadas(cosas), cabe);
  const clases = CLASE_IDS.filter((c) => cosas.some((x) => x.clase === c && x.en !== 'pila'));
  const filtra = !!(filtro.clase || filtro.busca.trim());

  // Lo primero que sale al buscar se trae a la vista.
  useEffect(() => {
    if (filtra) mueble.current?.querySelector('.e-cosa:not([data-fuera])')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [filtra, filtro]);

  const dice = loQueDice(cosas, hoy);
  const ahora = laDeAhora(cosas);
  const cerrarBuscador = () => {
    setBuscando(false);
    setFiltro({ ...filtro, busca: '' });
  };
  const fila = (l: readonly Cosa[], tope?: number) =>
    l.map((x, i) => <EnRepisa key={x.id} x={x} fuera={!sale(x, filtro)} tope={tope} recostada={!!l[i - 1]?.prestado && !deFrente(x) && !x.prestado} />);

  return (
    <div className="e-vista" data-vacia={vacia || undefined}>
      <header className="cabeza e-cabeza">
        <button type="button" className="boton-icono" onClick={alSalir} aria-label="Volver">
          <Icono nombre="atras" />
        </button>
        <h1>La estantería</h1>
        {!vacia && (
          <button type="button" className="boton-icono" onClick={() => (buscando ? cerrarBuscador() : setBuscando(true))} aria-label={buscando ? 'Dejar de buscar' : 'Buscar'}>
            <Icono nombre={buscando ? 'cerrar' : 'buscar'} />
          </button>
        )}
      </header>
      <main className="contenido e-contenido" ref={rueda}>
        {buscando && <Buscador />}
        {clases.length > 1 && (
          <div className="filtros e-filtros" role="group" aria-label="Qué mostrar">
            <button type="button" className="opcion" aria-pressed={!filtro.clase} onClick={() => setFiltro({ ...filtro, clase: '' })}>
              Todo
            </button>
            {clases.map((c) => (
              <button type="button" className="opcion" key={c} aria-pressed={filtro.clase === c} onClick={() => setFiltro({ ...filtro, clase: filtro.clase === c ? '' : c })}>
                <Propio cual={c} tamano={18} />
                {CLASES[c].varios}
              </button>
            ))}
          </div>
        )}
        {!vacia && (
          <div className="e-encima">
            <Librito cara={dice.cara} parte={ahora ? parteDe(ahora) : 1} />
            <p className="e-dice">
              {dice.partes[0]}
              {dice.partes[1] && <b>{dice.partes[1]}</b>}
              {dice.partes[2]}
            </p>
            <Lampara />
          </div>
        )}
        <div className="e-mueble" ref={mueble}>
          {deATres(voy).map((l, i, todas) => {
            const lado = Math.floor((cabe - 8) / (todas.length > 1 ? DE_A : l.length)) - 8;
            return (
              <section className="e-repisa" key={`voy ${i}`} aria-label={i ? undefined : 'Lo que estás leyendo, viendo u oyendo'}>
                <ul className="e-fila" data-voy>
                  {fila(l, lado)}
                </ul>
                <div className="e-tabla" data-voy style={{ '--de': l.length } as CSSProperties} aria-hidden="true">
                  {l.map((x) => (
                    <span className="e-placa" key={x.id}>
                      {dondeVa(x).corto}
                    </span>
                  ))}
                </div>
              </section>
            );
          })}
          {repisas.map((r) => (
            <section className="e-repisa" key={r.cosas[0].id}>
              <ul className="e-fila">{fila(r.cosas)}</ul>
              <div className="e-tabla">
                {r.placas.map((p) => (
                  <span className="e-placa" key={p.texto} style={{ left: p.x }}>
                    {p.texto}
                  </span>
                ))}
              </div>
            </section>
          ))}
          {!voy.length && !repisas.length && <SinNada conCaja={caja.length > 0} />}
          {caja.length > 0 && (
            <div className="e-abajo">
              <button
                type="button"
                className="e-caja e-cosa"
                data-fuera={!caja.some((x) => sale(x, filtro)) || undefined}
                onClick={() => abrir(caja.length > 1 ? { que: 'caja' } : { que: 'cosa', id: caja[0].id })}
                aria-label={caja.length > 1 ? 'La caja de lo que dejaste' : `En la caja: ${caja[0].titulo}`}
              >
                <DibujoCaja cosas={caja} />
              </button>
              <p>{caja.length > 1 ? `${caja.length} que dejaste. Aquí te esperan, sin afán.` : 'Algo que dejaste. Aquí te espera, sin afán.'}</p>
            </div>
          )}
          <div className="e-zocalo" />
        </div>
        {vacia ? (
          <div className="e-primero">
            <h2>Todavía no hay nada</h2>
            <p>Pon lo que estás leyendo o viendo, o lo último que te encantó.</p>
            <button type="button" className="boton" onClick={() => abrir({ que: 'poner' })}>
              Poner lo primero
            </button>
          </div>
        ) : (
          <div className="e-suelo" />
        )}
      </main>
    </div>
  );
}

/** Lo que mide el mueble por dentro. Se sabe antes de pintar, y se vuelve a mirar al girar el celular. */
function useAncho(ref: React.RefObject<HTMLElement | null>): number {
  const [ancho, setAncho] = useState(320);
  useLayoutEffect(() => {
    const el = ref.current!;
    const medir = () => setAncho(el.clientWidth - 5);
    medir();
    const mira = new ResizeObserver(medir);
    mira.observe(el);
    return () => mira.disconnect();
  }, [ref]);
  return ancho;
}

/** Una cosa en su sitio: de lomo, de frente o, si se prestó, su hueco. */
function EnRepisa({ x, fuera, recostada, tope = Infinity }: { x: Cosa; fuera: boolean; recostada: boolean; tope?: number }) {
  const { abrir } = useEstanteria();
  const voy = x.en === 'voy';
  return (
    <li className="e-cosa" data-cosa={x.id} data-fuera={fuera || undefined} data-recostada={recostada || undefined} inert={fuera}>
      <button type="button" className={x.prestado && 'e-hueco'} data-tela={x.prestado && x.tapa.tela} onClick={() => abrir({ que: 'cosa', id: x.id })} aria-label={comoSeLee(x)}>
        {x.prestado ? (
          <span>Lo tiene {x.prestado.a}</span>
        ) : deFrente(x) ? (
          <Tapa x={x} ancho={Math.min(TAPAS[x.clase].ancho, x.clase === 'disco' ? tope / 1.24 : tope)} conCinta={voy}>
            {voy && <Cinta parte={parteDe(x)} />}
          </Tapa>
        ) : (
          <Lomo x={x} />
        )}
      </button>
    </li>
  );
}

function Buscador() {
  const { datos, filtro, setFiltro, abrir } = useEstanteria();
  const campo = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => campo.current?.focus({ preventScroll: true }), []);
  const salen = filtro.busca.trim() ? datos.cosas.filter((x) => sale(x, { ...SIN_FILTRO, busca: filtro.busca })) : [];
  const enPila = enLugar(salen, 'pila');
  const aqui = salen.length - enPila.length;
  return (
    <div className="e-buscar">
      <div className="buscador">
        <Icono nombre="buscar" tamano={20} />
        <input
          ref={campo}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label="Buscar en la estantería"
          aria-describedby={id}
          placeholder="Título, autor o quién lo tiene"
          autoComplete="off"
          value={filtro.busca}
          onChange={(e) => setFiltro({ clase: '', busca: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </div>
      <p id={id} aria-live="polite">
        {!filtro.busca.trim() ? '' : !salen.length ? 'No hay nada con ese nombre.' : aqui ? `${cuantos(aqui, 'cosa', 'cosas')} en la estantería${enPila.length ? `, y ${enPila.length} en la pila:` : '.'}` : `En la pila hay ${enPila.length}:`}
      </p>
      {enPila.length > 0 && (
        <div className="opciones">
          {enPila.slice(0, DE_LA_PILA).map((x) => (
            <button type="button" className="opcion" key={x.id} onClick={() => abrir({ que: 'cosa', id: x.id })}>
              <Propio cual={x.clase} tamano={18} />
              <span>{x.titulo}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Los sitios vacíos, a lápiz. */
function SinNada({ conCaja }: { conCaja: boolean }) {
  const { abrir } = useEstanteria();
  return (
    <>
      <div className="e-repisa">
        <div className="e-fila e-nada">
          <button type="button" onClick={() => abrir({ que: 'poner' })} aria-label="Poner algo aquí">
            <Icono nombre="mas" tamano={30} />
          </button>
          <i />
          <i />
        </div>
        <div className="e-tabla" />
      </div>
      {!conCaja && (
        <div className="e-repisa">
          <div className="e-fila e-baja" />
          <div className="e-tabla" />
        </div>
      )}
    </>
  );
}

/** Se prende cuando la app está en oscuro. */
const Lampara = () => (
  <svg className="e-lampara" viewBox="0 0 74 118" aria-hidden="true" focusable="false">
    <path className="e-luz" d="M12 48L-12 118H86L62 48Z" />
    <path className="e-pata" d="M37 50V108" />
    <path className="e-pantalla-lampara" d="M22 12H52L68 52H6Z" />
    <path className="e-reflejo" d="M27 20L18 43" />
    <path className="e-base" d="M16 117a21 12 0 0 1 42 0Z" />
  </svg>
);

const DibujoCaja = ({ cosas }: { cosas: readonly Cosa[] }) => (
  <svg viewBox="0 0 148 92" aria-hidden="true" focusable="false">
    {cosas.slice(0, 3).map((x, i) => (
      <rect key={x.id} className="e-asoma" data-tela={x.tapa.tela} x={34 + i * 30} y={6 + i * 5} width="26" height="60" rx="3" transform={`rotate(${-9 + i * 8} 60 60)`} />
    ))}
    <path className="e-carton" d="M6 32H142L134 90H14Z" />
    <path className="e-carton e-solapa" d="M6 32H142V44H6Z" />
    <path className="e-asa" d="M60 58h28a5 5 0 0 1 0 10H60a5 5 0 0 1 0-10z" />
  </svg>
);
