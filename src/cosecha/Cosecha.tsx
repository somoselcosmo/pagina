import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useCajon } from '../base/cajon';
import { mesCorto, mayuscula, sumarMeses } from '../base/fechas';
import { enLista, limpiar } from '../base/formato';
import { sinMovimiento } from '../base/movimiento';
import { useGuardar, vibrar } from '../piezas/avisos';
import Icono from '../piezas/Icono';
import type { DeCosecha } from './cargar';
import { DICE, diasDelPar, hayCieloQueMirar, ladosDe } from './corazonada';
import './cosecha.css';
import { conSuNombre, elMesDe, fotoDe, mesSolo, nombreDe, resumir } from './cuentas';
import Encima from './Encima';
import { Ovillos, Repisas, useCabe, useServir } from './escenas';
import { ALTO, ARRIBA, Frasco, Matera, Puesto, type Crecida } from './Frasco';
import { conFrasco, cosecha, frascoDe, LARGO, PARES, ponerCielo, semillaPara, type Como, type Corazonada, type DatosCosecha, type Frasco as Guardado, type Semilla } from './guardado';
import { HojaCompartir, HojaNombre, HojaNumeros, HojaSemilla } from './hojas';
import Recuerdo from './Recuerdo';
import { avanceDe, CLASE, cuanto, laMeta, sePuedeSembrar, sugeridas, type Avance } from './semillas';
import { useFuente } from './useFuente';

type Paso = 'semilla' | 'frasco' | 'distinto' | 'cora' | 'frase' | 'fin';
/** Lo que va abajo en cada pantalla. */
interface Abajo {
  nota?: string;
  boton: string;
  alSeguir: () => void;
  otro?: { texto: string; accion: () => void };
  /** Una línea debajo del botón, si no hay otro */
  dice?: string;
  antes?: ReactNode;
}

const CRECE: Record<Como, Crecida> = { flor: 'flor', crece: 'planta', no: 'tierra' };
const ASI_FUE: Record<Como, string> = { flor: 'Floreció', crece: 'A medias', no: 'No se dio' };

export default function Cosecha(p: DeCosecha) {
  const [todo, setTodo] = useState(false);
  return p.recuerda && !todo ? <Recuerdo {...p} alVerTodo={() => setTodo(true)} /> : <ElMes {...p} />;
}

/** La cosecha de un mes, de a una pantalla: qué dejó, con qué nombre se queda y qué se siembra para el que sigue. */
function ElMes({ mes, x, y, enPanal, alCerrar, alVerRepisa }: DeCosecha) {
  const [f, d, guardar] = [useFuente(), useCajon(cosecha), useGuardar({ seguidos: true })];
  const suyo: Guardado | undefined = frascoDe(d, mes);
  const guardado = !!suyo?.guardado;
  const foto = useMemo(() => fotoDe(f, d, mes), [f, d, mes]);
  const nombre = nombreDe({ nombre: suyo?.nombre ?? '', foto });
  const [mesDicho, sigue] = [elMesDe(mes, f.hoy), mesSolo(sumarMeses(mes, 1))];
  const deAntes = semillaPara(d, mes);
  const siembra = sePuedeSembrar(f, mes);
  /** Falta preguntar si se puede mirar el cielo. */
  const pregunta = !guardado && !d.cielo && f.modulos.includes('animo') && !foto.cora && hayCieloQueMirar(f, mes);

  // Cuáles pantallas salen se decide al abrir: que no cambien mientras se pasan.
  const [pasos] = useState<Paso[]>(() => [...(deAntes ? (['semilla'] as const) : []), 'frasco', 'distinto', ...(pregunta || foto.cora ? (['cora'] as const) : []), 'frase', 'fin']);
  const [en, setEn] = useState(0);
  const paso = pasos[en];
  const [hoja, setHoja] = useState<'nombre' | 'numeros' | 'semilla' | 'compartir' | null>(null);
  /** Se está sirviendo la miel, o ya se sirvió. */
  const [servido, setServido] = useState<'no' | 'va' | 'si'>(guardado ? 'si' : 'no');
  const cambiar = (hacer: (x: DatosCosecha) => DatosCosecha) => guardar(() => cosecha.cambiar(hacer));

  // ---------- Pasar de una pantalla a otra ----------
  const tira = useRef<HTMLDivElement>(null);
  /** A cuál va. Si se toca el botón mientras otra se está acomodando, el celular se queda en esa: al parar se vuelve a pedir. */
  const va = useRef<number | null>(null);
  const ir = (i: number) => {
    (document.activeElement as HTMLElement | null)?.blur?.();
    va.current = Math.max(0, Math.min(pasos.length - 1, i));
    rodar(va.current);
  };
  const rodar = (i: number) => {
    const t = tira.current!;
    t.scrollTo({ left: i * t.clientWidth, behavior: sinMovimiento() ? 'instant' : 'smooth' });
  };
  const alParar = () => {
    const [t, i] = [tira.current!, va.current];
    if (i !== null && Math.abs(t.scrollLeft - i * t.clientWidth) > 2) rodar(i);
    else va.current = null;
  };
  const seguir = () => ir(en + 1);

  // ---------- La frase: queda guardada a medida que se escribe ----------
  const [frase, setFrase] = useState(suyo?.frase ?? '');
  const escrita = useRef({ frase, quedo: frase });
  escrita.current.frase = frase;
  const guardarFrase = useRef(() => {});
  guardarFrase.current = () => {
    const suya = limpiar(escrita.current.frase).slice(0, LARGO.frase);
    if (suya === escrita.current.quedo) return;
    escrita.current.quedo = suya;
    void cambiar((q) => conFrasco(q, mes, { frase: suya }));
  };
  useEffect(() => {
    const t = setTimeout(() => guardarFrase.current(), 500);
    return () => clearTimeout(t);
  }, [frase]);
  useEffect(() => {
    const alEsconderse = () => document.visibilityState === 'hidden' && guardarFrase.current();
    document.addEventListener('visibilitychange', alEsconderse);
    return () => {
      document.removeEventListener('visibilitychange', alEsconderse);
      guardarFrase.current();
    };
  }, []);

  // ---------- Guardar el frasco ----------
  /** El frasco va camino a la repisa. */
  const [viaja, setViaja] = useState(guardado);
  const guardarFrasco = async () => {
    escrita.current.quedo = limpiar(frase);
    const bien = await cambiar((q) => {
      const antes = semillaPara(q, mes);
      // Cómo le fue a la del mes pasado también queda: después ya no se vuelve a contar.
      const conSuSemilla = antes ? conFrasco(q, sumarMeses(mes, -1), { semilla: { ...antes, fue: avanceDe(antes, f, mes).va } }) : q;
      return conFrasco(conSuSemilla, mes, { guardado: f.hoy, foto: resumir(f, q, mes), frase: limpiar(frase).slice(0, LARGO.frase), ...(!siembra && { semilla: null }) });
    });
    if (!bien) return;
    vibrar();
    setTimeout(() => setViaja(true), 350);
  };

  // ---------- Lo que va abajo ----------
  const cora = d.cielo || guardado || foto.cora ? foto.cora : null;
  const elegida = suyo?.semilla ?? null;
  const propuestas = useMemo(() => (siembra ? sugeridas(f, mes) : []), [siembra, f, mes]);
  const deCora = (): Abajo => {
    if (pregunta) {
      const contestar = (si: boolean) => cambiar((q) => ponerCielo(q, si));
      return {
        nota: 'Solo miro si estuvo claro o gris. Lo que escribes en el diario no lo leo.', boton: 'Sí, puedes mirar', alSeguir: () => void contestar(true),
        otro: { texto: 'Ahora no', accion: () => void contestar(false).then((bien) => bien && seguir()) },
      };
    }
    if (!cora) return { nota: d.cielo === 'si' ? 'Con lo que hay no se ve nada claro, y prefiero no inventar.' : 'Si cambias de idea, está en Mi panal.', boton: 'Seguir', alSeguir: seguir };
    const nota = {
      pregunta: `¿Será, o fue casualidad? ${siembra ? `En ${sigue} lo miramos otra vez.` : ''}`,
      espera: siembra ? `En ${sigue} lo miramos por última vez.` : 'Falta mirarlo otro mes.',
      confirmada: `Coincide, aunque eso no prueba que sea ${DICE[cora.par].causa}.`,
      casualidad: 'Por eso se mira más de una vez.',
    }[cora.es];
    return { nota: nota.trim(), boton: 'Seguir', alSeguir: seguir };
  };
  const abajo: Record<Paso, () => Abajo> = {
    semilla: () => {
      const falta = !!deAntes && !deAntes.id && !guardado;
      return {
        nota: deAntes && !falta ? notaDeSemilla(deAntes, avanceDe(deAntes, f, mes)) : undefined, boton: 'Seguir', alSeguir: seguir, dice: `Ahora sí, tu ${mesSolo(mes)}`,
        antes: falta && (
          <div className="cs-opciones tres" role="group" aria-label="Cómo te fue">
            {(['flor', 'crece', 'no'] as const).map((como) => (
              <button key={como} type="button" aria-pressed={deAntes.fue === como} onClick={() => void cambiar((q) => conFrasco(q, sumarMeses(mes, -1), { semilla: { ...deAntes, fue: deAntes.fue === como ? '' : como } }))}>
                {ASI_FUE[como]}
              </button>
            ))}
          </div>
        ),
      };
    },
    frasco: () => ({ nota: 'Toca el frasco para ver los números del mes.', boton: 'Seguir', alSeguir: () => (servido === 'va' ? listo() : seguir()), otro: { texto: 'Cambiar el nombre', accion: () => setHoja('nombre') } }),
    distinto: () => ({ nota: foto.tambien.length ? `También ${enLista(foto.tambien.map((t) => t.dice))}.` : undefined, boton: 'Seguir', alSeguir: seguir }),
    cora: deCora,
    frase: () => ({
      boton: frase.trim() ? (guardado ? 'Seguir' : 'Pegarla al frasco') : 'Ahora no', alSeguir: seguir, dice: 'En un año, el frasco se abre y te la muestra',
      antes: (
        <label className="cs-campo">
          <span>En una frase, si quieres</span>
          <input
            type="text" value={frase} maxLength={LARGO.frase} autoComplete="off" autoCapitalize="sentences" enterKeyHint="done" placeholder="Lo que sea, así sea chiquito"
            onChange={(e) => setFrase(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') ir(en + 1);
            }}
          />
        </label>
      ),
    }),
    fin: () => {
      if (guardado)
        return {
          nota: elegida && siembra ? `La cosecha de ${sigue} empieza por tu semilla.` : siembra ? `El frasco de ${sigue} ya se está llenando.` : 'Lo puedes volver a ver cuando quieras.',
          boton: enPanal ? 'Listo' : 'Verlo en la repisa', alSeguir: enPanal ? alCerrar : alVerRepisa, otro: { texto: 'Compartir una imagen', accion: () => setHoja('compartir') },
        };
      if (!siembra) return { nota: 'Queda en tu repisa, y no cambia más.', boton: 'Guardar el frasco', alSeguir: () => void guardarFrasco() };
      const poner = (s: Semilla | null) => void cambiar((q) => conFrasco(q, mes, { semilla: s }));
      const propia = elegida && !elegida.id ? elegida : null;
      return {
        boton: elegida ? 'Sembrar y guardar el frasco' : 'Guardar sin sembrar', alSeguir: () => void guardarFrasco(), dice: 'Una sola. Si no se da, no pasa nada',
        antes: (
          <div className="cs-opciones" role="group" aria-label={`Qué siembras para ${sigue}`}>
            {propuestas.map((s) => (
              <button key={s.id} type="button" aria-pressed={elegida?.id === s.id} onClick={() => poner(elegida?.id === s.id ? null : s)}>
                {s.texto}
              </button>
            ))}
            <button type="button" aria-pressed={!!propia} onClick={() => setHoja('semilla')}>
              {propia?.texto ?? (propuestas.length ? 'Escribir otra' : 'Escribir una')}
            </button>
          </div>
        ),
      };
    },
  };
  const { nota, boton, alSeguir, otro, dice, antes } = abajo[paso]();

  const listo = () => setServido('si');
  const alRodar = () => {
    const t = tira.current!;
    const i = Math.max(0, Math.min(pasos.length - 1, Math.round(t.scrollLeft / t.clientWidth)));
    if (i === en) return;
    if (paso === 'frase') guardarFrase.current();
    if (paso === 'frasco') listo();
    setEn(i);
  };

  const pantalla: Record<Paso, () => ReactNode> = {
    semilla: () => deAntes && <PasoSemilla s={deAntes} mes={mesSolo(mes)} avance={avanceDe(deAntes, f, mes)} antes={mesSolo(sumarMeses(mes, -1))} />,
    frasco: () => <PasoFrasco titulo={conSuNombre(mes, nombre)} porque={foto.nombres.find((n) => n.nombre === nombre)?.porque ?? ''} capas={foto.capas} tapa={`${mayuscula(mesSolo(mes))} ${mes.slice(0, 4)}`} aqui={paso === 'frasco'} servido={servido} alServir={setServido} alTocar={() => setHoja('numeros')} />,
    distinto: () => (
      <Titulo h2={`Lo que hizo distinto a ${mesSolo(mes)}`}>
        <div className="cs-mesa cs-sin-tabla">
          <Repisas cosas={foto.distinto} />
        </div>
      </Titulo>
    ),
    cora: () => <PasoCora cora={cora} pregunta={pregunta} mes={mesSolo(mes)} ejemplo={() => PARES.filter((q) => q.endsWith('-cielo')).map((par) => ({ par, ...ladosDe(diasDelPar(f, par, mes)) })).sort((a, b) => Math.min(b.con[0], b.sin[0]) - Math.min(a.con[0], a.sin[0]))[0]} />,
    frase: () => (
      <Titulo h2={`¿Qué quieres recordar de ${mesSolo(mes)}?`}>
        <Mesa>{(H) => <EnElCentro H={H}><Frasco capas={foto.capas} tapa={mayuscula(mesSolo(mes))} papel={frase.trim()} /></EnElCentro>}</Mesa>
      </Titulo>
    ),
    fin: () => <PasoFin mes={mes} dicho={mesDicho} guardado={guardado} viaja={viaja} siembra={siembra} semilla={elegida} capas={foto.capas} frase={frase.trim()} />,
  };

  return (
    <>
      <Encima
        titulo={`Tu cosecha de ${mesSolo(mes)}`} x={x} y={y} tapada={!!hoja} alCerrar={alCerrar}
        clase={paso === 'frasco' && servido !== 'si' ? 'sirviendo' : ''}
        alTeclear={(k) => (k === 'ArrowRight' ? ir(en + 1) : k === 'ArrowLeft' && ir(en - 1))}
      >
        <header className="cs-arriba">
          <div className="cs-pasos">
            {pasos.map((q, i) => (
              <button key={q} type="button" className={i <= en ? 'va' : undefined} aria-current={i === en || undefined} aria-label={`Pantalla ${i + 1} de ${pasos.length}`} onClick={() => ir(i)} />
            ))}
          </div>
          <button type="button" className="boton-icono" onClick={alCerrar} aria-label="Cerrar">
            <Icono nombre="cerrar" />
          </button>
        </header>
        <div className="cs-tira" ref={tira} onScroll={alRodar} onScrollEnd={alParar} onTouchStart={() => (va.current = null)}>
          {pasos.map((q, i) => (
            <section key={q} className={i === en ? 'aqui' : undefined} inert={i !== en}>
              {pantalla[q]()}
            </section>
          ))}
        </div>
        <div className="cs-abajo">
          {nota && <p className="cs-nota">{nota}</p>}
          {antes}
          <button type="button" className="boton" onClick={alSeguir}>
            {boton}
          </button>
          <div className="cs-pie">
            {otro ? (
              <button type="button" className="enlace" onClick={otro.accion}>
                {otro.texto}
              </button>
            ) : (
              dice && <small>{dice}</small>
            )}
          </div>
        </div>
      </Encima>
      {hoja === 'nombre' && <HojaNombre mes={mesSolo(mes)} propuestos={foto.nombres.map((n) => n.nombre)} actual={nombre} alCerrar={() => setHoja(null)} alPoner={(n) => cambiar((q) => conFrasco(q, mes, { nombre: n }))} />}
      {hoja === 'numeros' && <HojaNumeros f={f} mes={mes} alCerrar={() => setHoja(null)} />}
      {hoja === 'semilla' && <HojaSemilla mes={sigue} actual={elegida && !elegida.id ? elegida.texto : ''} alCerrar={() => setHoja(null)} alPoner={(t) => cambiar((q) => conFrasco(q, mes, { semilla: t ? { id: '', texto: t, meta: 0, antes: 0, fue: '' } : null }))} />}
      {hoja === 'compartir' && <HojaCompartir mes={mes} nombre={nombre} capas={foto.capas} alCerrar={() => setHoja(null)} />}
    </>
  );
}

// ---------- Las pantallas ----------

function Titulo({ h2, dice, children }: { h2: string; dice?: string; children: ReactNode }) {
  return (
    <>
      <div className="cs-titulo">
        <h2>{h2}</h2>
        {dice && <p>{dice}</p>}
      </div>
      {children}
    </>
  );
}

/** El dibujo, parado en una tabla. Se le dice cuánto alto tiene. */
function Mesa({ ancho = 350, min = 240, max = 430, children, encima }: { ancho?: number; min?: number; max?: number; children: (H: number) => ReactNode; encima?: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);
  const H = useCabe(caja as RefObject<HTMLElement | null>, ancho, min, max);
  return (
    <div className="cs-mesa" ref={caja}>
      <svg viewBox={`0 0 ${ancho} ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
        {children(H)}
      </svg>
      {encima}
    </div>
  );
}
const EnElCentro = ({ H, children }: { H: number; children: ReactNode }) => <g transform={`translate(${175 - 150 * Math.min(1.1, H / ALTO)} ${H - ALTO * Math.min(1.1, H / ALTO)}) scale(${Math.min(1.1, H / ALTO)})`}>{children}</g>;

const notaDeSemilla = (s: Semilla, { lleva, va }: Avance) =>
  va === 'flor' ? (s.id && s.antes ? 'Más que el mes anterior. Eso ya es tuyo.' : 'Eso ya es tuyo.') : va === 'crece' ? (!s.id || lleva > s.antes ? 'No llegó a la meta, pero creció.' : 'Fue menos que lo que querías, y no pasa nada.') : 'No pasa nada: la tierra sirve para otra.';

/** Cómo le fue a lo que se sembró el mes pasado. */
function PasoSemilla({ s, mes, antes, avance: { lleva, va } }: { s: Semilla; mes: string; antes: string; avance: Avance }) {
  const titulo = va === 'flor' ? 'Tu semilla floreció' : va === 'crece' ? (!s.id || lleva > s.antes ? 'Tu semilla creció' : 'Tu semilla sigue viva') : va === 'no' ? 'Esta vez no se dio' : `¿Cómo te fue con tu semilla?`;
  const dice = s.id
    ? `${CLASE[s.id].texto}: ${lleva ? `${CLASE[s.id].hizo.toLocaleLowerCase('es')} ${cuanto(s.id, lleva)}` : 'este mes no hubo'}. ${s.antes ? `En ${antes} fueron ${s.antes}.` : ''}`
    : `Para ${mes} sembraste: «${s.texto}»`;
  return (
    <Titulo h2={titulo} dice={dice.trim()}>
      <Mesa>
        {(H) => {
          const m = Math.min(2.1, (H - 6) / 154);
          return (
            <g transform={`translate(${175 - 60 * m} ${H - 2}) scale(${m})`}>
              <Matera con={va ? CRECE[va] : 'brote'} crece />
            </g>
          );
        }}
      </Mesa>
    </Titulo>
  );
}

interface DePasoFrasco {
  titulo: string;
  porque: string;
  capas: Parameters<typeof Frasco>[0]['capas'];
  tapa: string;
  aqui: boolean;
  servido: 'no' | 'va' | 'si';
  alServir: (como: 'va' | 'si') => void;
  alTocar: () => void;
}
function PasoFrasco({ titulo, porque, capas, tapa, aqui, servido, alServir, alTocar }: DePasoFrasco) {
  const caja = useRef<HTMLDivElement>(null);
  const H = useCabe(caja, 300, 326, 430);
  const { onda, chorro, tapa: laTapa, parar, servir } = useServir(H, ARRIBA);
  // Se sirve la primera vez que se llega aquí, después de que la pantalla se abra.
  useEffect(() => {
    if (!aqui || servido !== 'no') return;
    if (sinMovimiento()) return alServir('si');
    alServir('va');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aqui]);
  useLayoutEffect(() => {
    if (servido === 'va') servir(() => alServir('si'));
    else if (servido === 'si') parar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servido]);
  return (
    <Titulo h2={titulo} dice={porque}>
      <div className="cs-mesa" ref={caja}>
        <svg viewBox={`0 0 300 ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id="cs-nivel">
              <path ref={onda} />
            </clipPath>
          </defs>
          <Frasco capas={capas} alto={H} textos tapa={tapa} nivel="url(#cs-nivel)" laTapa={laTapa}>
            <rect ref={chorro} className="cs-chorro" x="145" width="10" y="-40" height="0" rx="5" />
          </Frasco>
        </svg>
        <button type="button" className="cs-toca" aria-label="Ver los números del mes" onClick={() => (servido === 'si' ? alTocar() : alServir('si'))} />
      </div>
    </Titulo>
  );
}

interface DeCora {
  cora: Corazonada | null;
  pregunta: boolean;
  mes: string;
  /** Con qué se pintan los frascos antes de tener permiso: los días, sin decir cómo estuvo el cielo */
  ejemplo: () => Omit<Corazonada, 'es'>;
}
function PasoCora({ cora, pregunta, mes, ejemplo }: DeCora) {
  const d = cora && DICE[cora.par];
  const [h2, dice] = pregunta
    ? ['¿Miro también tu cielo?', 'Busco si tu ánimo coincide con algo que haces']
    : !cora || !d
      ? ['Nada claro este mes', 'Miré, y nada coincidió lo suficiente']
      : { pregunta: ['Tengo una corazonada', d.dice], espera: ['Esta vez no se vio tan claro', `${d.eran}: puede que sí, puede que no`], confirmada: [`Se repitió en ${mes}`, d.otra], casualidad: ['Era casualidad', `${d.eran} no tenían que ver`] }[cora.es];
  const suyo = cora ?? ejemplo();
  return (
    <Titulo h2={h2} dice={dice}>
      <Mesa>{(H) => <Ovillos {...suyo} ve={!!cora && !pregunta} alto={H} />}</Mesa>
    </Titulo>
  );
}

interface DePasoFin {
  mes: string;
  dicho: string;
  guardado: boolean;
  viaja: boolean;
  siembra: boolean;
  semilla: Semilla | null;
  capas: Parameters<typeof Frasco>[0]['capas'];
  frase: string;
}
function PasoFin({ mes, dicho, guardado, viaja, siembra, semilla, capas, frase }: DePasoFin) {
  const [uno, dos] = [1, 2].map((n) => sumarMeses(mes, n));
  const titulo = guardado ? `${dicho} queda guardado` : siembra ? `¿Qué siembras para ${mesSolo(uno)}?` : `Guarda tu ${mesSolo(mes)}`;
  const meta = semilla && laMeta(semilla);
  const dice = semilla ? `${semilla.texto}${semilla.fue ? `: ${ASI_FUE[semilla.fue].toLocaleLowerCase('es')}` : meta ? `: ${meta}` : ''}` : !siembra ? 'En el frasco, con su nombre' : guardado ? 'Sin semilla este mes' : 'Escoge una sola cosa';
  return (
    <Titulo h2={titulo} dice={dice}>
      <Mesa>
        {(H) => {
          if (!guardado && siembra) {
            const m = Math.min(2, (H - 6) / 150);
            return (
              <g transform={`translate(${175 - 60 * m} ${H - 2}) scale(${m})`}>
                <Matera con={semilla ? 'planta' : 'tierra'} crece />
              </g>
            );
          }
          const [s, grande] = [0.36, Math.min(1, (H - 20) / ALTO) * 0.9];
          const abajo = H - ALTO * s;
          return (
            <>
              {guardado && (
                <>
                  {semilla ? (
                    <g transform={`translate(115 ${H - 2})`}>
                      <Matera con={semilla.fue ? CRECE[semilla.fue] : 'planta'} />
                    </g>
                  ) : (
                    <g transform={`translate(121 ${abajo}) scale(${s})`}>
                      <Puesto mes={mayuscula(mesCorto(uno))} />
                    </g>
                  )}
                  <g transform={`translate(239 ${abajo}) scale(${s})`}>
                    <Puesto mes={mayuscula(mesCorto(dos))} />
                  </g>
                </>
              )}
              <g className="cs-viaja" style={{ transform: viaja ? `translate(3px, ${abajo}px) scale(${s})` : `translate(${175 - 150 * grande}px, ${H - ALTO * grande - 2}px) scale(${grande})` }}>
                <Frasco capas={capas} tapa={mayuscula(mesCorto(mes))} papel={frase || undefined} />
              </g>
            </>
          );
        }}
      </Mesa>
    </Titulo>
  );
}
