import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Toque } from 'react';
import { cuantos, hm } from '../../base/formato';
import { sinMovimiento } from '../../base/movimiento';
import Icono from '../../piezas/Icono';
import { useCartelera } from '../cartelera';
import { Mono } from '../dibujos/Cometa';
import Cielo, { type ControlCielo } from './Cielo';
import { CLIMAS, lanaDe } from './climas';
import { useAnimo } from './contexto';
import { CADA_LADO, columnaDe, conNoche, elComun, HORAS, respuesta, type DiaDormido, type Lado } from './dormir';
import { EN_REPOSO } from './Hoy';
import { Puntos } from './Tejido';
import type { Punto } from './tipos';

const LANA = Array<string>(7).fill('var(--lana)');
/** En el dibujo: lo ancho de cada hora, y lo alto de cada fila de moños. */
const [HORA, FILA] = [60, 15];
const centro = (c: number) => (c + 0.5) / HORAS.length;
const NOMBRE = ['4 h o menos', '5 h', '6 h', '7 h', '8 h', '9 h o más'];
/** Lo que tarda el hilo en pasearse por las horas al abrir. */
const PASEO_MS = 2100;
/** Lo recomendado para un adulto, mientras no se sepa cuánto quiere dormir. */
const META = 420;

/** Cuánto dormí contra cómo estuvo mi cielo. El dedo lleva el hilo de la cometa por las horas, y el cielo cambia. */
export default function DormirYCielo({ alCielo }: { alCielo: (p: Punto) => void }) {
  const { datos, hoy } = useAnimo();
  const noches = useCartelera('noches');
  const meta = useCartelera('metaDeSueno')?.[0]?.min ?? META;
  const dias = useMemo(() => conNoche(datos.marcas, noches ?? [], hoy), [datos.marcas, noches, hoy]);
  return dias.length ? <Horas dias={dias} meta={meta} alCielo={alCielo} /> : <SinDias hayNoches={noches && !!noches.length} />;
}

function Cabeza() {
  const { volver } = useAnimo();
  return (
    <header className="cabeza">
      <button type="button" className="boton-icono" onClick={volver} aria-label="Volver">
        <Icono nombre="atras" />
      </button>
      <h1>Dormir y mi cielo</h1>
    </header>
  );
}

/** Todavía no hay un día con las dos cosas. `hayNoches` es null si no se tiene dónde anotarlas. */
function SinDias({ hayNoches }: { hayNoches: boolean | null }) {
  const { noche, ir, irA } = useAnimo();
  return (
    <main className="contenido a-hoy an">
      <Cielo inicio={EN_REPOSO} noche={noche} cola={LANA} quieta ancla={0.5}>
        <Cabeza />
      </Cielo>
      <div className="a-panel an-sin">
        <h2>¿Se te nota cuando duermes bien?</h2>
        <p>Aquí se juntan las horas que duermes con cómo estuvo tu cielo ese día. {hayNoches ? 'Ya hay noches anotadas: falta marcar el cielo.' : 'Falta anotar cómo duermes.'}</p>
        {hayNoches ? (
          <button type="button" className="boton" onClick={() => ir('hoy')}>
            Marcar mi cielo
          </button>
        ) : (
          hayNoches === false && (
            <button type="button" className="boton" onClick={() => irA('salud', 'dormir')}>
              Anotar cómo dormí
            </button>
          )
        )}
      </div>
    </main>
  );
}

function Horas({ dias, meta, alCielo }: { dias: readonly DiaDormido[]; meta: number; alCielo: (p: Punto) => void }) {
  const { noche } = useAnimo();
  const columnas = useMemo(() => HORAS.map((_, c) => dias.filter((d) => columnaDe(d.min) === c)), [dias]);
  const r = useMemo(() => respuesta(dias, meta), [dias, meta]);
  const llenas = columnas.flatMap((l, c) => (l.length ? [c] : []));
  /** Se queda donde más noches hay de las que llegan a la meta; si no hay, donde más hay. */
  const [final] = useState(() => {
    const largas = llenas.filter((c) => (HORAS[c] + 1) * 60 > meta);
    return (largas.length ? largas : llenas).reduce((a, b) => (columnas[b].length > columnas[a].length ? b : a));
  });
  const [cual, setCual] = useState(() => (sinMovimiento() ? final : llenas[0]));

  const cielo = useRef<ControlCielo>(null);
  const horas = useRef<HTMLDivElement>(null);
  /** Dónde va el hilo ahora, y a dónde va */
  const x = useRef(centro(cual));
  const cuadro = useRef(0);
  const poner = (n: number) => {
    x.current = n;
    const [a, b] = [horas.current!, horas.current!.parentElement!];
    // El cielo va de orilla a orilla, y las horas no.
    cielo.current?.halar((a.offsetLeft + n * a.clientWidth) / b.clientWidth);
    a.style.setProperty('--x', `${n * 100}%`);
  };
  const parar = () => cancelAnimationFrame(cuadro.current);
  /** El hilo se corre hasta ahí. Por donde pasa, cambia el cielo. */
  const llevar = (a: number, ms: number) => {
    parar();
    if (sinMovimiento()) return poner(a);
    const [de, desde] = [x.current, performance.now()];
    const paso = (ahora: number) => {
      const t = Math.min(1, Math.max(0, ahora - desde) / ms);
      const suave = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
      poner(de + (a - de) * suave);
      setCual(Math.min(5, Math.floor(x.current * 6)));
      if (t < 1) cuadro.current = requestAnimationFrame(paso);
    };
    cuadro.current = requestAnimationFrame(paso);
  };
  // Al abrir, el hilo se pasea de las noches más cortas a las largas.
  useEffect(() => {
    poner(x.current);
    const t = setTimeout(() => llevar(centro(final), PASEO_MS), 700);
    const mide = new ResizeObserver(() => poner(x.current));
    mide.observe(horas.current!);
    return () => {
      clearTimeout(t);
      parar();
      mide.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const suyos = columnas[cual];
  const comun = useMemo(() => elComun(suyos), [suyos]);
  const punto = comun?.punto;
  const [inicio] = useState(() => punto ?? EN_REPOSO);
  useEffect(() => {
    if (!punto) return;
    cielo.current?.ir(punto);
    alCielo(punto);
  }, [punto, alCielo]);

  /** Dónde empezó el dedo, y a dónde va el hilo si ya lo lleva. Si el dedo sube o baja, rueda la pantalla y aquí no pasa nada. */
  const dedo = useRef<{ x: number; va?: number } | null>(null);
  const donde = (e: Toque) => {
    const { left, width } = horas.current!.getBoundingClientRect();
    return Math.min(0.999, Math.max(0.001, (e.clientX - left) / width));
  };
  const alTocar = (e: Toque<HTMLDivElement>) => {
    if (!e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dedo.current = { x: e.clientX };
  };
  const alMover = (e: Toque<HTMLDivElement>) => {
    const d = dedo.current;
    if (!d || (d.va === undefined && Math.abs(e.clientX - d.x) < 5)) return;
    const empieza = d.va === undefined;
    d.va = donde(e);
    if (sinMovimiento()) {
      poner(d.va);
      return setCual(Math.floor(d.va * 6));
    }
    if (!empieza) return;
    // El hilo alcanza al dedo y lo sigue: si estaba lejos, no salta.
    parar();
    const paso = () => {
      const va = dedo.current?.va;
      if (va === undefined) return;
      poner(x.current + (va - x.current) * 0.34);
      setCual(Math.min(5, Math.floor(x.current * 6)));
      cuadro.current = requestAnimationFrame(paso);
    };
    cuadro.current = requestAnimationFrame(paso);
  };
  const alSoltar = (e: Toque<HTMLDivElement>) => {
    const d = dedo.current;
    dedo.current = null;
    if (!d || (e.type === 'pointercancel' && d.va === undefined)) return;
    llevar(centro(Math.floor((e.type === 'pointercancel' ? x.current : donde(e)) * 6)), 260);
  };
  const alTeclear = (e: KeyboardEvent) => {
    const a = { ArrowLeft: cual - 1, ArrowDown: cual - 1, ArrowRight: cual + 1, ArrowUp: cual + 1, Home: 0, End: 5 }[e.key];
    if (a === undefined) return;
    e.preventDefault();
    llevar(centro(Math.min(5, Math.max(0, a))), 240);
  };

  const dice = comun ? CLIMAS[comun.clima].nombre : 'Sin noches así';
  const masDias = comun ? `${comun.veces} de ${cuantos(suyos.length, 'día', 'días')}` : 'En ocho semanas';
  /** Hasta dónde llega la columna más alta */
  const alto = Math.max(4, ...columnas.map((l) => Math.ceil(l.length / 2))) * FILA + 10;
  const laMeta = Math.min(6, Math.max(0, meta / 60 - HORAS[0]));
  return (
    <main className="contenido a-hoy an">
      <Cielo inicio={inicio} noche={noche} cola={LANA} quieta ancla={0.2} control={cielo}>
        <Cabeza />
      </Cielo>
      <div className="a-panel" style={{ '--lana': lanaDe(punto ?? inicio) } as CSSProperties}>
        <div className="an-dice">
          <p><span className="suave">Dormiste</span> <b>{NOMBRE[cual]}</b></p>
          <p key={dice}><b>{dice}</b> <span className="suave">{masDias}</span></p>
        </div>
        <div
          className="an-horas" ref={horas} role="slider" tabIndex={0} aria-label="Horas que dormí"
          aria-valuemin={0} aria-valuemax={5} aria-valuenow={cual} aria-valuetext={`${NOMBRE[cual]}: ${dice}. ${masDias}`}
          onPointerDown={alTocar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} onKeyDown={alTeclear}
        >
          <svg viewBox={`0 0 ${HORA * 6} ${alto + 26}`} aria-hidden="true" focusable="false">
            <path className="an-meta" d={`M${laMeta * HORA} 2V${alto + 4}`} />
            {columnas.map((l, c) => (
              <g key={c} data-suya={c === cual || undefined}>
                <rect className="an-suya" x={c * HORA + 3} y="0" width={HORA - 6} height={alto + 26} rx="13" />
                {l.map((d, i) => (
                  <g key={d.fecha} transform={`translate(${(c + 0.5) * HORA + (i % 2 ? 12.2 : -12.2)} ${alto - 5 - Math.floor(i / 2) * FILA})`}>
                    <g className="an-mono" style={{ '--n': i, '--c': c } as CSSProperties}><Mono color={lanaDe(d.punto)} transform="scale(.56)" /></g>
                  </g>
                ))}
                <text x={(c + 0.5) * HORA} y={alto + 19}>{HORAS[c]} h{c === 5 ? '+' : ''}</text>
              </g>
            ))}
          </svg>
          <i className="an-hilo" />
        </div>
        <p className="an-pie suave">Cada moño es un día, del color de tu cielo. La raya es tu meta: {hm(meta)}.</p>
        <section className="an-respuesta">
          {r.es === 'falta' ? (
            <>
              <h2>Todavía no se sabe</h2>
              <p>
                Van {cuantos(r.largas.dias.length, 'día', 'días')} de {hm(meta)} o más y {r.cortas.dias.length} de menos. Con {CADA_LADO} de cada uno te digo si se nota.
              </p>
            </>
          ) : (
            <>
              <h2>{r.es === 'si' ? `Con ${hm(meta)} o más, tu cielo sale más claro` : 'Por ahora no se nota diferencia'}</h2>
              <Tira titulo={`${hm(meta)} o más`} lado={r.largas} />
              <Tira titulo={`Menos de ${hm(meta)}`} lado={r.cortas} />
              <p className="suave">
                {r.es === 'si' ? 'Van juntos, pero eso no dice cuál trae a cuál: un día duro también quita el sueño.' : 'Lo que cambia tu cielo puede ser otra cosa.'} Son tus últimas ocho semanas.
              </p>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

/** Los días de un lado, tejidos en una sola tira: de los más claros a los más duros. */
function Tira({ titulo, lado: { dias, claros } }: { titulo: string; lado: Lado }) {
  return (
    <div className="an-tira">
      <p><b>{titulo}</b> <span>{claros} de {dias.length} días claros</span></p>
      <div aria-hidden="true">
        {dias.map((d) => <i key={d.fecha} style={{ background: lanaDe(d.punto) }} />)}
        <Puntos ancho={9} alto={5} />
      </div>
    </div>
  );
}
