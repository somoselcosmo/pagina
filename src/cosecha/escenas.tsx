import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { PLATO } from '../modulos/alimentacion/cocina/trazos';
import Personaje from '../modulos/dibujos/Personaje';
import { DICE } from './corazonada';
import { Matera } from './Frasco';
import type { Distinto, Lado, Par } from './guardado';

/** Cuánto le queda de alto a un dibujo de ese ancho: así llena el espacio que haya entre el título y los botones. */
export function useCabe(caja: RefObject<HTMLElement | null>, ancho: number, min: number, max: number): number {
  const [alto, setAlto] = useState(max);
  useLayoutEffect(() => {
    const e = caja.current!;
    const medir = () => {
      const { paddingInline, paddingBlock } = getComputedStyle(e);
      const suma = (x: string) => x.split(' ').reduce((s, y) => s + parseFloat(y), 0) * (x.includes(' ') ? 1 : 2);
      const w = e.clientWidth - suma(paddingInline);
      if (w > 0) setAlto(Math.round(Math.max(min, Math.min(max, (ancho * (e.clientHeight - suma(paddingBlock))) / w))));
    };
    medir();
    const mira = new ResizeObserver(medir);
    mira.observe(e);
    return () => mira.disconnect();
  }, [caja, ancho, min, max]);
  return alto;
}
const turno = (i: number) => ({ '--i': i }) as CSSProperties;

// ---------- Lo que lo hizo distinto ----------

function Dibujo({ de, dibujo }: Pick<Distinto, 'de' | 'dibujo'>) {
  if (dibujo.startsWith('plato:')) {
    const suyo = PLATO[dibujo.slice(6)];
    return (
      <svg viewBox="0 0 200 204">
        <ellipse className="cs-sombra" cx="100" cy="200" rx="70" ry="5" />
        <circle className="cs-loza" cx="100" cy="100" r="96" />
        <circle className="cs-loza2" cx="100" cy="100" r="80" />
        {/* Son los dibujos de la app: aquí nunca entra algo que haya escrito la persona. */}
        {suyo ? <g dangerouslySetInnerHTML={{ __html: suyo }} /> : <path className="cs-cubiertos" d="M82 60V84Q82 94 74 94V146M66 60V84Q66 94 74 94M74 60V84M126 146V60Q144 74 140 104H126" />}
      </svg>
    );
  }
  if (dibujo === 'libro')
    return (
      <svg viewBox="-4 -110 82 114">
        <path className="cs-hojas" d="M8 0V-104H72V0Z" />
        <path className="cs-libro" d="M0-6Q0-106 10-106H64V-10H10Q0-10 0 0Q0 2 8 2H64V-10" />
        <path className="cs-hojas" d="M20-86H52V-64H20Z" />
      </svg>
    );
  if (dibujo === 'matera')
    return (
      <svg viewBox="8 -152 104 154">
        <Matera con="flor" />
      </svg>
    );
  return <Personaje de={de} estado="puesto" />;
}

/** Tres repisas: en cada una, algo especial del mes. */
export const Repisas = ({ cosas }: { cosas: readonly Distinto[] }) => (
  <ol className="cs-tablas">
    {cosas.map((x, i) => (
      <li key={x.clase} className="cs-cosa" style={turno(i)}>
        <span className="cs-especial" aria-hidden="true">
          <Dibujo de={x.de} dibujo={x.dibujo} />
        </span>
        <span className="cs-que-fue">
          <small>{x.titulo}</small>
          <b>{x.dato}</b>
        </span>
      </li>
    ))}
  </ol>
);

// ---------- La corazonada ----------

const ANCHO = 148;
/** Dos frascos con un ovillo por día. `ve`: ya se sabe cuáles fueron los que sí. */
export function Ovillos({ par, con, sin, ve, alto: H }: { par: Par; con: Lado; sin: Lado; ve: boolean; alto: number }) {
  const alto = Math.min(230, H - (ve ? 84 : 78));
  const mas = Math.max(con[0], sin[0]);
  // En las columnas que hagan falta para que quepan todos.
  const columnas = [4, 5, 6, 7, 8, 9].find((c) => Math.ceil(mas / c) * (128 / c) * 1.03 + 20 <= alto) ?? 9;
  const paso = 128 / columnas;
  const uno = (x: number, [dias, si]: Lado, titulo: string, desde: number) => {
    const w = ANCHO;
    return (
      <g>
        <ellipse className="cs-sombra" cx={x + w / 2} cy={H - 2} rx="70" ry="5" />
        <path className="cs-vidrio" d={`M${x + 12} ${H - alto}V${H - alto + 8}Q${x + 2} ${H - alto + 14} ${x + 2} ${H - alto + 30}V${H - 26}Q${x + 2} ${H - 4} ${x + 24} ${H - 4}H${x + w - 24}Q${x + w - 2} ${H - 4} ${x + w - 2} ${H - 26}V${H - alto + 30}Q${x + w - 2} ${H - alto + 14} ${x + w - 12} ${H - alto + 8}V${H - alto}`} />
        {Array.from({ length: dias }, (_, i) => {
          const fila = Math.floor(i / columnas);
          const [cx, cy, r] = [x + 10 + paso / 2 + (i % columnas) * paso + (fila % 2 ? 1.6 : -1.6), H - 11 - paso / 2 - fila * paso * 1.03, paso / 2 - 0.6];
          return (
            <g key={i} className="cs-cae" style={turno(i + desde)}>
              <circle className={ve ? 'cs-bola' : 'cs-bola cs-sin'} cx={cx} cy={cy} r={r} fill={i < si ? (i % 3 ? '#f6bf3c' : '#8fd0e6') : '#a3a099'} />
              {ve && <path className="cs-hilo" transform={`translate(${cx} ${cy}) scale(${r / 15.5})`} d="M-11-4Q2-10 11 4M-11 4Q0-2 6 11" />}
            </g>
          );
        })}
        <text className="cs-que" x={x + w / 2} y={H - alto - (ve ? 56 : 36)}>
          {titulo}
        </text>
        <text className="cs-cuanto" x={x + w / 2} y={H - alto - (ve ? 34 : 14)}>
          {ve ? `${si} de ${dias}` : `${dias} días`}
        </text>
        {ve && (
          <text className="cs-que" x={x + w / 2} y={H - alto - 14}>
            {DICE[par].si}
          </text>
        )}
      </g>
    );
  };
  return (
    <>
      {uno(14, con, DICE[par].con, 0)}
      {uno(188, sin, DICE[par].sin, 6)}
    </>
  );
}

// ---------- Servir la miel ----------

const [ESPERA, CAE, DURA] = [450, 250, 2400];
/** Las partes del dibujo que se mueven mientras se sirve. */
export function useServir(H: number, arriba: number) {
  const [onda, chorro, tapa] = [useRef<SVGPathElement>(null), useRef<SVGRectElement>(null), useRef<SVGGElement>(null)];
  const cuadro = useRef(0);
  const va = useRef(0);
  const nivel = (v: number, t = 0) => {
    va.current = v;
    const base = H - 6;
    const s = base - (base - arriba + 4) * v;
    const o = v < 1 ? 5 * Math.sin(t / 130) : 0;
    onda.current?.setAttribute('d', `M0 ${s}Q75 ${s - o} 150 ${s}T300 ${s}V460H0Z`);
    return s;
  };
  // Si cambia el alto del dibujo, la miel sigue donde iba.
  useLayoutEffect(() => void nivel(va.current));
  const parar = () => {
    cancelAnimationFrame(cuadro.current);
    nivel(1);
    chorro.current?.setAttribute('height', '0');
    tapa.current?.classList.remove('lejos');
  };
  const servir = (alAcabar: () => void) => {
    tapa.current?.classList.add('lejos');
    nivel(0);
    let empezo = 0;
    const paso = (t: number) => {
      empezo ||= t;
      const pasa = t - empezo - ESPERA;
      const v = Math.min(1, Math.max(0, (pasa - CAE) / DURA));
      const s = nivel(v * (2 - v) * 0.5 + v * 0.5, t);
      const [cae, acaba] = [Math.min(1, Math.max(0, pasa / CAE)), Math.max(0, (v - 0.93) / 0.07)];
      chorro.current?.setAttribute('y', String(-40 + acaba * (s + 40)));
      chorro.current?.setAttribute('height', String(Math.max(0, (s + 46) * cae * (1 - acaba))));
      if (v < 1) cuadro.current = requestAnimationFrame(paso);
      else {
        parar();
        alAcabar();
      }
    };
    cuadro.current = requestAnimationFrame(paso);
  };
  useLayoutEffect(() => () => cancelAnimationFrame(cuadro.current), []);
  return { onda, chorro, tapa, parar, servir };
}
