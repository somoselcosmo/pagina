import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { horaDe, hoyISO, mayuscula } from '../../src/base/fechas';
import { sinMovimiento } from '../../src/base/movimiento';
import { conPuntos, leerMonto } from '../../src/base/formato';
import { modulo, type IdModulo } from '../../src/modulos/catalogo';
import type { Clima } from '../../src/modulos/dibujos/Cometa';
import Personaje from '../../src/modulos/dibujos/Personaje';
import { CLIMAS, CLIMAS_IDS } from '../../src/modulos/animo/climas';
import { FORMA } from '../../src/pantallas/inicio/celdas';
import { useAviso } from '../../src/piezas/avisos';
import Hoja from '../../src/piezas/Hoja';
import Icono, { type NombreIcono } from '../../src/piezas/Icono';
import { EN_LA_MONEDA } from './abeja';
import { comoQueda } from './entregar';
import './mensajeria.css';
import { claveDe, comoSeEnseno, repartir, type Aprendido, type Contexto, type Encargo } from './repartir';
import { conDatos, repartirlas } from './vuelo';

interface Props {
  modulos: readonly IdModulo[];
  alEscoger: (id: IdModulo) => void;
  alCerrar: () => void;
}

/** Lo que quedó sin repartir, con lo que ya se le corrigió: al volver a abrir, ahí sigue. */
interface Borrador {
  texto: string;
  /** Lo que se quitó */
  fuera: ReadonlySet<string>;
  /** Cuánto fue, si no se dijo */
  dichos: Readonly<Record<string, number>>;
  /** A dónde va lo que no se entendió */
  aDonde: Readonly<Record<string, Aprendido>>;
}
const enBlanco = (texto = ''): Borrador => ({ texto, fuera: new Set(), dichos: {}, aDonde: {} });
let borrador = enBlanco();
/** Lo que la persona le enseñó. En la app se guardaría; aquí dura mientras la página esté abierta. */
const aprendido = new Map<string, Aprendido>();
let cualEjemplo = 0;
const EJEMPLOS = [
  'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado',
  'Se acabó el aceite, me tomé dos vasos de agua y el jueves a las 3 tengo odontólogo',
  'Pagué la luz 87.400, lavé el tanque y leí 20 minutos antes de dormir',
];

/** Un pedazo de lo escrito, con lo que se entendió. */
interface Fila {
  /** El mismo mientras se sigue escribiendo: la tarjeta cambia, no vuelve a entrar */
  id: string;
  /** Con sus palabras: lo que se quitó o se completó no vuelve si se escribe más */
  clave: string;
  i: number;
  f: number;
  texto: string;
  encargo: Encargo | null;
  /** No se entendió, y la persona dijo a dónde va */
  escogida?: true;
  fuera?: true;
}

const contexto = (): Contexto => conDatos({ hoy: hoyISO(), ahora: horaDe(new Date()), aprendido });

export default function HojaAnotar({ modulos, alEscoger, alCerrar }: Props) {
  const avisar = useAviso();
  const [va, setVa] = useState(borrador);
  const { texto, fuera, dichos, aDonde } = va;
  const cambiar = (x: Partial<Borrador>) => setVa((antes) => (borrador = { ...antes, ...x }));
  const [c] = useState(contexto);
  const [ejemplo] = useState(() => EJEMPLOS[cualEjemplo++ % EJEMPLOS.length]);
  const campo = useRef<HTMLTextAreaElement>(null);
  const moneda = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  const filas = useMemo((): Fila[] => {
    const { encargos, sueltos } = repartir(texto, c);
    return [
      ...encargos.map((e): Fila => {
        const suyo = texto.slice(e.i, e.f);
        const clave = `${e.a}-${e.dato.que}:${suyo}`;
        const n = dichos[clave];
        const { falta, ...lleno } = e;
        const dato = n && e.dato.que === 'gasto' ? { ...e.dato, monto: n } : n && e.dato.que === 'mover' ? { ...e.dato, min: n } : e.dato;
        return { id: e.id, clave, i: e.i, f: e.f, texto: suyo, encargo: n ? { ...lleno, dato } : e, ...(fuera.has(clave) && { fuera: true }) };
      }),
      ...sueltos.map((s): Fila => {
        const clave = `suelto:${s.texto}`;
        const sabe = aDonde[clave];
        return { id: s.id, clave, i: s.i, f: s.f, texto: s.texto, encargo: sabe ? { id: clave, i: s.i, f: s.f, ...comoSeEnseno(sabe, s.texto, c) } : null, ...(sabe && { escogida: true }), ...(fuera.has(clave) && { fuera: true }) };
      }),
    ].sort((a, b) => a.i - b.i);
  }, [texto, c, dichos, aDonde, fuera]);
  const visibles = filas.filter((x) => !x.fuera);
  const listas = visibles.filter((x) => x.encargo && !x.encargo.falta);
  const hay = texto.trim() !== '';

  // Queda a la vista lo de este momento: la tarjeta del pedazo donde está el cursor.
  const seguir = () => {
    const [ta, ul] = [campo.current, lista.current];
    if (!ta || !ul || document.activeElement !== ta) return;
    const cual = visibles.findLast((x) => x.i <= ta.selectionStart);
    ul.children[cual ? visibles.indexOf(cual) : 0]?.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' });
  };
  const seguirYa = useRef(seguir);
  useEffect(() => {
    seguirYa.current = seguir;
  });
  useEffect(() => seguirYa.current(), [texto]);
  // Al abrirse el teclado queda menos espacio.
  useEffect(() => {
    const cuerpo = campo.current?.closest('.hoja')?.querySelector('.hoja-cuerpo');
    if (!cuerpo) return;
    const mira = new ResizeObserver(() => seguirYa.current());
    mira.observe(cuerpo);
    return () => mira.disconnect();
  }, []);

  const escribir = (t: string) => cambiar({ texto: t });
  const conEjemplo = () => {
    escribir(ejemplo);
    campo.current?.focus({ preventScroll: true });
    campo.current?.setSelectionRange(ejemplo.length, ejemplo.length);
  };
  const quitar = (x: Fila) => {
    if (x.escogida) return cambiar({ aDonde: Object.fromEntries(Object.entries(aDonde).filter(([k]) => k !== x.clave)) });
    cambiar({ fuera: new Set([...fuera, x.clave]) });
  };
  const mandar = () => {
    if (!listas.length) return campo.current?.focus();
    for (const x of listas) if (x.escogida) aprendido.set(claveDe(x.texto), aDonde[x.clave]);
    const sobra = visibles.filter((x) => !listas.includes(x)).map((x) => x.texto);
    borrador = enBlanco(sobra.join('. '));
    void repartirlas(listas.map((x) => x.encargo!), c, moneda.current!.getBoundingClientRect(), avisar, sobra.length > 0);
    alCerrar();
  };
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();

  return (
    <Hoja
      titulo={hay ? 'Así lo entendí' : '¿Qué anotas?'}
      clase={`mj-hoja${hay ? ' mj-escrito' : ''}`}
      alCerrar={alCerrar}
      pie={
        <form
          className="mj-escribir"
          onSubmit={(e) => {
            e.preventDefault();
            mandar();
          }}
        >
          <Campo ref={campo} texto={texto} filas={filas} alEscribir={escribir} alMover={seguir} />
          <button ref={moneda} type="submit" className="mj-moneda" disabled={!listas.length} onMouseDown={sigueEscribiendo} aria-label={listas.length > 1 ? `Repartir las ${listas.length}` : 'Repartir'}>
            <span dangerouslySetInnerHTML={{ __html: EN_LA_MONEDA }} />
            {listas.length > 0 && <b key={listas.length}>{listas.length}</b>}
          </button>
        </form>
      }
    >
      {hay ? (
        <>
          {visibles.length > 0 ? (
            <ul ref={lista} className="mj-encargos">
              {visibles.map((x) =>
                x.encargo ? (
                  <Tarjeta key={x.id} fila={x} encargo={x.encargo} c={c} dicho={dichos[x.clave]} alDecir={(n) => cambiar({ dichos: { ...dichos, [x.clave]: n } })} alQuitar={() => quitar(x)} sigueEscribiendo={sigueEscribiendo} />
                ) : (
                  <Suelta key={x.id} fila={x} alEscoger={(a) => cambiar({ aDonde: { ...aDonde, [x.clave]: a } })} alQuitar={() => quitar(x)} sigueEscribiendo={sigueEscribiendo} />
                ),
              )}
            </ul>
          ) : (
            <p className="ayuda">Sigue escribiendo: aquí sale a dónde va cada cosa.</p>
          )}
        </>
      ) : (
        <>
          <section className="mj-pista">
            <p>
              <b>Escríbelo todo junto</b>, como lo dirías. Cada cosa queda en su módulo. Para dictarlo, usa el micrófono de tu teclado.
            </p>
            <button type="button" onClick={conEjemplo}>
              <span>
                <Pintado texto={ejemplo} filas={filasDe(ejemplo, c)} />
              </span>
              <b>Probar</b>
            </button>
          </section>
          <h3 className="mj-o">O escoge uno</h3>
          <div className="anotar-que">
            {modulos.map((id) => (
              <button type="button" key={id} className={`modulo-${id}`} onClick={() => alEscoger(id)}>
                <Personaje de={id} estado="puesto" />
                {modulo(id).anota}
              </button>
            ))}
          </div>
        </>
      )}
    </Hoja>
  );
}

const filasDe = (texto: string, c: Contexto): Fila[] => repartir(texto, c).encargos.map((e) => ({ id: e.id, clave: e.id, i: e.i, f: e.f, texto: texto.slice(e.i, e.f), encargo: e }));

/** Lo escrito, con cada pedazo del color de su módulo. */
function Pintado({ texto, filas }: { texto: string; filas: readonly Fila[] }) {
  const salen: ReactNode[] = [];
  let va = 0;
  for (const x of filas) {
    if (x.i < va) continue;
    salen.push(texto.slice(va, x.i));
    salen.push(
      <mark key={x.i} className={x.fuera ? 'mj-fuera' : x.encargo ? `modulo-${x.encargo.a}` : 'mj-sin'}>
        {texto.slice(x.i, x.f)}
      </mark>,
    );
    va = x.f;
  }
  return (
    <>
      {salen}
      {texto.slice(va)}
    </>
  );
}

/** Donde se escribe. Detrás va lo mismo, ya pintado: el campo de verdad es transparente y solo pone el cursor. */
function Campo({ ref, texto, filas, alEscribir, alMover }: { ref: React.RefObject<HTMLTextAreaElement | null>; texto: string; filas: readonly Fila[]; alEscribir: (t: string) => void; alMover: () => void }) {
  const espejo = useRef<HTMLDivElement>(null);
  const ajustar = () => {
    if (espejo.current) espejo.current.scrollTop = ref.current!.scrollTop;
  };
  useEffect(ajustar);
  return (
    <div className="mj-campo">
      <div ref={espejo} className="mj-espejo" aria-hidden="true">
        <Pintado texto={texto} filas={filas} />
        {'\u200b'}
      </div>
      <textarea
        ref={ref}
        rows={1}
        aria-label="Cuéntame todo junto"
        placeholder="Escribe o dicta todo junto"
        value={texto}
        onChange={(e) => alEscribir(e.target.value)}
        onScroll={ajustar}
        onSelect={alMover}
        maxLength={1200}
        autoComplete="off"
        autoCapitalize="sentences"
      />
    </div>
  );
}

function Celdita({ icono }: { icono: NombreIcono }) {
  return (
    <span className="mj-celdita" aria-hidden="true">
      <svg viewBox="-1.5 -1.5 103 118.47">
        <path d={FORMA} />
      </svg>
      <Icono nombre={icono} tamano={21} />
    </span>
  );
}

interface DeTarjeta {
  fila: Fila;
  encargo: Encargo;
  c: Contexto;
  dicho?: number;
  alDecir: (n: number) => void;
  alQuitar: () => void;
  sigueEscribiendo: (e: MouseEvent) => void;
}

/** Cómo quedó un pedazo. Si falta cuánto, se escribe aquí mismo. */
function Tarjeta({ fila, encargo: e, c, dicho, alDecir, alQuitar, sigueEscribiendo }: DeTarjeta) {
  const { icono, titulo, detalle } = comoQueda(e, c);
  const pide = (e.falta || dicho !== undefined) && (e.dato.que === 'gasto' ? '¿Cuánto fue?' : e.dato.que === 'mover' ? '¿Cuántos minutos?' : '');
  const nota = e.supuse || (fila.escogida ? 'La próxima vez ya lo sé' : e.aprendido ? 'Me lo enseñaste tú' : '');
  return (
    <li className={`mj-encargo modulo-${e.a}`}>
      <Celdita icono={icono} />
      <span className="mj-dice">
        <b>{titulo}</b>
        <small>
          <i>{modulo(e.a).nombre}</i>
          {detalle && ` · ${detalle}`}
        </small>
        {nota && <em>{nota}</em>}
        {e.falta && !pide && <em>{e.falta}</em>}
      </span>
      <button type="button" className="mj-quitar" onMouseDown={sigueEscribiendo} onClick={alQuitar} aria-label={`Quitar: ${titulo}`}>
        <Icono nombre="cerrar" tamano={18} grosor={2.4} />
      </button>
      {pide && (
        <label className="mj-pide">
          <span>{pide}</span>
          <input type="text" inputMode="numeric" enterKeyHint="done" placeholder={e.dato.que === 'gasto' ? '$ 0' : '0'} value={dicho ? `${e.dato.que === 'gasto' ? '$ ' : ''}${conPuntos(dicho)}` : ''} onChange={(x) => alDecir(leerMonto(x.target.value))} />
        </label>
      )}
    </li>
  );
}

/** Un pedazo que no se entendió: se dice a qué celda va, y la próxima vez ya se sabe. */
function Suelta({ fila, alEscoger, alQuitar, sigueEscribiendo }: { fila: Fila; alEscoger: (a: Aprendido) => void; alQuitar: () => void; sigueEscribiendo: (e: MouseEvent) => void }) {
  const [cielo, setCielo] = useState(false);
  const boton = (que: string, de: IdModulo, icono: NombreIcono, al: () => void, abierto?: boolean) => (
    <button type="button" className={`modulo-${de}`} aria-expanded={abierto} onMouseDown={sigueEscribiendo} onClick={al}>
      <Icono nombre={icono} tamano={18} />
      {que}
    </button>
  );
  return (
    <li className="mj-suelta">
      <div className="mj-suelta-dice">
        <span>
          <b>«{fila.texto}»</b>
          <small>{cielo ? '¿Qué sientes?' : '¿A qué celda va?'}</small>
        </span>
        <button type="button" className="mj-quitar" onMouseDown={sigueEscribiendo} onClick={alQuitar} aria-label={`Dejar por fuera: ${fila.texto}`}>
          <Icono nombre="cerrar" tamano={18} grosor={2.4} />
        </button>
      </div>
      <div className="mj-a-cual">
        {cielo ? (
          <>
            {CLIMAS_IDS.map((k: Clima) => (
              <button type="button" key={k} className="modulo-animo" onMouseDown={sigueEscribiendo} onClick={() => alEscoger({ a: 'animo', clima: k })}>
                {mayuscula(CLIMAS[k].dice.replace(/^Con /, ''))}
              </button>
            ))}
          </>
        ) : (
          <>
            {boton('Ánimo', 'animo', 'cometa', () => setCielo(true), false)}
            {boton('Diario', 'animo', 'libreta', () => alEscoger({ a: 'animo', diario: true }))}
            {boton('Almanaque', 'almanaque', 'calendario', () => alEscoger({ a: 'almanaque' }))}
            {boton('Mercado', 'mercado', 'mercado', () => alEscoger({ a: 'mercado' }))}
          </>
        )}
      </div>
    </li>
  );
}
