import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cuantos, dinero, nuevoId } from '../../base/formato';
import { sinMovimiento, useDespedir, useLoVisto } from '../../base/movimiento';
import { vibrar } from '../../piezas/avisos';
import Cifra from '../../piezas/Cifra';
import Icono from '../../piezas/Icono';
import { usePlata } from '../../piezas/plata';
import { useCartelera } from '../cartelera';
import Bolsa, { DibujoPasillo, type ControlBolsa } from '../dibujos/Bolsa';
import { marcar } from './cambios';
import { useLoQueQueda } from './conFinanzas';
import { useMercado } from './contexto';
import { algunas, cuentas, pasillosDe, porPasillo, precioDe } from './cuentas';
import { mercado } from './datos';
import { cuanto, pasilloDe } from './pasillos';
import Pastillas from './Pastillas';
import { deTodasLasCasas, loDeSiempre, loQueMasComes } from './sugerencias';
import type { Cosa } from './tipos';
import Vuelo, { type Viaje } from './Vuelo';

/** Después del último toque, lo marcado se queda un momento en su sitio: si se marcó sin querer, ahí mismo se devuelve. */
const QUIETO_MS = 1500;

export default function Lista() {
  const { datos, hoy, cambiar, conHoja } = useMercado();
  const c = cuentas(datos);
  const queda = useLoQueQueda();
  const comidas = useCartelera('comidas');
  const grande = useRef<HTMLDivElement>(null);
  const [control, controlChica] = [useRef<ControlBolsa>(null), useRef<ControlBolsa>(null)];
  const [seVe, setSeVe] = useState(true);
  // La cabeza de la pantalla aparece al mismo tiempo que la lista: hay que esperarla para poner ahí la bolsa chiquita.
  const [cabeza, setCabeza] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setCabeza(document.getElementById('bolsita')), []);
  useEffect(() => {
    const mira = new IntersectionObserver(([e]) => setSeVe(e.isIntersecting), { threshold: 0.35 });
    if (grande.current) mira.observe(grande.current);
    return () => mira.disconnect();
  }, []);

  const [quietas, setQuietas] = useState<ReadonlySet<string>>(new Set());
  const reloj = useRef(0);
  const esperar = () => {
    window.clearTimeout(reloj.current);
    reloj.current = window.setTimeout(() => setQuietas(new Set()), QUIETO_MS);
  };
  useEffect(() => () => window.clearTimeout(reloj.current), []);

  // Al terminar una compra se sube: ahí se ve irse la bolsa llena.
  const compras = datos.compras.length;
  const habia = useRef(compras);
  useLayoutEffect(() => {
    if (compras > habia.current) grande.current?.closest('.contenido')?.scrollTo(0, 0);
    habia.current = compras;
  }, [compras]);

  const [viajes, setViajes] = useState<Viaje[]>([]);
  const brincar = () => {
    control.current?.brincar();
    controlChica.current?.brincar();
  };
  const tocar = (cosa: Cosa, fila: HTMLElement) => {
    const lleva = cosa.lista !== 'lleva';
    setQuietas((s) => new Set(s).add(cosa.id));
    esperar();
    cambiar((d) => marcar(d, cosa.id, lleva));
    vibrar();
    if (lleva) {
      const bolsa = (!seVe && document.querySelector('#bolsita .bolsa')) || grande.current?.querySelector('.bolsa');
      if (!bolsa || sinMovimiento()) brincar();
      else setViajes((v) => [...v, { id: nuevoId(), cosa, desde: fila.querySelector('.chulo')!.getBoundingClientRect(), hasta: bolsa.getBoundingClientRect() }]);
    }
  };

  const aLaVista = c.todas.filter((x) => x.lista === 'falta' || quietas.has(x.id));
  const guardadas = c.llevas.filter((x) => !quietas.has(x.id));
  const parte = c.todas.length ? c.llevas.length / c.todas.length : 0;
  const iba = useLoVisto('mercado.parte', parte, 0);
  // Lo que se propone se escoge al entrar y no cambia mientras se toca.
  const [propone] = useState(() => {
    const vacia = c.todas.length === 0;
    if (datos.compras.length) return { acabando: loDeSiempre(datos, hoy).acabando.slice(0, 6), masComes: [], deTodas: [] };
    const deTodas = vacia ? deTodasLasCasas(datos) : [];
    return { acabando: [], masComes: vacia ? loQueMasComes(comidas, datos, hoy, deTodas).slice(0, 6) : [], deTodas };
  });
  const comprando = c.llevas.length > 0;
  // Con la lista vacía va arriba, para armarla ahí mismo. Baja cuando ya estorba: detrás de una hoja, o al ir comprando.
  const [arriba, setArriba] = useState(c.todas.length === 0);
  if (arriba && c.todas.length > 0 && (conHoja || (comprando && !quietas.size))) setArriba(false);
  // Sin precios no se habla de plata.
  const enPlata = (comprando ? c.llevasPlata : c.total) > 0;
  /** Todavía no ha hecho la primera compra */
  const nueva = datos.compras.length === 0;
  // Lo que se lleva cuenta desde cero solo cuando se echa lo primero, no al volver a la pantalla.
  const [llego] = useState(comprando);
  const empieza = !llego && c.llevas.length === 1;
  const bolsa = (
    <Bolsa
      parte={parte}
      desde={iba}
      cara={c.todas.length === 0 ? 'dormido' : c.faltan.length === 0 ? 'feliz' : 'bien'}
      dentro={pasillosDe(c.llevas)}
      falta={pasillosDe(c.faltan)}
      control={control}
    >
      {c.faltan.length > 0 && (
        <>
          <strong key={c.faltan.length}>{c.faltan.length}</strong>
          <span>{c.faltan.length === 1 ? 'falta' : 'faltan'}</span>
        </>
      )}
    </Bolsa>
  );

  const propuestas = (
    <>
      {propone.acabando.length > 0 && (
        <Propone titulo="Se debe estar acabando" ayuda="Por lo que te demoras en volver a comprarlo.">
          <Pastillas cosas={propone.acabando} deADos />
        </Propone>
      )}
      {nueva && propone.deTodas.length > 0 && (
        <Propone titulo="Para empezar, toca lo que falte">
          <Pastillas cosas={propone.deTodas} />
        </Propone>
      )}
      {propone.masComes.length > 0 && (
        <Propone titulo="Lo que más comes" ayuda="Por lo que has anotado en Alimentación.">
          <Pastillas cosas={propone.masComes} />
        </Propone>
      )}
    </>
  );

  return (
    <div
      onPointerDown={() => window.clearTimeout(reloj.current)}
      onPointerUp={() => quietas.size && esperar()}
      onPointerCancel={() => quietas.size && esperar()}
    >
      <section className={`tarjeta en-bolsa${c.todas.length ? '' : ' sin-lista'}`} aria-label="Cómo va la lista">
        <div className="en-bolsa-texto">
          {c.todas.length === 0 ? (
            <>
              <h2>La lista está vacía</h2>
              <p className="suave">Toca «Agregar» y escribe lo que falta en la casa.</p>
            </>
          ) : c.faltan.length === 0 ? (
            <>
              <h2>¡Ya está todo!</h2>
              <p className="suave">{c.llevasPlata > 0 ? <>Llevas más o menos {dinero(c.llevasPlata)}. Al pagar, toca «Terminar».</> : 'Al pagar, toca «Terminar».'}</p>
            </>
          ) : (
            <>
              <p className="suave">{comprando ? 'Llevas' : enPlata ? 'Más o menos' : 'En la lista'}</p>
              {enPlata ? (
                <Cifra key={String(comprando)} valor={comprando ? c.llevasPlata : c.total} desde={comprando && empieza ? 0 : undefined} escribir={dinero} tope="2rem" />
              ) : (
                <strong className="sin-precios">{cuantos((comprando ? c.llevas : c.todas).length, 'cosa', 'cosas')}</strong>
              )}
              <p className="suave">
                {!c.total ? (
                  `Cuando pongas precios, aquí sale cuánto ${comprando ? 'llevas' : 'vas a gastar'}.`
                ) : !enPlata ? (
                  'Todavía sin precio.'
                ) : comprando ? (
                  <>de {dinero(c.total)} que cuesta todo</>
                ) : (
                  c.sinPrecio > 0 && <>sin contar {cuantos(c.sinPrecio, 'cosa', 'cosas')} sin precio</>
                )}
              </p>
            </>
          )}
        </div>
        {/* Al terminar una compra, la bolsa llena se va y llega otra vacía. */}
        <div className="sitio-bolsa" ref={grande}>
          <SitioBolsa key={datos.compras.length}>{bolsa}</SitioBolsa>
        </div>
        {queda !== null && <Presupuesto queda={queda} gasta={comprando ? c.llevasPlata : c.total} comprando={comprando} />}
      </section>

      {arriba && propuestas}
      {nueva && c.todas.length > 0 && <p className="ayuda como-se-usa">Toca cada cosa cuando la eches a la bolsa. A la derecha le pones cuánto y a cómo.</p>}
      {porPasillo(aLaVista).map((p) => (
        <UnPasillo key={p.id} pasillo={p.id} cosas={p.cosas} alTocar={tocar} />
      ))}

      {!arriba && !comprando && propuestas}

      {guardadas.length > 0 && <EnLaBolsa cosas={guardadas} />}

      {viajes.map((v) => (
        <Vuelo key={v.id} viaje={v} alCaer={brincar} alAcabar={() => setViajes((l) => l.filter((x) => x.id !== v.id))} />
      ))}
      {cabeza && createPortal(
        <button
          type="button"
          className={`bolsita${seVe || !c.todas.length ? '' : ' a-la-vista'}`}
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => grande.current?.closest('.contenido')?.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <Bolsa parte={parte} desde={iba} dentro={pasillosDe(c.llevas)} control={controlChica} />
          <b>{c.faltan.length}</b>
        </button>,
        cabeza,
      )}
    </div>
  );
}

function Propone({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  const yo = useRef<HTMLElement>(null);
  useDespedir(yo, () => mercado.valor().cosas.some((c) => c.lista === 'lleva'));
  return (
    <section ref={yo} className="seccion propone">
      <div className="seccion-cabeza">
        <h2>{titulo}</h2>
      </div>
      {ayuda && <p className="ayuda">{ayuda}</p>}
      {children}
    </section>
  );
}

function SitioBolsa({ children }: { children: ReactNode }) {
  const yo = useRef<HTMLDivElement>(null);
  const cuantas = useRef(mercado.valor().compras.length);
  useDespedir(yo, () => mercado.valor().compras.length > cuantas.current);
  return (
    <div ref={yo} className="una-bolsa">
      {children}
    </div>
  );
}

/** Lo que queda en Finanzas para mercado, y cómo quedaría con esta compra. Si allá las cifras están tapadas, aquí también. */
function Presupuesto({ queda, gasta, comprando }: { queda: number; gasta: number; comprando: boolean }) {
  const { plata } = usePlata();
  const quedaria = queda - gasta;
  return (
    <p className={`presupuesto${quedaria < 0 ? ' se-pasa' : ''}`}>
      <Icono nombre={quedaria < 0 ? 'alerta' : 'presupuestos'} tamano={20} />
      <span>
        {!gasta ? (
          <>
            Para mercado {queda === 1 ? 'queda' : 'quedan'} <b>{plata(Math.max(0, queda))}</b> este mes
          </>
        ) : quedaria < 0 ? (
          <>
            {comprando ? 'Ya te pasaste' : 'Te pasarías'} por <b>{plata(-quedaria)}</b> de lo que hay para mercado este mes
          </>
        ) : (
          <>
            Para mercado {queda === 1 ? 'queda' : 'quedan'} <b>{plata(queda)}</b> este mes. Después de esto, <b>{plata(quedaria)}</b>
          </>
        )}
      </span>
    </p>
  );
}

function UnPasillo({ pasillo, cosas, alTocar }: { pasillo: Cosa['pasillo']; cosas: Cosa[]; alTocar: (c: Cosa, fila: HTMLElement) => void }) {
  const yo = useRef<HTMLElement>(null);
  const p = pasilloDe(pasillo);
  useDespedir(yo, () => !mercado.valor().cosas.some((c) => c.pasillo === pasillo && c.lista === 'falta'));
  const faltan = cosas.filter((c) => c.lista === 'falta').length;
  return (
    <section ref={yo} className="dia pasillo" data-color={p.color}>
      <h2>
        <span className="ficha">
          <DibujoPasillo de={pasillo} />
        </span>
        <span>{p.nombre}</span>
        <span className="suave" key={faltan}>
          {faltan || <Icono nombre="listo" tamano={20} grosor={2.8} />}
        </span>
      </h2>
      <div className="tarjeta">
        <ul className="filas">
          {cosas.map((c) => (
            <Renglon key={c.id} cosa={c} alTocar={alTocar} />
          ))}
        </ul>
      </div>
    </section>
  );
}

const CHULO = 'M8.5 16.4 13.8 21.6 23.6 10.8';

function Renglon({ cosa: c, alTocar }: { cosa: Cosa; alTocar?: (c: Cosa, fila: HTMLElement) => void }) {
  const { abrir, recien } = useMercado();
  const li = useRef<HTMLLIElement>(null);
  const era = useRef(c.lista);
  era.current = c.lista;
  useDespedir(li, () => mercado.valor().cosas.find((x) => x.id === c.id)?.lista !== 'falta' || era.current === 'lleva');
  const lleva = c.lista === 'lleva';
  const cuantoEs = cuanto(c.cantidad, c.unidad);
  const precio = precioDe(c);
  return (
    <li ref={li} className={`renglon${lleva ? ' lleva' : ''}${recien.has(c.id) ? ' fila-nueva' : ''}`}>
      <button type="button" className="marcar" role="checkbox" aria-checked={lleva} onClick={() => alTocar?.(c, li.current!)}>
        <svg className="chulo" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="14" />
          <path d={CHULO} pathLength="1" />
        </svg>
        <span className="fila-texto">
          <span className="fila-titulo">
            <span>{c.nombre}</span>
          </span>
          {(precio > 0 || c.nota) && <span className="fila-nota">{[precio > 0 && dinero(precio), c.nota].filter(Boolean).join('. ')}</span>}
        </span>
      </button>
      <button type="button" className={`cuanto${cuantoEs ? '' : ' sin-cuanto'}`} onClick={() => abrir({ que: 'cosa', id: c.id })} aria-label={`${c.nombre}: ${cuantoEs || 'cambiar cuánto'}`}>
        {cuantoEs || <Icono nombre="adelante" tamano={20} />}
      </button>
    </li>
  );
}

/** Lo que ya se echó: recogido, para que lo que falta quede a la vista. */
function EnLaBolsa({ cosas }: { cosas: Cosa[] }) {
  const { cambiar } = useMercado();
  const [abierta, setAbierta] = useState(false);
  return (
    <section className="seccion ya-en-bolsa">
      <div className="tarjeta">
        <button type="button" className="ya-cabeza" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
          <span className="ficha">
            <Icono nombre="mercado" tamano={22} />
          </span>
          <span className="fila-texto">
            <span className="fila-titulo">En la bolsa: {cosas.length}</span>
            {!abierta && <span className="fila-nota">{algunas(cosas)}</span>}
          </span>
          <Icono nombre="adelante" tamano={20} />
        </button>
        {abierta && (
          <ul className="filas">
            {cosas.map((c) => (
              <Renglon key={c.id} cosa={c} alTocar={() => cambiar((d) => marcar(d, c.id, false))} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/** Lo que se lleva, siempre a la vista mientras se compra. */
export function TiraBolsa() {
  const { datos, abrir } = useMercado();
  const c = cuentas(datos);
  return (
    <div className="tira">
      <p>
        <span>Llevas {cuantos(c.llevas.length, 'cosa', 'cosas')}</span>
        {c.llevasPlata > 0 && <Cifra valor={c.llevasPlata} escribir={dinero} tope="1.25rem" />}
      </p>
      <button type="button" className="boton boton-corto" onClick={() => abrir({ que: 'terminar' })}>
        Terminar
      </button>
    </div>
  );
}
