import Icono from '../piezas/Icono';
import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { ajustes } from '../base/ajustes';
import { useCajon } from '../base/cajon';
import { elDia } from '../base/cuando';
import { horaDe, hoyISO } from '../base/fechas';
import { enLista, limpiar } from '../base/formato';
import { sinMovimiento } from '../base/movimiento';
import { esSensible, pedirPermiso } from '../base/permiso';
import { modulo, MODULOS, type IdModulo } from '../modulos/catalogo';
import Personaje from '../modulos/dibujos/Personaje';
import { agregarModulo } from '../modulos/paquetes';
import { useAviso, useGuardar } from '../piezas/avisos';
import Hoja from '../piezas/Hoja';
import { EN_LA_MONEDA } from './abeja';
import { anotar } from './anotar';
import type { DeAnotar } from './cargar';
import { base, cambioDe, casillas, conCambio, enOtraCelda, loQueEnsena } from './corregir';
import { ejemplosDe } from './ejemplos';
import { comoQueda } from './entregar';
import { enBlanco, LARGO, mensajeria, type Borrador, type DatosMensajeria } from './guardado';
import HojaAyuda from './HojaAyuda';
import './mensajeria.css';
import { clasesDe, claveDe, comoSeEnseno, faltaDe, nueva } from './aprender';
import { juntar, repartir } from './repartir';
import { claseDe, type Clase, type Contexto, type Ensenado, type Sale } from './tipos';
import { irse, Renglon, Suelta, Tarjeta, type Fila } from './Tarjetas';
import { volar } from './vuelo';


/** Lo que está escrito ahora. Se guarda un momento después de cada cambio, y al cerrar la hoja o la app. */
let borrador = enBlanco();
let espera: number | undefined;
async function guardarYa() {
  if (espera === undefined) return;
  clearTimeout(espera);
  espera = undefined;
  const suyo = borrador;
  await mensajeria.cambiar((d) => ({ ...d, borrador: suyo })).catch((e) => console.warn('No se guardó lo escrito:', e));
}
const guardarPronto = () => {
  clearTimeout(espera);
  espera = window.setTimeout(guardarYa, 500);
};
/** Después de repartir estas veces, la explicación sobra. */
const YA_SABE = 3;
const EJEMPLOS = [
  'Me gasté 25 mil en el almuerzo, caminé media hora y estoy cansado',
  'Se acabó el aceite, me tomé dos vasos de agua y el jueves a las 3 tengo odontólogo',
  'Pagué la luz 87.400, se acabó el jabón y leí 20 minutos antes de dormir',
];

/** Todo lo que se sabe en este momento de la persona. */
function contexto(): Contexto {
  const datos = Object.fromEntries(MODULOS.map((m) => [m.id, m.cajon.valor()])) as Pick<Contexto, IdModulo>;
  const c: Contexto = { hoy: hoyISO(), ahora: horaDe(new Date()), modulos: ajustes.valor().modulos, ...datos, aprendido: new Map() };
  // Lo que ya no cuadra con sus datos, o vino dañado en una copia, no se usa.
  const sirve = (x: Ensenado) => {
    try {
      const sale = comoSeEnseno(x, x.dicho, c);
      return !!sale && clasesDe(x.a, c).some(([y]) => y === x.clase) && !!comoQueda(sale, c).titulo && casillas(sale, x.dicho, c).length > 0;
    } catch {
      return false;
    }
  };
  return { ...c, aprendido: new Map(mensajeria.valor().aprendido.flatMap((x) => (claveDe(x.dicho) && sirve(x) ? [[claveDe(x.dicho), x] as const] : []))) };
}
/** Uno que se entienda completo con los módulos que tiene. */
function unEjemplo(c: Contexto, cual: number): string {
  const sirve = (t: string) => {
    const { encargos, sueltos } = repartir(t, c);
    return !sueltos.length && encargos.every((e) => !e.sinAgregar && !faltaDe(e.dato));
  };
  const l = EJEMPLOS.map((_, i) => EJEMPLOS[(i + cual) % EJEMPLOS.length]);
  return l.find(sirve) ?? c.modulos.flatMap((a) => ejemplosDe(a, c).slice(0, 1)).slice(0, 2).join('. ');
}

/** Con cada letra se pregunta dos veces por lo mismo: la segunda ya se sabe. */
let ultimo: { texto: string; c: Contexto; leido: ReturnType<typeof repartir> } | undefined;
const repartido = (texto: string, c: Contexto) => (ultimo?.texto === texto && ultimo.c === c ? ultimo : (ultimo = { texto, c, leido: repartir(texto, c) })).leido;

type Leido = Omit<Fila, 'sale'>;
/** Cada pedazo de lo escrito, con lo que se entendió. */
function leer({ texto, fuera, cambios, separar }: Borrador, c: Contexto): Leido[] {
  const leido = repartido(texto, c);
  const sueltos = separar ? leido.sueltos : juntar(texto, leido, (t) => t in cambios || fuera.includes(t));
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
    dia: b.dia || hoyISO(),
    fuera: b.fuera.flatMap((k) => pasa.get(k) ?? []),
    cambios: Object.fromEntries(Object.entries(b.cambios).flatMap(([k, v]) => (pasa.has(k) ? [[pasa.get(k)!, v]] : []))),
  };
}
/** Sin espacios de sobra en lo que se escribió a mano. */
const limpia = (e: Sale): Sale => ({ ...e, dato: Object.fromEntries(Object.entries(e.dato).map(([k, v]) => [k, typeof v === 'string' && e.dato.que !== 'diario' ? limpiar(v) : v])) as Sale['dato'] });

export default function Mensajeria({ modulos, alEscoger, alCerrar }: DeAnotar) {
  const avisar = useAviso();
  const guardar = useGuardar();
  const [va, setVa] = useState(() => (borrador = mensajeria.valor().borrador));
  const { veces } = useCajon(mensajeria);
  const { texto, cambios, fuera, agregar } = va;
  const dejar = (b: Borrador) => {
    borrador = b;
    guardarPronto();
    setVa(b);
  };
  const cambiar = (x: Partial<Borrador> | ((b: Borrador) => Partial<Borrador>)) => dejar({ ...borrador, ...(typeof x === 'function' ? x(borrador) : x) });
  const [c, setC] = useState(contexto);
  const [ejemplo] = useState(() => (veces < YA_SABE ? unEjemplo(c, veces) : ''));
  const [abierta, setAbierta] = useState('');
  const [mudando, setMudando] = useState('');
  const [ayuda, setAyuda] = useState(false);
  /** Se está anotando. Si hay que bajar un módulo, puede tardar. */
  const [mandando, setMandando] = useState('');
  /** La hoja sigue abierta */
  const sigue = useRef(true);
  const campo = useRef<HTMLTextAreaElement>(null);
  const moneda = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);

  const leidas = useMemo(() => leer(va, c), [va, c]);
  const filas = useMemo(
    () =>
      leidas.map((x): Fila => {
        const k = cambios[x.clave];
        const era = base(x.leida, k ?? {}, x.texto, c);
        return { ...x, sale: conCambio(x.leida, k, x.texto, c), movida: !!k?.a, fuera: fuera.includes(x.clave), pide: era && faltaDe(era.dato) };
      }),
    [leidas, c, cambios, fuera],
  );
  const visibles = filas.filter((x) => !x.fuera);
  const listas = visibles.filter((x) => x.sale && !faltaDe(x.sale.dato) && (!x.sale.sinAgregar || agregar.includes(x.sale.a)));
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
  // Al abrir la hoja, si lo que quedó guardado ya no deja ninguna tarjeta a la vista, lo quitado vuelve: si no, no se puede mandar nada.
  useEffect(() => {
    if (hay && visibles.length === 0 && fuera.length > 0) cambiar({ fuera: [] });
    // Solo al abrir: mientras se escribe, lo que se quita se queda quitado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Al abrirse el teclado queda menos espacio, y al abrir una tarjeta crece la lista.
  useEffect(() => {
    const cuerpo = campo.current?.closest('.hoja')?.querySelector('.hoja-cuerpo');
    if (!cuerpo) return;
    const mira = new ResizeObserver(() => seguirYa.current());
    mira.observe(cuerpo);
    if (lista.current) mira.observe(lista.current);
    return () => mira.disconnect();
  }, [hay]);

  // Al salir, o si el celular manda la app para atrás, lo escrito queda guardado de una vez.
  useEffect(() => {
    sigue.current = true;
    const alIrse = () => void (document.hidden && guardarYa());
    document.addEventListener('visibilitychange', alIrse);
    return () => {
      sigue.current = false;
      document.removeEventListener('visibilitychange', alIrse);
      void guardarYa();
    };
  }, []);

  const escribir = (t: string) => dejar(mudar(borrador, t, leidas, leer({ ...borrador, texto: t }, c)));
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
    const cambia = (b: Borrador): Partial<Borrador> => (x.movida && !x.leida ? { cambios: Object.fromEntries(Object.entries(b.cambios).filter(([k]) => k !== x.clave)) } : { fuera: [...b.fuera, x.clave] });
    // Ya quedó, aunque se cierre antes de que termine de irse.
    const queda = { ...borrador, ...cambia(borrador) };
    borrador = queda;
    guardarPronto();
    const li = lista.current?.querySelector<HTMLElement>('[data-puesto="' + filas.indexOf(x) + '"]');
    if (queda.fuera.includes(x.clave) && li) await irse(li);
    setAbierta('');
    setMudando('');
    setVa(borrador);
  };
  const mandar = async () => {
    if (mandando) return;
    if (!listas.length) return campo.current?.focus();
    if (listas.some((x) => esSensible(x.sale!.a)) && !(await pedirPermiso())) return;
    const desde = moneda.current!.getBoundingClientRect();
    const van = listas.map((x) => limpia(x.sale!));
    const llegan = van.map((e) => ({ a: e.a, corto: comoQueda(e, c).corto }));
    const nuevos = [...new Set(van.filter((e) => e.sinAgregar).map((e) => e.a))];
    const ensena = listas.flatMap((x) => (x.movida ? (loQueEnsena(x.sale!, x.texto) ?? []) : [])).filter((x) => claveDe(x.dicho));
    const sobran = visibles.filter((x) => !listas.includes(x));
    const resto: Borrador = { ...enBlanco(), dia: sobran.length ? va.dia : '', texto: sobran.map((x) => x.texto).join('. '), cambios: Object.fromEntries(sobran.flatMap((x) => (cambios[x.clave] ? [[x.texto, cambios[x.clave]]] : []))) };
    setMandando(nuevos.length ? `Descargando ${enLista(nuevos.map((a) => modulo(a).nombre))}…` : 'Anotando…');
    let deshacer: (() => Promise<void>) | undefined;
    const quedo = await guardar(async () => {
      // Si al agregar un módulo la app se actualiza, se abre otra vez: lo escrito tiene que seguir ahí.
      await guardarYa();
      for (const id of nuevos) {
        await agregarModulo(id, true, () => sigue.current);
        if (!sigue.current) return; // cerró la hoja mientras bajaba: no se anota nada, y lo escrito se queda
      }
      deshacer = await anotar(van, c, nuevos, (d) => {
        const claves = new Set(ensena.map((x) => claveDe(x.dicho)));
        return { ...d, veces: d.veces + 1, aprendido: [...d.aprendido.filter((x) => !claves.has(claveDe(x.dicho))), ...ensena], borrador: resto };
      });
      borrador = resto;
    });
    setMandando('');
    if (!quedo || !deshacer) return;
    alCerrar();
    await volar(llegan, nuevos, desde);
    const n = van.length;
    avisar({ texto: `${n === 1 ? 'Quedó en su celda' : `Repartidas las ${n}`}${nuevos.length ? `. Ya puedes abrir ${enLista(nuevos.map((a) => modulo(a).nombre))}` : ''}${sobran.length ? '. Lo demás sigue escrito' : ''}`, deshacer });
  };
  const olvidar = async (clave: string) => {
    let sabia: DatosMensajeria['aprendido'] = [];
    const dejarlo = (hacer: (l: DatosMensajeria['aprendido']) => DatosMensajeria['aprendido']) => mensajeria.cambiar((d) => ({ ...d, aprendido: hacer((sabia = d.aprendido)) })).then(() => setC(contexto()));
    await guardar(() => dejarlo((l) => l.filter((x) => claveDe(x.dicho) !== clave)), {
      texto: 'Ya no se acuerda',
      deshacer: () => {
        const era = sabia;
        return dejarlo(() => era);
      },
    });
  };
  /** Lo que se toca mientras se escribe no cierra el teclado. */
  const sigueEscribiendo = (e: MouseEvent) => e.preventDefault();
  const quitadas = filas.length - visibles.length;
  const seDice = mandando ? (listas.some((x) => x.sale!.sinAgregar) ? mandando : '') : va.dia && va.dia < c.hoy ? `Esto quedó escrito desde ${elDia(va.dia, c.hoy)}: mira bien los días.` : visibles.some((x) => x.sale) ? !abierta && !mudando && veces < YA_SABE && 'Toca una para corregirla.' : !visibles.length && 'Sigue escribiendo: aquí sale a dónde va cada cosa.';

  return (
    <>
      <Hoja
        titulo={hay ? 'Así lo entendí' : '¿Qué anotas?'}
        clase={`mj-hoja${hay ? ' mj-escrito' : ''}${abierta || mudando ? ' mj-corrige' : ''}${mandando ? ' mj-mandando' : ''}`}
        alCerrar={alCerrar}
        pie={
          <form
            className="mj-escribir"
            onSubmit={(e) => {
              e.preventDefault();
              void mandar();
            }}
          >
            {hay && (
              <button type="button" className="mj-borrar" onMouseDown={sigueEscribiendo} onClick={() => cambiar({ texto: '', fuera: [], cambios: {}, agregar: [], separar: false })} aria-label="Borrar todo lo escrito">
                <Icono nombre="cerrar" tamano={18} grosor={2.4} />
              </button>
            )}
            <Campo ref={campo} texto={texto} filas={filas} abierta={abierta || mudando} alEscribir={escribir} alMover={seguir} alEntrar={() => [setAbierta(''), setMudando('')]} />
            <button ref={moneda} type="submit" className="mj-moneda" disabled={!listas.length} aria-busy={!!mandando} onMouseDown={sigueEscribiendo} aria-label={mandando ? mandando : listas.length > 1 ? `Repartir las ${listas.length}` : 'Repartir'}>
              <span dangerouslySetInnerHTML={{ __html: EN_LA_MONEDA }} />
              {listas.length > 0 && <b key={listas.length}>{listas.length}</b>}
            </button>
          </form>
        }
      >
        <Entendido c={c} filas={visibles} />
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
                          seAgrega={agregar.includes(x.sale.a)}
                          alAbrir={() => abrir(x.id)}
                          alCorregir={(e) => corregir(x, e)}
                          alAgregar={() => cambiar({ agregar: agregar.includes(x.sale!.a) ? agregar.filter((a) => a !== x.sale!.a) : [...agregar, x.sale!.a] })}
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
              <button type="button" className="enlace mj-debajo" onMouseDown={sigueEscribiendo} onClick={() => cambiar({ fuera: [] })}>
                {quitadas === 1 ? 'Traer la que quitaste' : `Traer las ${quitadas} que quitaste`}
              </button>
            ) : (
              seDice && <p className="ayuda">{seDice}</p>
            )}
          </>
        ) : (
          <>
            {ejemplo && (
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
          alOlvidar={(clave) => void olvidar(clave)}
          alProbar={(t) => {
            setAyuda(false);
            agregarEscrito(t);
          }}
        />
      )}
    </>
  );
}

/** Para quien usa lector de pantalla: lo que se va entendiendo, cuando deja de escribir. */
function Entendido({ c, filas }: { c: Contexto; filas: readonly Fila[] }) {
  const [dice, setDice] = useState('');
  const sinCelda = filas.filter((x) => !x.sale).length;
  const ahora = [
    ...filas.flatMap((x) => (x.sale ? [`${comoQueda(x.sale, c).titulo}, en ${modulo(x.sale.a).nombre}${faltaDe(x.sale.dato) ? `. ${faltaDe(x.sale.dato)!.dice}` : ''}`] : [])),
    ...(sinCelda ? [`${sinCelda} sin celda`] : []),
  ].join('. ');
  useEffect(() => {
    const t = setTimeout(() => setDice(ahora), 1000);
    return () => clearTimeout(t);
  }, [ahora]);
  return (
    <p className="oculto" role="status">
      {dice}
    </p>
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
        maxLength={LARGO}
        autoComplete="off"
        autoCapitalize="sentences"
      />
    </div>
  );
}
