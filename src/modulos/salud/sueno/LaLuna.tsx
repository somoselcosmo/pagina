/* La noche: la luna sale a la hora en que uno se duerme y cruza el cielo. Se pone a las 7 horas: si uno despierta antes, se queda arriba.
   Lleva la fase que de verdad tuvo esa noche, y el cielo aclara según la hora en que uno se despertó. */
import { useLayoutEffect, useMemo, useRef } from 'react';
import { sinMovimiento } from '../../../base/movimiento';
import { sumarDias } from '../../../base/fechas';
import { luna } from '../../luna';
import { useAncho } from '../Dibujo';
import { enHoras, hm, hora } from './cuentas';

const [ALTO, LOMA, CIMA, R] = [272, 196, 96, 19];
const suave = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;
const entre = (a: number, b: number, t: number) => a + (b - a) * t;
const mezcla = (a: number[], b: number[], t: number) => `rgb(${a.map((x, i) => Math.round(entre(x, b[i], t))).join()})`;
/** De la noche cerrada al amanecer: arriba, en la mitad y detrás de las montañas. */
const CIELO = [[[13, 17, 21], [52, 74, 94]], [[20, 27, 33], [112, 136, 152]], [[30, 39, 47], [238, 206, 164]]];
/** Cuánto ha aclarado a esa hora: empieza antes de las 5:15 y a las 6:30 ya es de día. */
const claro = (min: number) => Math.max(0, Math.min(1, (min - 305) / 85));

const azar = (i: number) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const ESTRELLAS = Array.from({ length: 46 }, (_, i) => ({ x: azar(i + 1), y: 8 + azar(i + 90) * 158, r: 0.5 + azar(i + 300) ** 3 * 1.1 }));

/** Tres cordilleras, hechas de líneas como los cuerpos de Salud. */
const CERROS = [{ base: 190, alto: 34, n: 1.3, f: 0.6, lineas: 9 }, { base: 213, alto: 30, n: 1.9, f: 2.4, lineas: 10 }, { base: 232, alto: 20, n: 1.2, f: 4.4, lineas: 8 }];
function cerro({ base, alto, n, f, lineas }: (typeof CERROS)[number], w: number) {
  const de = (x: number, k: number) => {
    const t = (x / w) * Math.PI * 2 * n + f;
    const pico = 0.55 * Math.abs(Math.sin(t)) + 0.28 * Math.abs(Math.sin(t * 2.3 + 1)) + 0.12 * Math.sin(t * 5.1);
    return base - alto * pico * (1 - k) ** 1.3 + k * 26;
  };
  const linea = (k: number) => Array.from({ length: Math.ceil(w / 5) + 1 }, (_, i) => `${i ? 'L' : 'M'}${Math.min(w, i * 5)} ${de(Math.min(w, i * 5), k).toFixed(1)}`).join('');
  return { fondo: `${linea(0)}V${ALTO}H0Z`, filo: linea(0), lineas: Array.from({ length: lineas }, (_, i) => linea((i + 1) / lineas)).join('') };
}

/** La parte alumbrada de la luna. */
function alumbrada(fecha: string) {
  const { luz, crece } = luna(fecha);
  const b = R * Math.abs(1 - 2 * luz);
  const [lado, panza] = [crece ? 1 : 0, (luz > 0.5) === crece ? 1 : 0];
  return `M0 ${-R}A${R} ${R} 0 0 ${lado} 0 ${R}A${b.toFixed(2)} ${R} 0 0 ${panza} 0 ${-R}Z`;
}

interface Props {
  /** El día en que se despierta */
  fecha: string;
  dormi: number;
  desperto: number;
  meta: number;
  dice: string;
  /** Antes de dormir, la luna está por salir; durmiendo, va por donde vaya la noche. Son los minutos que lleva */
  quieta?: number;
}
export default function LaLuna({ fecha, dormi, desperto, meta, dice, quieta }: Props) {
  const caja = useRef<HTMLButtonElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cuanto = useRef<SVGTextElement>(null);
  const w = useAncho(caja);
  const son = desperto - dormi;
  const plan = useMemo(() => {
    if (!w) return undefined;
    const total = Math.max(son, meta);
    const [a, b] = [34, w - 34];
    const en = (min: number): [number, number] => { const t = min / total; return [entre(a, b, t), LOMA - 26 - (LOMA - 26 - CIMA) * Math.sin(Math.PI * t)]; };
    const pasos = Array.from({ length: 81 }, (_, i) => en((total * i) / 80));
    return {
      en, total,
      camino: `M${pasos.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`,
      horas: Array.from({ length: Math.floor(total / 60) }, (_, i) => en((i + 1) * 60)),
      meta: en(meta),
      cerros: CERROS.map((c) => cerro(c, w)),
    };
  }, [w, son, meta]);
  const lleno = useMemo(() => alumbrada(sumarDias(fecha, -1)), [fecha]);
  const corre = useRef(0);
  const ya = useRef(false);

  const pinta = (m: number) => {
    if (!plan) return;
    const min = Math.max(0, Math.min(m, plan.total));
    const s = svg.current;
    if (!s) return;
    const [x, y] = plan.en(min);
    const c = claro(dormi + min);
    s.querySelector('.ln-luna')!.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${entre(-24, 24, min / plan.total).toFixed(1)})`);
    s.querySelector<SVGElement>('.ln-hecho')!.style.strokeDasharray = `${((100 * min) / plan.total).toFixed(2)} 200`;
    s.querySelectorAll('.ln-horas circle').forEach((h, i) => h.classList.toggle('ya', (i + 1) * 60 <= min + 0.5));
    s.querySelectorAll('stop').forEach((p, i) => p.setAttribute('stop-color', mezcla(CIELO[i][0], CIELO[i][1], c)));
    s.style.setProperty('--claro', c.toFixed(3));
    if (cuanto.current) cuanto.current.textContent = hm(Math.round(min));
  };
  const pasa = (dura: number) => {
    cancelAnimationFrame(corre.current);
    const fin = quieta ?? son;
    if (quieta !== undefined || sinMovimiento()) return pinta(fin);
    const empieza = performance.now();
    const paso = (t: number) => {
      const p = Math.min(1, Math.max(0, t - empieza) / dura);
      pinta(fin * suave(p));
      if (p < 1) corre.current = requestAnimationFrame(paso);
    };
    pinta(0);
    corre.current = requestAnimationFrame(paso);
  };
  useLayoutEffect(() => {
    if (!plan) return;
    pasa(ya.current ? 1300 : 3000);
    ya.current = true;
    return () => cancelAnimationFrame(corre.current);
    // `pasa` cambia con cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan, fecha, dormi, desperto, quieta]);

  const falta = meta - son;
  const justo = !plan || quieta !== undefined ? false : Math.abs(falta) < 12;
  return (
    <button type="button" className="ln" ref={caja} style={{ height: ALTO }} disabled={quieta !== undefined} onClick={() => pasa(3000)}
      aria-label={quieta === undefined ? `${dice}: ${hm(son)}, de ${hora(dormi)} a ${hora(desperto)}. Ver la noche otra vez` : dice}>
      {plan && (
        <svg ref={svg} width={w} height={ALTO} aria-hidden="true">
          <defs>
            <linearGradient id="ln-cielo" x2="0" y2="1"><stop offset="0" /><stop offset="0.48" /><stop offset="0.74" /></linearGradient>
            <clipPath id="ln-disco"><circle r={R} /></clipPath>
          </defs>
          <rect width={w} height={ALTO} fill="url(#ln-cielo)" />
          <g className="ln-estrellas">{ESTRELLAS.filter((e) => (e.y > 78 || e.x * w > 170) && !(e.x * w > w - 90 && e.y > 100 && e.y < 150)).map((e, i) => <circle key={i} cx={e.x * w} cy={e.y} r={e.r} />)}</g>
          <path className="ln-falta" d={plan.camino} pathLength="100" />
          <path className="ln-hecho" d={plan.camino} pathLength="100" />
          <g className="ln-horas">{plan.horas.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" />)}</g>
          {!justo && falta < 0 && <text className="ln-meta" x={plan.meta[0]} y={plan.meta[1] - 30} textAnchor="middle">{enHoras(meta)}</text>}
          {falta > 75 && quieta === undefined && <text className="ln-meta" x={w - 14} y={plan.meta[1] - 12} textAnchor="end">{enHoras(meta)}</text>}
          <g className="ln-luna">
            <circle className="ln-sombra" r={R} />
            <path className="ln-luz" d={lleno} />
            <g clipPath="url(#ln-disco)" className="ln-mares">
              <ellipse cx="-6" cy="-6" rx="6" ry="4.6" /><ellipse cx="5" cy="-8" rx="3.6" ry="3" /><ellipse cx="7" cy="1" rx="3.4" ry="4" /><ellipse cx="-8" cy="5" rx="4" ry="5" /><circle cx="2" cy="11" r="1.7" />
            </g>
          </g>
          {plan.cerros.map((c, i) => <g key={i} className={`ln-cerro c${i}`}><path className="fondo" d={c.fondo} /><path className="lineas" d={c.lineas} /><path className="filo" d={c.filo} /></g>)}
          <text className="ln-dice" x="16" y="30">{dice}</text>
          {quieta === undefined && <text className="ln-cuanto" ref={cuanto} x="15" y="66" />}
          <text className="ln-hora" x="16" y={ALTO - 14}>{hora(dormi)}</text>
          <text className="ln-hora" x={w - 16} y={ALTO - 14} textAnchor="end">{hora(desperto)}</text>
        </svg>
      )}
    </button>
  );
}
