/* Cada pedazo de lo escrito, con lo que se entendió: se toca para corregirlo ahí mismo, o para mandarlo a otra celda. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { sinMovimiento } from '../base/movimiento';
import { modulo, type IdModulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import { ALTO, BAJA, columnasDe, filasDe as cuantasFilas, FORMA, sitioDe } from '../pantallas/inicio/celdas';
import Dibujo, { type NombreDibujo } from '../modulos/finanzas/piezas/Dibujo';
import Icono, { type NombreIcono } from '../piezas/Icono';
import UnaCasilla from './Casillas';
import { casillas, loQueEnsena } from './corregir';
import { comoQueda } from './entregar';
import { faltaDe } from './aprender';
import type { Clase, Contexto, Sale } from './tipos';

/** Un pedazo de lo escrito. */
export interface Fila {
  /** El mismo mientras se sigue escribiendo: la tarjeta cambia, no vuelve a entrar */
  id: string;
  /** Con sus palabras: así se sabe qué se quitó o se corrigió, aunque se escriba más */
  clave: string;
  i: number;
  f: number;
  texto: string;
  /** Lo que se leyó. null si no se entendió */
  leida: Sale | null;
  /** Cómo queda, con lo que la persona corrigió */
  sale: Sale | null;
  /** La persona dijo a dónde va */
  movida?: boolean;
  fuera?: boolean;
  /** Cuántos pedazos seguidos van aquí, porque ninguno se entendió: casi siempre es un cuento */
  juntos?: number;
  /** Lo que se le pidió al leerlo: esa casilla sigue ahí aunque ya se haya llenado */
  pide?: { campo: string; dice: string } | null;
}

const Hexagono = () => (
  <svg viewBox="-1.5 -1.5 103 118.47" aria-hidden="true" focusable="false">
    <path d={FORMA} />
  </svg>
);
function Celdita({ icono }: { icono: NombreDibujo }) {
  return (
    <span className="mj-celdita" aria-hidden="true">
      <Hexagono />
      <Dibujo nombre={icono} tamano={21} />
    </span>
  );
}

const SUAVE = { duration: 240, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' };
/** El espacio entre una y otra */
const HUECO = '-8px';
/**
 * Cada pedazo, en su puesto. Entra creciendo, y si lo de adentro cambia (`cual`) pasa de un alto al otro: lo demás se
 * corre con ella, sin saltos.
 */
export function Renglon({ cual, puesto, children }: { cual: string; puesto: number; children: ReactNode }) {
  const li = useRef<HTMLLIElement>(null);
  const [alto, mueve] = [useRef(0), useRef<Animation>(null)];
  useLayoutEffect(() => {
    const e = li.current!;
    mueve.current?.cancel();
    const [era, es] = [alto.current, e.offsetHeight];
    if (Math.abs(era - es) > 4 && !sinMovimiento()) mueve.current = e.animate([{ height: `${era}px`, overflow: 'clip', ...(!era && { marginTop: HUECO, opacity: 0 }) }, { height: `${es}px`, overflow: 'clip', ...(!era && { marginTop: 0, opacity: 1 }) }], SUAVE);
  }, [cual, alto, mueve]);
  useLayoutEffect(() => {
    const mira = new ResizeObserver(() => (alto.current = li.current?.offsetHeight ?? 0));
    mira.observe(li.current!);
    return () => mira.disconnect();
  }, [alto]);
  return (
    <li ref={li} data-puesto={puesto}>
      {children}
    </li>
  );
}
/** Se encoge hasta irse. */
export async function irse(li: HTMLElement) {
  if (!sinMovimiento()) await li.animate([{ height: `${li.offsetHeight}px`, overflow: 'clip', opacity: 1 }, { height: 0, overflow: 'clip', opacity: 0, marginTop: HUECO }], { ...SUAVE, duration: 200 }).finished;
}

/** Se abre y se cierra con su propio alto. Al cerrarse, lo de adentro se ve hasta que termina. */
function Pliegue({ abierto, children }: { abierto: boolean; children: ReactNode }) {
  const [esta, setEsta] = useState(abierto);
  const ultimo = useRef(children);
  if (abierto) ultimo.current = children;
  if (abierto && !esta) setEsta(true);
  return (
    <div className={`mj-pliegue${abierto ? ' abierto' : ''}`} inert={!abierto} onTransitionEnd={(e) => e.target === e.currentTarget && !abierto && setEsta(false)}>
      <div>{esta && ultimo.current}</div>
    </div>
  );
}

const DE_A_TRES = 5;
/** La colmena en pequeño: se toca la celda a donde va. */
function Panalito({ modulos, esta, alEscoger, sigueEscribiendo }: { modulos: readonly IdModulo[]; esta?: IdModulo; alEscoger: (id: IdModulo) => void; sigueEscribiendo: (e: MouseEvent) => void }) {
  const corridas = modulos.length > DE_A_TRES;
  const columnas = columnasDe(corridas);
  const [ancho, filas] = [100 / columnas, cuantasFilas(modulos.length, corridas)];
  return (
    <div className="mj-panalito" role="group" aria-label="¿A qué celda va?" style={{ aspectRatio: `${columnas} / ${ALTO + (filas - 1) * BAJA}` } as CSSProperties}>
      {modulos.map((id, i) => {
        const [fila, columna] = sitioDe(i, corridas);
        return (
          <button type="button" key={id} className={`modulo-${id}`} aria-pressed={id === esta} style={{ left: `${columna * ancho}%`, top: `${((fila * BAJA) / (ALTO + (filas - 1) * BAJA)) * 100}%`, width: `${ancho}%` }} onMouseDown={sigueEscribiendo} onClick={() => alEscoger(id)}>
            <Hexagono />
            <Personaje de={id} estado="puesto" />
            <b>{modulo(id).nombre.replace(/^(?:El|La) (?=almanaque|estantería)/, '').replace(/^./, (x) => x.toUpperCase())}</b>
          </button>
        );
      })}
    </div>
  );
}

const Quitar = ({ dice, alQuitar, sigueEscribiendo }: { dice: string; alQuitar: () => void; sigueEscribiendo: (e: MouseEvent) => void }) => (
  <button type="button" className="mj-quitar" onMouseDown={sigueEscribiendo} onClick={alQuitar} aria-label={dice}>
    <Icono nombre="cerrar" tamano={18} grosor={2.4} />
  </button>
);

interface DeTarjeta {
  fila: Fila;
  sale: Sale;
  c: Contexto;
  abierta: boolean;
  /** Se está escogiendo a qué celda va */
  mudando: boolean;
  /** Si no tiene ese módulo: ya dijo que lo quiere */
  seAgrega: boolean;
  alAbrir: () => void;
  alMudar: () => void;
  alCorregir: (e: Sale) => void;
  alPoner: (a: IdModulo, clase?: Clase) => void;
  alAgregar: () => void;
  alQuitar: () => void;
  sigueEscribiendo: (e: MouseEvent) => void;
}

export function Tarjeta({ fila, sale: e, c, abierta, mudando, seAgrega, alAbrir, alMudar, alCorregir, alPoner, alAgregar, alQuitar, sigueEscribiendo }: DeTarjeta) {
  const { icono, titulo, detalle } = comoQueda(e, c);
  const falta = faltaDe(e.dato);
  const lista = casillas(e, fila.texto, c);
  // Lo que falta se pide aquí mismo. Si se escribe, la casilla se queda mientras tanto.
  const suya = !abierta && lista.find((x) => x.campo === falta?.campo || (x.campo === fila.pide?.campo && x.tipo !== 'uno'));
  const pregunta = falta?.dice ?? fila.pide?.dice ?? '';
  /** La pregunta va en la misma casilla, si cabe ahí. */
  const adentro = suya && /^(?:plata|numero|texto)$/.test(suya.tipo) && pregunta.startsWith('¿');
  const pide = adentro ? { ...suya, dice: pregunta } : suya;
  const nota = e.supuse || (fila.movida ? loQueEnsena(e, fila.texto) && !falta && 'La próxima vez ya lo sé' : e.aprendido && 'Me lo enseñaste tú');
  return (
    <div className={`mj-encargo modulo-${e.a}${abierta ? ' abierta' : ''}${e.sinAgregar && !seAgrega ? ' mj-ajena' : ''}`}>
      <button type="button" className="mj-cara" aria-expanded={abierta} onClick={alAbrir}>
        <Celdita icono={icono} />
        <span className="mj-dice">
          <b>{titulo}</b>
          <small>
            <i>{modulo(e.a).nombre}</i>
            {e.sinAgregar && !seAgrega ? ' está sin descargar' : detalle && ` · ${detalle}`}
          </small>
          {nota && <em>{nota}</em>}
          {falta && !abierta && !adentro && falta.dice !== titulo && <em>{falta.dice}</em>}
        </span>
      </button>
      <Quitar dice={`Quitar: ${titulo}`} alQuitar={alQuitar} sigueEscribiendo={sigueEscribiendo} />
      {e.sinAgregar && (
        <button type="button" className="mj-agregar" aria-pressed={seAgrega} onMouseDown={sigueEscribiendo} onClick={alAgregar}>
          <Icono nombre={seAgrega ? 'listo' : 'descargar'} tamano={18} grosor={2.4} />
          {seAgrega ? 'Se descarga al repartir' : `Descargar ${modulo(e.a).nombre}`}
        </button>
      )}
      <Pliegue abierto={!!pide}>
        {pide && (
          <div className="mj-pide">
            <UnaCasilla x={pide} hoy={c.hoy} alCambiar={alCorregir} />
          </div>
        )}
      </Pliegue>
      <Pliegue abierto={abierta}>
        <div className="mj-corregir">
          <div key={mudando ? 'otra' : 'suyas'} className="mj-suyas">
            {mudando ? <Panalito modulos={c.modulos} esta={e.a} alEscoger={alPoner} sigueEscribiendo={sigueEscribiendo} /> : lista.map((x) => <UnaCasilla key={`${e.a}-${x.campo}`} x={x} hoy={c.hoy} alCambiar={alCorregir} />)}
          </div>
          <div className="mj-al-final">
            <button type="button" className="enlace" onClick={alMudar}>
              {mudando ? 'Dejarla donde está' : 'Va a otra celda'}
            </button>
            {!mudando && (
              <button type="button" className="mj-listo" onClick={alAbrir}>
                Listo
              </button>
            )}
          </div>
        </div>
      </Pliegue>
    </div>
  );
}

/** Las que más se escogen. Las demás, en la colmena en pequeño. */
const PRONTO: readonly (readonly [IdModulo, string, NombreIcono, Clase?])[] = [['animo', 'Ánimo', 'cometa'], ['almanaque', 'Almanaque', 'calendario'], ['mercado', 'Mercado', 'mercado']];
/** Un cuento casi siempre es para el diario. */
const DE_CUENTO: typeof PRONTO = [['animo', 'Al diario', 'libreta', 'diario'], ['animo', 'Ánimo', 'cometa']];
const LARGO = 44;

/** Un pedazo que no se entendió: se dice a qué celda va, y la próxima vez ya se sabe. */
export function Suelta({ fila, modulos, mudando, alMudar, alPoner, alSeparar, alQuitar, sigueEscribiendo }: Pick<DeTarjeta, 'fila' | 'mudando' | 'alMudar' | 'alPoner' | 'alQuitar' | 'sigueEscribiendo'> & { modulos: readonly IdModulo[]; alSeparar: () => void }) {
  const varios = (fila.juntos ?? 1) > 1;
  return (
    <div className={`mj-suelta${mudando ? ' abierta' : ''}`}>
      <div className="mj-suelta-dice">
        <span>
          <b>«{fila.texto}»</b>
          <small>¿A qué celda va?</small>
        </span>
        <Quitar dice={`Dejar por fuera: ${fila.texto}`} alQuitar={alQuitar} sigueEscribiendo={sigueEscribiendo} />
      </div>
      {!mudando && (
        <div className="mj-a-cual">
          {(varios ? DE_CUENTO.slice(0, 1) : fila.texto.length > LARGO ? DE_CUENTO : PRONTO).filter(([a]) => modulos.includes(a)).map(([a, dice, icono, clase]) => (
            <button type="button" key={dice} className={`modulo-${a}`} onMouseDown={sigueEscribiendo} onClick={() => alPoner(a, clase)}>
              <Icono nombre={icono} tamano={18} />
              {dice}
            </button>
          ))}
          <button type="button" onMouseDown={sigueEscribiendo} onClick={alMudar}>
            Otra
          </button>
          {varios && (
            <button type="button" onMouseDown={sigueEscribiendo} onClick={alSeparar}>
              Separar
            </button>
          )}
        </div>
      )}
      <Pliegue abierto={mudando}>
        <Panalito modulos={modulos} alEscoger={alPoner} sigueEscribiendo={sigueEscribiendo} />
      </Pliegue>
    </div>
  );
}
