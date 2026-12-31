/* Cuánto dormí contra cómo estuvo mi cielo. El dedo lleva el hilo de la cometa por las horas, y el cielo cambia. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as Toque } from 'react';
import { cuantos } from '../../src/base/formato';
import { sinMovimiento } from '../../src/base/movimiento';
import { Mono } from '../../src/modulos/dibujos/Cometa';
import Cielo, { type ControlCielo } from '../../src/modulos/animo/Cielo';
import { CLIMAS, lanaDe } from '../../src/modulos/animo/climas';
import { useAnimo } from '../../src/modulos/animo/contexto';
import { Puntos } from '../../src/modulos/animo/Tejido';
import { hm } from '../../src/modulos/salud/sueno/cuentas';
import Icono from '../../src/piezas/Icono';
import { CADA_LADO, columnaDe, elComun, HORAS, juntar, respuesta, type Lado, type Noche } from './cuentas';

const LANA = Array<string>(7).fill('var(--lana)');
/** En el dibujo: lo ancho de cada hora, y lo alto de cada fila de moños. */
const [HORA, FILA] = [60, 15];
const centro = (c: number) => (c + 0.5) / HORAS.length;
const NOMBRE = ['4 h o menos', '5 h', '6 h', '7 h', '8 h', '9 h o más'];
const PASEO_MS = 2100;

export default function DormirYCielo({ noches, meta }: { noches: readonly Noche[]; meta: number }) {
  const { datos, hoy, noche, volver } = useAnimo();
  const dias = useMemo(() => juntar(datos.marcas, noches, hoy), [datos.marcas, noches, hoy]);
  const columnas = useMemo(() => HORAS.map((_, c) => dias.filter((d) => columnaDe(d.min) === c)), [dias]);
  const r = useMemo(() => respuesta(dias, meta), [dias, meta]);
  const llenas = columnas.flatMap((l, c) => (l.length ? [c] : []));
  /** Se abre donde más noches hay de las largas; si no hay, donde más hay. */
  const [final] = useState(() => {
    const largas = llenas.filter((c) => (c + 5) * 60 > meta);
    return (largas.length ? largas : llenas).reduce((a, b) => (columnas[b].length > columnas[a].length ? b : a), (largas.length ? largas : llenas)[0] ?? 3);
  });
  const [cual, setCual] = useState(() => (sinMovimiento() ? final : (llenas[0] ?? final)));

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
  }, []);

  const suyos = columnas[cual];
  const comun = useMemo(() => elComun(suyos), [suyos]);
  const punto = comun?.punto;
  const [inicio] = useState(() => punto ?? { viento: 0.36, altura: 0.66 });
  useEffect(() => {
    if (punto) cielo.current?.ir(punto);
  }, [punto]);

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
  const alto = Math.max(4, ...columnas.map((l) => Math.ceil(l.length / 2))) * FILA + 10;
  const laMeta = meta / 60 - 4;
  return (
    <main className="contenido a-hoy cs">
      <Cielo inicio={inicio} noche={noche} cola={LANA} quieta ancla={0.2} control={cielo}>
        <header className="cabeza">
          <button type="button" className="boton-icono" onClick={volver} aria-label="Volver a la ruana">
            <Icono nombre="atras" />
          </button>
          <h1>Dormir y mi cielo</h1>
        </header>
      </Cielo>
      <div className="a-panel" style={{ '--lana': lanaDe(punto ?? inicio) } as CSSProperties}>
        <div className="cs-dice">
          <p><span className="suave">Dormiste</span> <b>{NOMBRE[cual]}</b></p>
          <p key={dice}><b>{dice}</b> <span className="suave">{masDias}</span></p>
        </div>
        <div
          className="cs-horas" ref={horas} role="slider" tabIndex={0} aria-label="Horas que dormí"
          aria-valuemin={0} aria-valuemax={5} aria-valuenow={cual} aria-valuetext={`${NOMBRE[cual]}: ${dice}. ${masDias}`}
          onPointerDown={alTocar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar} onKeyDown={alTeclear}
        >
          <svg viewBox={`0 0 ${HORA * 6} ${alto + 26}`} aria-hidden="true" focusable="false">
            <path className="cs-meta" d={`M${laMeta * HORA} 2V${alto + 4}`} />
            {columnas.map((l, c) => (
              <g key={c} data-suya={c === cual || undefined}>
                <rect className="cs-suya" x={c * HORA + 3} y="0" width={HORA - 6} height={alto + 26} rx="13" />
                {l.map((d, i) => (
                  <g key={d.fecha} transform={`translate(${(c + 0.5) * HORA + (i % 2 ? 12.2 : -12.2)} ${alto - 5 - Math.floor(i / 2) * FILA})`}>
                    <g className="cs-mono" style={{ '--n': i, '--c': c } as CSSProperties}><Mono color={lanaDe(d.punto)} transform="scale(.56)" /></g>
                  </g>
                ))}
                <text x={(c + 0.5) * HORA} y={alto + 19}>{HORAS[c]} h{c === 5 ? '+' : ''}</text>
              </g>
            ))}
          </svg>
          <i className="cs-hilo" />
        </div>
        <p className="cs-pie suave">Cada moño es un día, del color de tu cielo. La raya es tu meta: {hm(meta)}.</p>
        <section className="cs-respuesta">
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
    <div className="cs-tira">
      <p><b>{titulo}</b> <span>{claros} de {dias.length} días claros</span></p>
      <div aria-hidden="true">
        {dias.map((d) => <i key={d.fecha} style={{ background: lanaDe(d.punto) }} />)}
        <Puntos ancho={9} alto={5} />
      </div>
    </div>
  );
}
