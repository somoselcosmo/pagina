/* Una medida, con sus dos trazos en la misma escala: arriba hace un mes y abajo hoy. Y su hoja, con todos los meses. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { MESES } from '../../src/base/fechas';
import Icono from '../../src/piezas/Icono';
import { cifra, compara, type Quedo } from './cuentas';
import type { Id, Toma } from './datos';
import { Fuente, Hoja } from './piezas';
import { MEDIDA } from './textos';

const LARGO = 240;
/** Cuánto cabe en el ancho: lo que tardan 13 latidos, las veces, los segundos y los centímetros. */
const CABE: Record<Id, (n: number[]) => number> = { pulso: (n) => Math.max(...n.map((x) => 720 / x)) * 1.03, silla: (n) => Math.max(18, ...n), plancha: (n) => Math.max(60, ...n), cintura: (n) => Math.max(100, ...n) };
export const loQueCabe = (id: Id, ...n: number[]) => CABE[id](n);
/** El trazo de cada medida: los mismos 13 latidos, las veces que me paro, los segundos en plancha y los centímetros. */
export function trazo(id: Id, n: number, y: number, alto: number, cabe: number): string {
  if (id === 'pulso') return Array.from({ length: 13 }, (_, i) => `M${(2 + ((i * 60) / n / cabe) * LARGO).toFixed(1)} ${y}v${-alto}`).join('');
  if (id === 'silla') {
    const c = LARGO / cabe;
    return `M2 ${y}${`c${(c * 0.25).toFixed(2)} 0 ${(c * 0.25).toFixed(2)} ${-alto} ${(c * 0.5).toFixed(2)} ${-alto}s${(c * 0.25).toFixed(2)} ${alto} ${(c * 0.5).toFixed(2)} ${alto}`.repeat(n)}`;
  }
  const fin = (n / cabe) * LARGO;
  const paso = (10 / cabe) * LARGO;
  return `M2 ${y}H${fin.toFixed(1)}${Array.from({ length: Math.floor((fin - 2) / paso) + 1 }, (_, i) => `M${(2 + i * paso).toFixed(1)} ${y}v${-alto * 0.45}`).join('')}M${fin.toFixed(1)} ${y}v${-alto}`;
}
const largoDe = (id: Id, n: number) => (id === 'pulso' ? 720 / n : n);

const IGUAL = <path d="M6 9.5h12M6 14.5h12" />;
const QUEDA: Record<Quedo, [string, ReactNode]> = { mejor: ['Mejor', <path d="m5 12.5 4.5 4.5L19 7.5" />], igual: ['Igual', IGUAL], casi: ['Casi igual', IGUAL], peor: ['Peor', <path d="M12 5.5v13M6 12.5l6 6 6-6" />] };
export const Queda = ({ queda }: { queda: Quedo }) => <span className="f-queda">{QUEDA[queda][0]}<Icono tamano={17} grosor={2.6}>{QUEDA[queda][1]}</Icono></span>;

export function Trazos({ id, antes, hoy }: { id: Id; antes?: number; hoy: number }) {
  const cabe = loQueCabe(id, ...(antes ? [antes, hoy] : [hoy]));
  const mas = Math.max(largoDe(id, antes ?? hoy), largoDe(id, hoy));
  return (
    <>
      <svg viewBox={antes ? `0 0 ${LARGO + 4} 46` : `0 20 ${LARGO + 4} 26`} className={`f-trazos ${id}`} aria-hidden="true">
        {antes && <path className="antes" d={trazo(id, antes, 14, 11, cabe)} style={{ '--d': largoDe(id, antes) / mas } as CSSProperties} />}
        <path className="hoy" d={trazo(id, hoy, 42, 18, cabe)} style={{ '--d': largoDe(id, hoy) / mas } as CSSProperties} />
      </svg>
      <span className="f-cifras">{antes && <><span className="oculto">Hace un mes </span><span>{cifra(antes)}</span><span className="oculto">. Hoy </span></>}<b>{cifra(hoy)}</b></span>
    </>
  );
}

export default function Medida({ id, antes, hoy, alTocar }: { id: Id; antes?: number; hoy: number; alTocar?: () => void }) {
  const caja = useRef<HTMLButtonElement>(null);
  const [corre, setCorre] = useState(false);
  useEffect(() => {
    const mira = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCorre(true); mira.disconnect(); } }, { threshold: 0.6 });
    mira.observe(caja.current!);
    return () => mira.disconnect();
  }, []);
  const cambio = antes ? compara(id, antes, hoy) : undefined;
  return (
    <button type="button" ref={caja} className="f-medida" data-corre={corre || undefined} onClick={alTocar}>
      <span className="f-medida-dice">
        <strong>{MEDIDA[id].titulo}</strong>
        {cambio && <Queda queda={cambio.queda} />}
        <span>{cambio?.dice ?? 'De aquí sales'}</span>
      </span>
      <Trazos {...{ id, antes, hoy }} />
    </button>
  );
}

const mesDe = (t: Toma) => MESES[Number(t.fecha.slice(5, 7)) - 1];
export function HojaMedida({ id, tomas, alCerrar, alMedir }: { id: Id; tomas: readonly Toma[]; alCerrar: () => void; alMedir: () => void }) {
  const m = MEDIDA[id];
  const suyas = tomas.filter((t) => t[id]).slice(-6);
  const cabe = loQueCabe(id, ...suyas.map((t) => t[id]!));
  const mas = Math.max(...suyas.map((t) => largoDe(id, t[id]!)));
  return (
    <Hoja titulo={m.titulo} bajo={m.unidad === 'cm' ? 'En centímetros' : m.unidad === 'por minuto' ? 'Latidos por minuto' : m.unidad === 'veces' ? 'Veces en 30 segundos' : 'En segundos'} alCerrar={alCerrar} pie={<button type="button" className="boton" onClick={alMedir}>Medirlo ahora</button>}>
      <ul className="f-meses">
        {suyas.map((t, i) => {
          const esta = i === suyas.length - 1;
          return (
            <li key={t.fecha} className={esta ? 'esta' : undefined} style={{ '--i': i } as CSSProperties}>
              <span>{mesDe(t)}</span>
              <svg viewBox={`0 0 ${LARGO + 4} 22`} className={`f-trazos ${id}`} aria-hidden="true"><path className={esta ? 'hoy' : 'antes'} d={trazo(id, t[id]!, 19, esta ? 16 : 11, cabe)} style={{ '--d': largoDe(id, t[id]!) / mas } as CSSProperties} /></svg>
              <b>{cifra(t[id]!)}</b>
            </li>
          );
        })}
      </ul>
      <h3>Qué muestra</h3>
      <p>{m.muestra}</p>
      <h3>Cómo se mide</h3>
      <p>{m.como.join(' ')}</p>
      <Fuente de={m.fuente} />
    </Hoja>
  );
}
