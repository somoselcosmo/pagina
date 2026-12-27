/* Medirme: qué se mide, cuándo toca y la medición guiada, un paso a la vez. */
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Icono from '../../src/piezas/Icono';
import { conMetro, conPulso, laSilla, plancha, silla, type Actividad, type Cosas } from './actividades';
import { cifra, compara, diaMes, enUnMes, pulsoDe } from './cuentas';
import type { Cuerpo } from './cuerpo';
import { IDS, type Id, type Toma } from './datos';
import { Quieto, useAncho } from './Dibujo';
import Escena from './Escena';
import { Queda, Trazos } from './Medida';
import { Grande, MasMenos } from './piezas';
import { MEDIDA } from './textos';

const CUADRO: [number, number] = [1.14, 1.02];
const POSE: Record<Id, { c: Cuerpo; cosas?: Cosas; conCinta?: boolean }> = {
  pulso: { c: conPulso(), cosas: laSilla() }, silla: { c: silla(0.6), cosas: laSilla() }, plancha: { c: plancha() }, cintura: { c: conMetro(), conCinta: true },
};

export default function Medirme({ hoy, alMedir }: { hoy?: Toma; alMedir: (ids: Id[]) => void }) {
  const cuando = hoy && diaMes(enUnMes(hoy.fecha)).split(' ');
  return (
    <>
      <h2 className="f-pregunta">{cuando ? '¿Cuándo me mido otra vez?' : 'Tu punto de partida'}</h2>
      <Grande en={cuando ? [`El ${cuando[0]}`, cuando.slice(1).join(' ')] : ['Cuatro', 'medidas']} abre />
      <p className="f-bajo">{cuando ? 'Una vez al mes, siempre de la misma forma: así la comparación es justa.' : 'Son unos 15 minutos, y 10 son para descansar. En un mes las repites y ves qué cambió.'}</p>
      <button type="button" className={`boton f-medir${cuando ? ' boton-suave' : ''}`} onClick={() => alMedir([...IDS])}>{cuando ? 'Medirme otra vez hoy' : 'Medirme por primera vez'}</button>
      <ul className="f-poses">
        {IDS.map((id) => (
          <li key={id}>
            <button type="button" onClick={() => alMedir([id])} aria-label={`Medir solo: ${MEDIDA[id].titulo}`}>
              <Quieto {...POSE[id]} cuadro={CUADRO} lineas={5} />
              <span className="f-pose-dice"><strong>{MEDIDA[id].titulo}</strong>{MEDIDA[id].dura}</span>
              {hoy?.[id] ? <span className="f-pose-va"><b>{cifra(hoy[id])}</b>{MEDIDA[id].unidad}</span> : <Icono nombre="adelante" tamano={18} grosor={2.4} />}
            </button>
          </li>
        ))}
      </ul>
      <p className="f-pie">Necesitas una silla sin brazos y un metro. Toca una medida para hacer solo esa.</p>
    </>
  );
}

// ---------- La medición ----------

const vaiven = (t: number, dura: number) => (1 - Math.cos((2 * Math.PI * t) / dura)) / 2;
type Viva = Pick<Actividad, 'en' | 'cosas' | 'foto' | 'avanza'>;
const [EMPIEZA, DURA]: [Record<Id, number>, number] = [{ pulso: 72, silla: 14, plancha: 30, cintura: 85 }, 30];

/** Para no tener que mirar la pantalla: vibra y pita. */
let sonido: AudioContext | undefined;
function avisa(larga = false) {
  navigator.vibrate?.(larga ? [180, 90, 180] : 40);
  try {
    sonido ??= new AudioContext();
    const [o, g, t] = [sonido.createOscillator(), sonido.createGain(), sonido.currentTime];
    o.frequency.value = larga ? 880 : 620;
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (larga ? 0.6 : 0.14));
    o.connect(g).connect(sonido.destination);
    o.start(t);
    o.stop(t + 0.7);
  } catch { /* sin sonido también sirve */ }
}

/** Llama en cada cuadro con los segundos que van, hasta que conteste que ya. */
function useReloj(alCuadro: (s: number) => boolean | void) {
  const ultimo = useRef(alCuadro);
  ultimo.current = alCuadro;
  useEffect(() => {
    const desde = performance.now();
    let id = 0;
    const cuadro = () => { if (!ultimo.current((performance.now() - desde) / 1000)) id = requestAnimationFrame(cuadro); };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, []);
}

/** Que la pantalla no se apague: en la silla y en la plancha nadie la toca, y apagada no suena. */
function useDespierta() {
  useEffect(() => {
    let [seguro, sigue]: [WakeLockSentinel | undefined, boolean] = [undefined, true];
    const pide = () => {
      if (document.visibilityState === 'visible') navigator.wakeLock?.request('screen').then((s) => { if (sigue) seguro = s; else void s.release(); }, () => {});
    };
    pide();
    document.addEventListener('visibilitychange', pide);
    return () => { sigue = false; document.removeEventListener('visibilitychange', pide); void seguro?.release(); };
  }, []);
}

function CuentaAtras({ de, alFin }: { de: number; alFin: () => void }) {
  const [n, setN] = useState(de);
  useReloj((s) => {
    const falta = de - Math.floor(s);
    if (falta <= 0) { avisa(true); alFin(); return true; }
    if (falta !== n) { avisa(); setN(falta); }
  });
  return <div className="f-cuenta" aria-live="assertive"><b key={n}>{n}</b></div>;
}

/** Treinta segundos tocando la pantalla con cada latido. */
function Latidos({ hace, alTocar, alFin }: { hace?: number; alTocar: () => void; alFin: (n?: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [falta, aguja] = [useRef<HTMLElement>(null), useRef<SVGPathElement>(null)];
  const [toques, setToques] = useState<number[]>([]);
  const lista = useRef<number[]>([]);
  const desde = useRef(performance.now());
  const w = useAncho(caja);
  const x = (s: number) => (1 + (s / DURA) * (w - 2)).toFixed(1);
  useReloj((s) => {
    falta.current!.textContent = String(Math.max(0, Math.ceil(DURA - s)));
    aguja.current?.setAttribute('d', `M${x(Math.min(DURA, s))} 30V72`);
    if (s < DURA) return;
    avisa(true);
    alFin(pulsoDe(lista.current));
    return true;
  });
  const toca = () => {
    const s = (performance.now() - desde.current) / 1000;
    if (s - (lista.current.at(-1) ?? -1) < 0.25) return;
    lista.current = [...lista.current, s];
    setToques(lista.current);
    navigator.vibrate?.(10);
    alTocar();
  };
  return (
    <>
      <div className="f-corre">
        <p className="f-van-ya"><b>{toques.length}</b>latidos</p>
        <p className="f-faltan">Faltan <b ref={falta}>{DURA}</b> s</p>
        <div ref={caja} className="f-en-vivo">{w > 0 && <svg width={w} height="74" className="f-trazos pulso" aria-hidden="true">{hace && <path className="antes" d={Array.from({ length: Math.floor((DURA * hace) / 60) }, (_, i) => `M${x((i * 60) / hace)} 22v-12`).join('')} />}<path className="piso" d={`M0 71.5H${w}`} /><path className="hoy" d={toques.map((s) => `M${x(s)} 70v-28`).join('')} /><path ref={aguja} className="f-aguja" /></svg>}</div>
      </div>
      <button type="button" className="f-toque" onPointerDown={toca} onClick={(e) => e.detail === 0 && toca()}>Toca aquí con cada latido</button>
    </>
  );
}

/** Treinta segundos sin tocar nada: las manos van en los hombros. El cuerpo gris va al ritmo de hace un mes. */
function Silla({ hace, alFin }: { hace?: number; alFin: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [falta, iba, aguja] = [useRef<HTMLElement>(null), useRef<HTMLElement>(null), useRef<SVGPathElement>(null)];
  const w = useAncho(caja);
  useReloj((s) => {
    falta.current!.textContent = String(Math.max(0, Math.ceil(DURA - s)));
    if (hace) iba.current!.textContent = String(Math.min(hace, Math.floor((s * hace) / DURA)));
    aguja.current?.setAttribute('d', `M${(1 + (Math.min(DURA, s) / DURA) * (w - 2)).toFixed(1)} 0V34`);
    if (s < DURA) return;
    avisa(true);
    alFin();
    return true;
  });
  const c = (w - 2) / (hace ?? 1) / 4;
  return (
    <>
      <div className="f-corre">
        <p className="f-van-ya"><b ref={falta}>{DURA}</b>segundos</p>
        <p className="f-faltan">{hace && <>Hace un mes ibas en <b ref={iba}>0</b></>}</p>
        {hace && <div ref={caja} className="f-en-vivo f-bajito">{w > 0 && <svg width={w} height="38" className="f-trazos silla" aria-hidden="true"><path className="antes" d={`M1 33${`c${c} 0 ${c} -26 ${2 * c} -26s${c} 26 ${2 * c} 26`.repeat(hace)}`} /><path ref={aguja} className="f-aguja" /></svg>}</div>}
      </div>
      <p className="f-voz">Cuenta en voz alta. Cuando suene, para.</p>
    </>
  );
}

/** El tiempo que aguanto, contra lo que aguanté hace un mes. */
function Aguante({ hace, alFin }: { hace?: number; alFin: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const [van, linea] = [useRef<HTMLElement>(null), useRef<SVGPathElement>(null)];
  const vieja = useRef<SVGPathElement>(null);
  const segundos = useRef(0);
  const [paso, setPaso] = useState(false);
  const w = useAncho(caja);
  useReloj((s) => {
    segundos.current = s;
    van.current!.textContent = String(Math.floor(s));
    if (hace && !paso && s > hace) { setPaso(true); avisa(); }
    if (!w) return;
    const x = (t: number) => (1 + (t / Math.max(60, (hace ?? 0) * 1.3, s * 1.06)) * (w - 2)).toFixed(1);
    const raya = (t: number, y: number, alto: number) => `M1 ${y}H${x(t)}${Array.from({ length: Math.floor(t / 10) + 1 }, (_, i) => `M${x(i * 10)} ${y}v${-alto * 0.45}`).join('')}M${x(t)} ${y}v${-alto}`;
    linea.current!.setAttribute('d', raya(s, 70, 28));
    if (hace) vieja.current!.setAttribute('d', raya(hace, 22, 13));
  });
  return (
    <>
      <div className="f-corre">
        <p className="f-van-ya"><b ref={van}>0</b>segundos</p>
        <p className="f-faltan" aria-live="polite">{hace ? (paso ? `Ya pasaste los ${hace}` : `Hace un mes, ${hace}`) : ''}</p>
        <div ref={caja} className="f-en-vivo">{w > 0 && <svg width={w} height="74" className="f-trazos plancha" aria-hidden="true"><path ref={vieja} className="antes" /><path ref={linea} className="hoy" /></svg>}</div>
      </div>
      <button type="button" className="f-toque" onClick={() => { avisa(true); alFin(Math.max(1, Math.floor(segundos.current))); }}>Toca aquí cuando pares</button>
    </>
  );
}

/** El metro: se corre con el dedo y se lee en la raya. */
function Metro({ n, alCambiar }: { n: number; alCambiar: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const w = useAncho(caja);
  const [cm, tocado] = [15, useRef<{ x: number; n: number } | undefined>(undefined)];
  const cabe = (v: number) => Math.min(180, Math.max(40, Math.round(v * 2) / 2));
  const [de, a] = [Math.floor(n - w / cm / 2) - 1, Math.ceil(n + w / cm / 2) + 1];
  const mueve = (e: PointerEvent) => tocado.current && alCambiar(cabe(tocado.current.n - (e.clientX - tocado.current.x) / cm));
  const tecla = (e: KeyboardEvent) => { const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); alCambiar(cabe(n + d)); } };
  return (
    <div
      className="f-metro" ref={caja} role="slider" tabIndex={0} aria-label="Centímetros de cintura" aria-valuemin={40} aria-valuemax={180} aria-valuenow={n} aria-valuetext={`${cifra(n)} centímetros`} onKeyDown={tecla}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); tocado.current = { x: e.clientX, n }; }} onPointerMove={mueve} onPointerUp={() => { tocado.current = undefined; }} onPointerCancel={() => { tocado.current = undefined; }}
    >
      {w > 0 && (
        <svg width={w} height="66" aria-hidden="true">
          <path className="piso" d={`M0 .5H${w}M0 65.5H${w}`} />
          {Array.from({ length: a - de + 1 }, (_, i) => de + i).map((v) => {
            const x = w / 2 + (v - n) * cm;
            return <g key={v} transform={`translate(${x.toFixed(1)})`}><path className="raya" d={`M0 1v${v % 5 ? 13 : 22}M${cm / 2} 1v7`} />{v % 5 === 0 && <text y="46" textAnchor="middle">{v}</text>}</g>;
          })}
          <path className="f-aguja" d={`M${w / 2} 0V66`} />
        </svg>
      )}
    </div>
  );
}

type Fase = 'lee' | 'cuenta' | 'corre' | 'queda';
function Paso({ id, hace, dice, alSeguir }: { id: Id; hace?: number; dice: string; alSeguir: (n: number) => void }) {
  const m = MEDIDA[id];
  const [fase, setFase] = useState<Fase>(id === 'cintura' ? 'queda' : 'lee');
  const [n, setN] = useState(hace ?? EMPIEZA[id]);
  const [pocos, setPocos] = useState(false);
  const [toques, setToques] = useState(0);
  const empezo = useRef(0);
  const viva = useMemo((): Viva => ({
    pulso: { en: conPulso, cosas: laSilla, foto: 0, avanza: 0 },
    // Mientras corre el tiempo es el cuerpo de hace un mes, a su ritmo. Si no hay, espera sentado.
    silla: { en: (t: number) => silla(!empezo.current ? vaiven(t, 2.8) : hace ? vaiven((performance.now() - empezo.current) / 1000, DURA / hace) : 0), cosas: laSilla, foto: 0, avanza: 0 },
    plancha: { en: (t: number) => plancha(Math.sin(t * 1.9)), foto: 0, avanza: 0 },
    cintura: { en: conMetro, foto: 0, avanza: 0 },
  })[id], [id, hace]);
  const pasaA = (f: Fase) => { empezo.current = f === 'corre' ? performance.now() : 0; setFase(f); };
  const listo = (cuantos?: number) => {
    setPocos(!cuantos);
    if (cuantos) setN(Math.min(300, cuantos));
    pasaA(cuantos ? 'queda' : 'lee');
  };
  const cambio = hace ? compara(id, hace, n) : undefined;
  const [parte, tope] = { pulso: [0.28, 216], silla: [0.28, 216], plancha: [0.36, 270], cintura: [0.25, 190] }[id];
  const alto = Math.min(window.innerHeight * parte, tope);
  return (
    <>
      <div className="f-paso" data-sombra={(fase === 'corre' && id === 'silla' && !!hace) || undefined} data-par={fase === 'corre' && id === 'pulso' ? toques % 2 : undefined}>
        <h2>{m.titulo}</h2>
        {id === 'cintura' ? <div className="f-escena f-con-metro" style={{ height: alto }}><Quieto {...POSE.cintura} className="yo" lineas={7} /></div> : <Escena que={viva} alto={alto} cielo={id === 'plancha' ? 0.42 : id === 'pulso' ? 0.86 : 1.06} en={id === 'plancha' ? 0.5 : 0.46} sigue />}
        {fase === 'lee' && <>{pocos && <p className="f-como f-otra" role="alert">No alcancé a contar suficientes latidos. Inténtalo otra vez.</p>}<ol className="f-ojo">{m.como.map((c) => <li key={c}>{c}</li>)}</ol></>}
        {fase === 'cuenta' && <CuentaAtras de={id === 'plancha' ? 5 : 3} alFin={() => pasaA('corre')} />}
        {fase === 'corre' && id === 'plancha' && <Aguante hace={hace} alFin={listo} />}
        {fase === 'corre' && id === 'silla' && <Silla hace={hace} alFin={() => pasaA('queda')} />}
        {fase === 'corre' && id === 'pulso' && <Latidos hace={hace} alFin={listo} alTocar={() => setToques(toques + 1)} />}
        {fase === 'queda' && (
          <>
            {id === 'cintura' && <p className="f-como">{m.como.join(' ')}</p>}
            {id === 'silla' && <p className="f-como f-otra">¿Cuántas veces te paraste?</p>}
            <MasMenos n={n} de={m.unidad} que={m.toque} paso={id === 'cintura' ? 0.5 : 1} min={1} max={300} alCambiar={setN} />
            {id === 'cintura' && <Metro n={n} alCambiar={setN} />}
            {cambio && <div className="f-medida" data-corre><span className="f-medida-dice"><strong>Contra hace un mes</strong><Queda queda={cambio.queda} /><span>{cambio.dice}</span></span><Trazos {...{ id, hoy: n }} antes={hace} /></div>}
          </>
        )}
      </div>
      <footer className="f-botones">
        {fase === 'lee' && <button type="button" className="boton" onClick={() => { avisa(); setPocos(false); pasaA(id === 'pulso' ? 'corre' : 'cuenta'); }}>{id === 'plancha' ? 'Empezar' : 'Empezar los 30 segundos'}</button>}
        {(fase === 'cuenta' || fase === 'corre') && <button type="button" className="enlace" onClick={() => listo({ pulso: 72, silla: 17, plancha: 48, cintura: 88 }[id])}>Saltar el tiempo (solo en el boceto)</button>}
        {fase === 'queda' && <><button type="button" className="boton" onClick={() => alSeguir(n)}>{dice}</button>{id !== 'cintura' && <button type="button" className="enlace" onClick={() => pasaA('lee')}>Repetir</button>}</>}
      </footer>
    </>
  );
}

export function Medicion({ ids, hace, alTerminar, alSalir }: { ids: Id[]; hace?: Toma; alTerminar: (v: Partial<Record<Id, number>>) => void; alSalir: () => void }) {
  useDespierta();
  const [lista, setLista] = useState(ids);
  const [paso, setPaso] = useState(ids.length > 1 ? -1 : 0);
  const [valores, setValores] = useState<Partial<Record<Id, number>>>({});
  const id = lista[paso];
  const sigue = (n?: number) => {
    const v = n ? { ...valores, [id]: n } : valores;
    setValores(v);
    if (paso + 1 < lista.length) setPaso(paso + 1);
    else if (Object.keys(v).length) alTerminar(v);
    else alSalir();
  };
  const lleva = Object.keys(valores).length > 0;
  return (
    <div className="f-encima" role="dialog" aria-modal="true" aria-label="Medirme">
      <header className="cabeza">
        <button type="button" className="boton-icono" onClick={() => (lleva ? alTerminar(valores) : alSalir())} aria-label={lleva ? 'Salir y guardar lo que llevas' : 'Salir'}><Icono nombre="cerrar" /></button>
        <div className="f-van-pasos" role="img" aria-label={paso < 0 ? `${lista.length} medidas` : `Medida ${paso + 1} de ${lista.length}`}>{lista.length > 1 && lista.map((x, i) => <i key={x} data-ya={i < paso || undefined} data-va={i === paso || undefined} />)}</div>
        {paso >= 0 && lista.length > 1 ? <button type="button" className="enlace" onClick={() => sigue()}>Saltar</button> : <span className="f-hueco" />}
      </header>
      {paso < 0 ? (
        <>
          <div className="f-paso">
            <Grande en={['Antes de', 'empezar']} />
            <ul className="f-ojo">
              <li><b>Si el médico te pidió no hacer esfuerzo,</b> haz solo el pulso y la cintura.</li>
              <li><b>Para</b> si algo te duele, te mareas o te falta el aire.</li>
              <li><b>Ten a la mano</b> una silla sin brazos, contra la pared, y un metro.</li>
              <li><b>Descansa 10 minutos</b> en la silla. El pulso va primero, por eso.</li>
            </ul>
          </div>
          <footer className="f-botones">
            <button type="button" className="boton" onClick={() => setPaso(0)}>Ya descansé, empecemos</button>
            <button type="button" className="boton boton-suave" onClick={() => { setLista(['pulso', 'cintura']); setPaso(0); }}>Solo pulso y cintura</button>
          </footer>
        </>
      ) : <Paso key={id} id={id} hace={hace?.[id]} dice={paso + 1 < lista.length ? 'Guardar y seguir' : 'Guardar'} alSeguir={sigue} />}
    </div>
  );
}
