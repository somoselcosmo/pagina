import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { horaDe, hoyISO } from '../../src/base/fechas';
import { limpiar } from '../../src/base/formato';
import { sinMovimiento } from '../../src/base/movimiento';
import { modulo, type IdModulo } from '../../src/modulos/catalogo';
import Personaje from '../../src/modulos/dibujos/Personaje';
import { useAviso } from '../../src/piezas/avisos';
import Hoja from '../../src/piezas/Hoja';
import { EN_LA_MONEDA } from './abeja';
import { base, cambioDe, conCambio, enOtraCelda, loQueEnsena, type Cambio } from './corregir';
import HojaAyuda from './HojaAyuda';
import './mensajeria.css';
import { claseDe, claveDe, faltaDe, juntar, nueva, PUNTO, repartir, type Clase, type Contexto, type Ensenado, type Sale } from './repartir';
import { irse, Renglon, Suelta, Tarjeta, type Fila } from './Tarjetas';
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
  /** Lo que se corrigió, por las palabras de cada pedazo */
  cambios: Readonly<Record<string, Cambio>>;
  /** Los módulos que no tenía y quiere */
  agregar: ReadonlySet<IdModulo>;
  /** Lo que no se entendió va cada cosa aparte, y no como un solo cuento */
  separar: boolean;
}
const enBlanco = (): Borrador => ({ texto: '', fuera: new Set(), cambios: {}, agregar: new Set(), separar: false });

/* En la app todo esto se guardaría. Aquí dura mientras la página esté abierta, y ya trae dos cosas enseñadas para verlas. */
let borrador = enBlanco();
let aprendido: ReadonlyMap<string, Ensenado> = new Map(
  ([
    { dicho: 'Fui donde el Mono', a: 'salud', clase: 'mover', pone: { cual: 'gimnasio', min: 60 } },
    { dicho: 'Me sacaron la piedra', a: 'animo', clase: 'cielo', pone: { clima: 'tormenta', punto: PUNTO.tormenta } },
  ] satisfies Ensenado[]).map((x) => [claveDe(x.dicho), x]),
);
/** Cuántas veces ha repartido. Después de unas pocas, la explicación sobra. */
let veces = 0;
const YA_SABE = 3;
let cualEjemplo = 0;
const EJEMPLOS = [
  'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado',
  'Se acabó el aceite, me tomé dos vasos de agua y el jueves a las 3 tengo odontólogo',
  'Pagué la luz 87.400, lavé el tanque y leí 20 minutos antes de dormir',
];

const contexto = (): Contexto => conDatos({ hoy: hoyISO(), ahora: horaDe(new Date()), aprendido });

/** Con cada letra se pregunta dos veces por lo mismo: la segunda ya se sabe. */
let ultimo: { texto: string; c: Contexto; leido: ReturnType<typeof repartir> } | undefined;
const repartido = (texto: string, c: Contexto) => (ultimo?.texto === texto && ultimo.c === c ? ultimo : (ultimo = { texto, c, leido: repartir(texto, c) })).leido;

type Leido = Omit<Fila, 'sale'>;
/** Cada pedazo de lo escrito, con lo que se entendió. */
function leer({ texto, fuera, cambios, separar }: Borrador, c: Contexto): Leido[] {
  const leido = repartido(texto, c);
  const sueltos = separar ? leido.sueltos : juntar(texto, leido, (t) => t in cambios || fuera.has(t));
  const van = new Map<string, number>();
  return [
    ...leido.encargos.map(({ id, i, f, ...leida }) => ({ id, i, f, leida })),
    ...sueltos.map(({ id, i, f }) => ({ id, i, f, leida: null, juntos: leido.sueltos.filter((y) => y.i >= i && y.f <= f).length })),
  ]
    .sort((a, b) => a.i - b.i)
    .map((x) => {
      const suyo = texto.slice(x.i, x.f);
      const n = (van.get(suyo) ?? 0) + 1;
      van.set(suyo, n);
      return { ...x, texto: suyo, clave: n > 1 ? `${suyo}#${n}` : suyo };
    });
}
/** Es el mismo pedazo, aunque se le haya agregado o cambiado algo: al menos la mitad sigue igual. */
function esElMismo(a: string, b: string): boolean {
  const corto = Math.min(a.length, b.length);
  let [i, f] = [0, 0];
  while (i < corto && a[i] === b[i]) i++;
  while (f < corto - i && a.at(-1 - f) === b.at(-1 - f)) f++;
  return (i + f) * 2 >= corto;
}
/** Las palabras de un pedazo cambian al seguir escribiendo. Lo que se le corrigió se va con él. */
function mudar(b: Borrador, texto: string, antes: readonly Leido[], ahora: readonly Leido[]): Borrador {
  if (!texto.trim()) return enBlanco();
  const estan = new Set(ahora.map((x) => x.clave));
  const pasa = new Map(ahora.map((x) => [x.clave, x.clave]));
  for (const x of antes) {
    if (estan.has(x.clave)) continue;
    const y = ahora.find((z) => z.i === x.i && esElMismo(z.texto.toLowerCase(), x.texto.toLowerCase()));
    if (y) pasa.set(x.clave, y.clave);
  }
  return {
    ...b,
    texto,
    fuera: new Set([...b.fuera].flatMap((k) => pasa.get(k) ?? [])),
    cambios: Object.fromEntries(Object.entries(b.cambios).flatMap(([k, v]) => (pasa.has(k) ? [[pasa.get(k)!, v]] : []))),
  };
}
/** Sin espacios de sobra en lo que se escribió a mano. */
const limpia = (e: Sale): Sale => ({ ...e, dato: Object.fromEntries(Object.entries(e.dato).map(([k, v]) => [k, typeof v === 'string' && e.dato.que !== 'diario' ? limpiar(v) : v])) as Sale['dato'] });

export default function HojaAnotar({ modulos, alEscoger, alCerrar }: Props) {
  const avisar = useAviso();
  const [va, setVa] = useState(borrador);
  const { texto, cambios, fuera, agregar } = va;
  const cambiar = (x: Partial<Borrador> | ((b: Borrador) => Partial<Borrador>)) => setVa((antes) => (borrador = { ...antes, ...(typeof x === 'function' ? x(antes) : x) }));
  const [c, setC] = useState(contexto);
  const [ejemplo] = useState(() => EJEMPLOS[cualEjemplo++ % EJEMPLOS.length]);
  const [abierta, setAbierta] = useState('');
  const [mudando, setMudando] = useState('');
  const [ayuda, setAyuda] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const moneda = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  const leidas = useMemo(() => leer(va, c), [va, c]);
  const filas = useMemo(
    () =>
      leidas.map((x): Fila => {
        const k = cambios[x.clave];
        const era = base(x.leida, k ?? {}, x.texto, c);
        return { ...x, sale: conCambio(x.leida, k, x.texto, c), movida: !!k?.a, fuera: fuera.has(x.clave), pide: era && faltaDe(era.dato) };
      }),
    [leidas, c, cambios, fuera],
  );
  const visibles = filas.filter((x) => !x.fuera);
  const listas = visibles.filter((x) => x.sale && !faltaDe(x.sale.dato) && (!x.sale.sinAgregar || agregar.has(x.sale.a)));
  const hay = texto.trim() !== '';

  /** Queda a la vista lo de este momento: la tarjeta que se corrige, o la del pedazo donde está el cursor. */
  const seguir = () => {
    const [ta, ul] = [campo.current, lista.current];
    const caja = ul?.closest<HTMLElement>('.hoja-cuerpo');
    if (!ul || !caja) return;
    if (document.activeElement === ta) {
      const cual = visibles.findLast((x) => x.i <= ta!.selectionStart);
      ul.children[cual ? visibles.indexOf(cual) : 0]?.scrollIntoView({ block: 'nearest', behavior: sinMovimiento() ? 'auto' : 'smooth' });
      return;
    }
    const suya = ul.querySelector('.abierta');
    if (!suya || suya.contains(document.activeElement?.closest('input, textarea') ?? null)) return;
    const [r, v] = [suya.getBoundingClientRect(), caja.getBoundingClientRect()];
    const [sobraArriba, faltaAbajo] = [r.top - v.top - 6, r.bottom - v.bottom + 10];
    if (sobraArriba < 0) caja.scrollTop += sobraArriba;
    else if (faltaAbajo > 0) caja.scrollTop += Math.min(faltaAbajo, sobraArriba);
  };
  const seguirYa = useRef(seguir);
  useEffect(() => {
    seguirYa.current = seguir;
  });
  useEffect(() => {
    seguirYa.current();
  }, [texto]);
  // Al abrirse el teclado queda menos espacio, y al abrir una tarjeta crece la lista.
  useEffect(() => {
    const cuerpo = campo.current?.closest('.hoja')?.querySelector('.hoja-cuerpo');
    if (!cuerpo) return;
    const mira = new ResizeObserver(() => seguirYa.current());
    mira.observe(cuerpo);
    if (lista.current) mira.observe(lista.current);
    return () => mira.disconnect();
  }, [hay]);

  const escribir = (t: string) => setVa((antes) => (borrador = mudar(antes, t, leidas, leer({ ...antes, texto: t }, c))));
  const agregarEscrito = (t: string) => {
    const todo = hay ? `${texto.trim().replace(/[.,;:]?$/, '.')} ${t}` : t;
    escribir(todo);
    requestAnimationFrame(() => {
      campo.current?.focus({ preventScroll: true });
      campo.current?.setSelectionRange(todo.length, todo.length);
    });
  };
  const corregir = (x: Fila, es: Sale) => cambiar({ cambios: { ...cambios, [x.clave]: cambioDe(x.leida, es, x.texto, c) } });
  const poner = (x: Fila, a: IdModulo, clase?: Clase) => {
    setMudando('');
    if (x.sale?.a === a) return;
    corregir(x, clase ? nueva(a, clase, x.texto, c, x.leida?.fecha ?? c.hoy) : enOtraCelda(a, x.texto, c, x.leida));
    if (x.sale) setAbierta(x.id);
  };
  const abrir = (id: string) => {
    campo.current?.blur();
    setMudando('');
    setAbierta(abierta === id ? '' : id);
  };
  const mudarla = (id: string) => {
    campo.current?.blur();
    setMudando(mudando === id ? '' : id);
  };
  const quitar = async (x: Fila) => {
    // Lo que no se había entendido vuelve a preguntar a dónde va.
    const cambia = (b: Borrador): Partial<Borrador> => (x.movida && !x.leida ? { cambios: Object.fromEntries(Object.entries(b.cambios).filter(([k]) => k !== x.clave)) } : { fuera: new Set([...b.fuera, x.clave]) });
    // Ya quedó, aunque se cierre antes de que termine de irse.
    borrador = { ...borrador, ...cambia(borrador) };
    const li = lista.current?.querySelector<HTMLElement>('[data-puesto="' + filas.indexOf(x) + '"]');
    if (borrador.fuera.has(x.clave) && li) await irse(li);
    setAbierta('');
    setMudando('');
    cambiar(cambia);
  };
  const mandar = () => {
    if (!listas.length) return campo.current?.focus();
    const [elDeAntes, sabia] = [borrador, aprendido];
    const nuevas = listas.flatMap((x) => (x.movida ? (loQueEnsena(x.sale!, x.texto) ?? []) : []));
    aprendido = new Map([...aprendido, ...nuevas.filter((x) => claveDe(x.dicho)).map((x) => [claveDe(x.dicho), x] as const)]);
    const sobran = visibles.filter((x) => !listas.includes(x));
    const quedo = (borrador = { ...enBlanco(), texto: sobran.map((x) => x.texto).join('. '), cambios: Object.fromEntries(sobran.flatMap((x) => (cambios[x.clave] ? [[x.texto, cambios[x.clave]]] : []))) });
    veces++;
    void repartirlas(listas.map((x) => limpia(x.sale!)), c, moneda.current!.getBoundingClientRect(), avisar, {
      sobra: sobran.length > 0,
      alDeshacer: () => {
        aprendido = sabia;
        if (borrador === quedo) borrador = elDeAntes;
      },
    });
    alCerrar();
  };
  const olvidar = (clave: string) => {
    const sabia = aprendido;
    const queda = (x: typeof aprendido) => {
      aprendido = x;
      setC(contexto());
    };
    queda(new Map([...sabia].filter(([k]) => k !== clave)));
    avisar({ texto: 'Ya no se acuerda', deshacer: async () => queda(sabia) });
  };
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();
  const quitadas = filas.length - visibles.length;
  const seDice = visibles.some((x) => x.sale) ? !abierta && !mudando && veces < YA_SABE && 'Toca una para corregirla.' : !visibles.length && 'Sigue escribiendo: aquí sale a dónde va cada cosa.';

  return (
    <>
      <Hoja
        titulo={hay ? 'Así lo entendí' : '¿Qué anotas?'}
        clase={`mj-hoja${hay ? ' mj-escrito' : ''}${abierta || mudando ? ' mj-corrige' : ''}`}
        alCerrar={alCerrar}
        pie={
          <form
            className="mj-escribir"
            onSubmit={(e) => {
              e.preventDefault();
              mandar();
            }}
          >
            <Campo ref={campo} texto={texto} filas={filas} abierta={abierta || mudando} alEscribir={escribir} alMover={seguir} alEntrar={() => [setAbierta(''), setMudando('')]} />
            <button ref={moneda} type="submit" className="mj-moneda" disabled={!listas.length} onMouseDown={sigueEscribiendo} aria-label={listas.length > 1 ? `Repartir las ${listas.length}` : 'Repartir'}>
              <span dangerouslySetInnerHTML={{ __html: EN_LA_MONEDA }} />
              {listas.length > 0 && <b key={listas.length}>{listas.length}</b>}
            </button>
          </form>
        }
      >
        {hay ? (
          <>
            {visibles.length > 0 && (
              <ul ref={lista} className="mj-encargos">
                {visibles.map((x) => {
                  const suyo = { mudando: mudando === x.id, alMudar: () => mudarla(x.id), alPoner: (a: IdModulo, clase?: Clase) => poner(x, a, clase), alQuitar: () => void quitar(x), sigueEscribiendo };
                  const puesto = filas.indexOf(x);
                  return (
                    <Renglon key={puesto} puesto={puesto} cual={[x.id, x.sale && claseDe(x.sale.dato), mudando === x.id].join()}>
                      {x.sale ? (
                        <Tarjeta
                          key={x.id}
                          {...suyo}
                          fila={x}
                          sale={x.sale}
                          c={c}
                          abierta={abierta === x.id}
                          seAgrega={agregar.has(x.sale.a)}
                          alAbrir={() => abrir(x.id)}
                          alCorregir={(e) => corregir(x, e)}
                          alAgregar={() => cambiar({ agregar: agregar.has(x.sale!.a) ? new Set([...agregar].filter((a) => a !== x.sale!.a)) : new Set([...agregar, x.sale!.a]) })}
                        />
                      ) : (
                        <Suelta key={x.id} {...suyo} fila={x} modulos={c.modulos} alSeparar={() => cambiar({ separar: true })} />
                      )}
                    </Renglon>
                  );
                })}
              </ul>
            )}
            {quitadas > 0 ? (
              <button type="button" className="enlace mj-debajo" onMouseDown={sigueEscribiendo} onClick={() => cambiar({ fuera: new Set() })}>
                {quitadas === 1 ? 'Traer la que quitaste' : `Traer las ${quitadas} que quitaste`}
              </button>
            ) : (
              seDice && <p className="ayuda">{seDice}</p>
            )}
          </>
        ) : (
          <>
            {veces < YA_SABE && (
              <section className="mj-pista">
                <p>
                  <b>Escríbelo todo junto</b>, como lo dirías. Cada cosa queda en su módulo. Para dictarlo, usa el micrófono de tu teclado.
                </p>
                <button type="button" onClick={() => agregarEscrito(ejemplo)}>
                  <span>
                    <Pintado texto={ejemplo} filas={leer({ ...enBlanco(), texto: ejemplo }, c).map((x) => ({ ...x, sale: x.leida }))} />
                  </span>
                  <b>Probar</b>
                </button>
              </section>
            )}
            <div className="mj-o">
              <h3>O escoge uno</h3>
              <button type="button" className="enlace" onClick={() => setAyuda(true)}>
                Qué le puedo decir
              </button>
            </div>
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
      {ayuda && (
        <HojaAyuda
          c={c}
          alCerrar={() => setAyuda(false)}
          alOlvidar={olvidar}
          alProbar={(t) => {
            setAyuda(false);
            agregarEscrito(t);
          }}
        />
      )}
    </>
  );
}

/** Lo escrito, con cada pedazo del color de su módulo. */
function Pintado({ texto, filas, abierta }: { texto: string; filas: readonly Fila[]; abierta?: string }) {
  const salen: ReactNode[] = [];
  let va = 0;
  for (const x of filas) {
    if (x.i < va) continue;
    salen.push(texto.slice(va, x.i));
    salen.push(
      <mark key={x.i} className={`${x.fuera ? 'mj-fuera' : x.sale ? `modulo-${x.sale.a}` : 'mj-sin'}${x.id === abierta ? ' mj-esta' : ''}`}>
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

interface DelCampo {
  ref: React.RefObject<HTMLTextAreaElement | null>;
  texto: string;
  filas: readonly Fila[];
  abierta: string;
  alEscribir: (t: string) => void;
  alMover: () => void;
  alEntrar: () => void;
}

/** Donde se escribe. Detrás va lo mismo, ya pintado: el campo de verdad es transparente y solo pone el cursor. */
function Campo({ ref, texto, filas, abierta, alEscribir, alMover, alEntrar }: DelCampo) {
  const espejo = useRef<HTMLDivElement>(null);
  const ajustar = () => {
    if (espejo.current) espejo.current.scrollTop = ref.current!.scrollTop;
  };
  useEffect(ajustar);
  // El pedazo que se está corrigiendo queda a la vista.
  useEffect(() => {
    const suyo = abierta && espejo.current?.querySelector<HTMLElement>('.mj-esta');
    if (suyo) ref.current!.scrollTop = suyo.offsetTop - 14;
  }, [abierta, ref]);
  return (
    <div className="mj-campo">
      <div ref={espejo} className="mj-espejo" aria-hidden="true">
        <Pintado texto={texto} filas={filas} abierta={abierta} />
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
        onFocus={alEntrar}
        maxLength={1200}
        autoComplete="off"
        autoCapitalize="sentences"
      />
    </div>
  );
}
