/* Lo que se ve mientras corre el tiempo de cada medida. */
import { useLayoutEffect, useRef, useState } from 'react';
import { useAncho } from '../Dibujo';
import { pulsoDe } from '../cuentas';
import { avisa } from './senal';

/** Lo que duran el pulso y la silla, en segundos. */
export const DURA = 30;
/** Lo de la otra vez: cuánto fue, y hace cuánto: «un mes». */
export interface Antes {
  n: number;
  hace: string;
}

/** Llama en cada cuadro con los segundos que van, hasta que conteste que ya. */
function useCuadros(alCuadro: (s: number) => boolean | void) {
  const ultimo = useRef(alCuadro);
  ultimo.current = alCuadro;
  useLayoutEffect(() => {
    const desde = performance.now();
    let id = requestAnimationFrame(function cuadro() {
      if (!ultimo.current((performance.now() - desde) / 1000)) id = requestAnimationFrame(cuadro);
    });
    return () => cancelAnimationFrame(id);
  }, []);
}

export function CuentaAtras({ de, alFin }: { de: number; alFin: () => void }) {
  const [n, setN] = useState(de);
  useCuadros((s) => {
    const falta = de - Math.floor(s);
    if (falta <= 0) {
      avisa(true);
      alFin();
      return true;
    }
    if (falta !== n) {
      avisa();
      setN(falta);
    }
  });
  return (
    <div className="sa-cuenta" aria-live="assertive">
      <b key={n}>{n}</b>
    </div>
  );
}

/** Dos toques más seguidos que esto son el mismo latido. */
const SEGUIDOS_S = 0.25;

/** Treinta segundos tocando la pantalla con cada latido. */
export function Latidos({ antes, alTocar, alFin }: { antes?: Antes; alTocar: () => void; alFin: (n?: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const falta = useRef<HTMLElement>(null);
  const aguja = useRef<SVGPathElement>(null);
  const [toques, setToques] = useState<number[]>([]);
  const lista = useRef<number[]>([]);
  const desde = useRef(performance.now());
  const w = useAncho(caja);
  const x = (s: number) => (1 + (s / DURA) * (w - 2)).toFixed(1);
  useCuadros((s) => {
    falta.current!.textContent = String(Math.max(0, Math.ceil(DURA - s)));
    aguja.current?.setAttribute('d', `M${x(Math.min(DURA, s))} 30V72`);
    if (s < DURA) return;
    avisa(true);
    alFin(pulsoDe(lista.current));
    return true;
  });
  const toca = () => {
    const s = (performance.now() - desde.current) / 1000;
    if (s - (lista.current.at(-1) ?? -1) < SEGUIDOS_S) return;
    lista.current = [...lista.current, s];
    setToques(lista.current);
    navigator.vibrate?.(10);
    alTocar();
  };
  return (
    <>
      <div className="sa-corre">
        <p className="sa-van-ya">
          <b>{toques.length}</b>
          {toques.length === 1 ? 'latido' : 'latidos'}
        </p>
        <p className="sa-faltan">
          Faltan <b ref={falta}>{DURA}</b> s
        </p>
        <div ref={caja} className="sa-en-vivo">
          {w > 0 && (
            <svg width={w} height="74" className="sa-trazos pulso" aria-hidden="true">
              {antes && <path className="antes" d={Array.from({ length: Math.floor((DURA * antes.n) / 60) }, (_, i) => `M${x((i * 60) / antes.n)} 22v-12`).join('')} />}
              <path className="piso" d={`M0 71.5H${w}`} />
              <path className="hoy" d={toques.map((s) => `M${x(s)} 70v-28`).join('')} />
              <path ref={aguja} className="sa-aguja" />
            </svg>
          )}
        </div>
      </div>
      <button type="button" className="sa-toque" onPointerDown={toca} onClick={(e) => e.detail === 0 && toca()}>
        Toca aquí con cada latido
      </button>
    </>
  );
}

/** Treinta segundos sin tocar nada: las manos van en los hombros. El cuerpo gris va al ritmo de la otra vez; la primera, solo corre el tiempo. */
export function Silla({ antes, alFin }: { antes?: Antes; alFin: () => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const falta = useRef<HTMLElement>(null);
  const iba = useRef<HTMLElement>(null);
  const aguja = useRef<SVGPathElement>(null);
  const w = useAncho(caja);
  useCuadros((s) => {
    falta.current!.textContent = String(Math.max(0, Math.ceil(DURA - s)));
    if (antes) iba.current!.textContent = String(Math.min(antes.n, Math.floor((s * antes.n) / DURA)));
    aguja.current?.setAttribute('d', `M${(1 + (Math.min(DURA, s) / DURA) * (w - 2)).toFixed(1)} 0V34`);
    if (s < DURA) return;
    avisa(true);
    alFin();
    return true;
  });
  const c = (w - 2) / (antes?.n ?? 1) / 4;
  return (
    <>
      <div className="sa-corre">
        <p className="sa-van-ya">
          <b ref={falta}>{DURA}</b>segundos
        </p>
        {antes && (
          <p className="sa-faltan">
            Hace {antes.hace} ibas en <b ref={iba}>0</b>
          </p>
        )}
        <div ref={caja} className="sa-en-vivo sa-bajito">
          {w > 0 && (
            <svg width={w} height="38" className="sa-trazos silla" aria-hidden="true">
              {antes ? <path className="antes" d={`M1 33${`c${c} 0 ${c} -26 ${2 * c} -26s${c} 26 ${2 * c} 26`.repeat(antes.n)}`} /> : <path className="piso" d={`M0 33.5H${w}`} />}
              <path ref={aguja} className="sa-aguja" />
            </svg>
          )}
        </div>
      </div>
      <p className="sa-voz">Cuenta en voz alta. Cuando suene, para.</p>
    </>
  );
}

/** El tiempo que aguanta, contra lo que aguantó la otra vez. */
export function Aguante({ antes, alFin }: { antes?: Antes; alFin: (n: number) => void }) {
  const caja = useRef<HTMLDivElement>(null);
  const van = useRef<HTMLElement>(null);
  const linea = useRef<SVGPathElement>(null);
  const vieja = useRef<SVGPathElement>(null);
  const segundos = useRef(0);
  const [paso, setPaso] = useState(false);
  const w = useAncho(caja);
  useCuadros((s) => {
    segundos.current = s;
    van.current!.textContent = String(Math.floor(s));
    if (antes && !paso && s > antes.n) {
      setPaso(true);
      avisa();
    }
    if (!linea.current) return;
    const cabe = Math.max(60, (antes?.n ?? 0) * 1.3, s * 1.06);
    const x = (t: number) => (1 + (t / cabe) * (w - 2)).toFixed(1);
    const raya = (t: number, y: number, alto: number) =>
      `M1 ${y}H${x(t)}${Array.from({ length: Math.floor(t / 10) + 1 }, (_, i) => `M${x(i * 10)} ${y}v${-alto * 0.45}`).join('')}M${x(t)} ${y}v${-alto}`;
    linea.current.setAttribute('d', raya(s, 70, 28));
    if (antes) vieja.current!.setAttribute('d', raya(antes.n, 22, 13));
  });
  return (
    <>
      <div className="sa-corre">
        <p className="sa-van-ya">
          <b ref={van}>0</b>segundos
        </p>
        <p className="sa-faltan" aria-live="polite">
          {antes && (paso ? `Ya pasaste los ${antes.n}` : `Hace ${antes.hace}, ${antes.n}`)}
        </p>
        <div ref={caja} className="sa-en-vivo">
          {w > 0 && (
            <svg width={w} height="74" className="sa-trazos plancha" aria-hidden="true">
              <path ref={vieja} className="antes" />
              <path ref={linea} className="hoy" />
            </svg>
          )}
        </div>
      </div>
      <button
        type="button"
        className="sa-toque"
        onClick={() => {
          avisa(true);
          alFin(Math.max(1, Math.floor(segundos.current)));
        }}
      >
        Toca aquí cuando pares
      </button>
    </>
  );
}
