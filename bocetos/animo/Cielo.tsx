import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent as Toque, type ReactNode, type Ref } from 'react';
import { climaDe, escena, type Clima, type Punto } from './cielo';
import Cometa, { Mono } from './Cometa';
import Paisaje from './Paisaje';

/** Ancho de la cometa, y de su centro a la punta de abajo. */
const COMETA = 104;
const PUNTA = COMETA * 0.533;
/** La cola: quince nudos seguidos. Cada dos va un moño. */
const NUDOS = 15;
const TRAMO = 8.4;

const entre = (de: number, a: number, x: number) => de + (a - de) * x;
const limitar = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));

export interface ControlCielo {
  /** La cometa vuela hasta ahí */
  ir: (p: Punto) => void;
  /** Hasta dónde baja el hilo, de 0 a 1 a lo ancho. Sin nada, vuelve a su sitio */
  halar: (x?: number) => void;
}

interface Props {
  inicio: Punto;
  noche: boolean;
  /** Las lanas de los siete últimos días, de la más nueva a la más vieja */
  cola: readonly string[];
  quieta?: boolean;
  /** De dónde sale el hilo, de 0 a 1 a lo ancho */
  ancla?: number;
  alCambiar?: (c: Clima) => void;
  alSoltar?: (p: Punto) => void;
  control?: Ref<ControlCielo>;
  children?: ReactNode;
}

/** El cielo que se mueve con el dedo: arriba se está bien y abajo, mal; a la izquierda hay calma y a la derecha, agitación. */
export default function Cielo({ inicio, noche, cola, quieta, ancla: sitio = 0.16, alCambiar, alSoltar, control, children }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const vuela = useRef<HTMLDivElement>(null);
  const hilos = useRef<SVGSVGElement>(null);
  const [clima, setClima] = useState(() => climaDe(inicio));
  const meta = useRef(inicio);
  const halado = useRef<number | undefined>(undefined);
  const toque = useRef<{ x: number; y: number; de: Punto; movio: boolean } | null>(null);

  const mover = (p: Punto) => {
    meta.current = { viento: limitar(p.viento), altura: limitar(p.altura) };
    const c = climaDe(meta.current);
    if (c === clima) return;
    setClima(c);
    navigator.vibrate?.(9);
    alCambiar?.(c);
  };
  useImperativeHandle(control, () => ({ ir: mover, halar: (x) => (halado.current = x) }));

  useEffect(() => {
    const el = raiz.current!;
    const [borde, hilo, tela] = hilos.current!.querySelectorAll<SVGPathElement>('path[data-linea]');
    const monos = [...hilos.current!.querySelectorAll<SVGGElement>('.k-mono')];
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let [ancho, alto] = [el.clientWidth, el.clientHeight];
    const ve = new ResizeObserver(() => ([ancho, alto] = [el.clientWidth, el.clientHeight]));
    ve.observe(el);

    const va = { ...meta.current };
    let sopla = 0;
    let pintado = '';
    let ancla = sitio;
    let antes = performance.now();
    let xAntes = 0;
    let empuje = 0;
    const cuerda = Array.from({ length: NUDOS }, (_, i) => ({ x: 0, y: i * TRAMO, px: 0, py: i * TRAMO }));
    let puesta = false;

    const paso = (ahora: number) => {
      const dt = Math.min(0.034, (ahora - antes) / 1000);
      antes = ahora;
      const suave = quieto ? 1 : 1 - Math.exp(-dt * 9);
      va.viento += (meta.current.viento - va.viento) * suave;
      va.altura += (meta.current.altura - va.altura) * suave;

      const cual = `${va.viento.toFixed(3)} ${va.altura.toFixed(3)}`;
      if (cual !== pintado) {
        pintado = cual;
        const e = escena(va, noche);
        for (const k in e) el.style.setProperty(k, e[k]);
        sopla = Number(e['--sopla']);
      }

      const t = quieto ? 0 : ahora / 1000;
      const x = entre(68, ancho - 116, va.viento) + Math.sin(t * 1.3) * 3 + Math.sin(t * 6.1) * 2.4 * sopla;
      const y = entre(alto - 122, 124, va.altura) + Math.sin(t * 0.9 + 1) * 4 + Math.sin(t * 7.3) * 2.8 * sopla;
      empuje += ((dt ? (x - xAntes) / dt : 0) - empuje) * 0.2;
      xAntes = x;
      const giro = entre(-7, 15, va.viento) + (1 - va.altura) * (1 - va.viento) * 14 + Math.sin(t * 1.1) * 2.5 + Math.sin(t * 8.7) * 4 * sopla + limitar(empuje * 0.05, -20, 20);
      vuela.current!.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg)`;

      // La cola cuelga de la punta: pesa, el viento la lleva y se recuesta en el suelo.
      const r = (giro * Math.PI) / 180;
      const [p0, suelo] = [cuerda[0], alto - 12];
      p0.x = x - Math.sin(r) * PUNTA;
      p0.y = y + Math.cos(r) * PUNTA;
      const veces = puesta ? 1 : 90;
      for (let v = 0; v < veces; v++) {
        const h = puesta ? dt : 1 / 60;
        cuerda.forEach((n, i) => {
          if (!i) return;
          if (!puesta && !v) [n.x, n.y, n.px, n.py] = [p0.x + i * sopla * 6, p0.y + i * TRAMO, p0.x + i * sopla * 6, p0.y + i * TRAMO];
          const [vx, vy] = [(n.x - n.px) * 0.93, (n.y - n.py) * 0.93];
          [n.px, n.py] = [n.x, n.y];
          n.x += vx + (sopla * (760 + 380 * Math.sin(t * 6 + i * 0.55 + v * 0.1)) + 60 * Math.sin(t * 1.4 + i * 0.4)) * h * h;
          n.y += vy + (720 - sopla * 260 * Math.cos(t * 5 + i * 0.6)) * h * h;
        });
        for (let k = 0; k < 5; k++)
          for (let i = 1; i < NUDOS; i++) {
            const [a, b] = [cuerda[i - 1], cuerda[i]];
            const [dx, dy] = [b.x - a.x, b.y - a.y];
            const d = Math.hypot(dx, dy) || 1;
            const c = (d - TRAMO) / d;
            const parte = i === 1 ? 1 : 0.5;
            b.x -= dx * c * parte;
            b.y -= dy * c * parte;
            if (i > 1) [a.x, a.y] = [a.x + dx * c * 0.5, a.y + dy * c * 0.5];
            if (b.y > suelo) [b.y, b.px] = [suelo, b.x - (b.x - b.px) * 0.4];
          }
      }
      puesta = true;
      let d = `M${cuerda[0].x.toFixed(1)} ${cuerda[0].y.toFixed(1)}`;
      for (let i = 1; i < NUDOS - 1; i++) d += `Q${cuerda[i].x.toFixed(1)} ${cuerda[i].y.toFixed(1)} ${((cuerda[i].x + cuerda[i + 1].x) / 2).toFixed(1)} ${((cuerda[i].y + cuerda[i + 1].y) / 2).toFixed(1)}`;
      tela.setAttribute('d', d);
      monos.forEach((m, k) => {
        const i = 2 + k * 2;
        const [a, b] = [cuerda[i - 1], cuerda[Math.min(NUDOS - 1, i + 1)]];
        const g = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
        m.setAttribute('transform', `translate(${cuerda[i].x.toFixed(1)} ${cuerda[i].y.toFixed(1)}) rotate(${g.toFixed(1)}) scale(.5)`);
      });

      // El hilo baja hasta la ruana: con calma cuelga y con viento se templa.
      ancla += ((halado.current ?? sitio) - ancla) * (halado.current === undefined ? suave : 1);
      const [ax, ay] = [ancho * ancla, alto + 3];
      const flojo = 1 - sopla;
      const cuelga = `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + ax) / 2 - flojo * 22 + Math.sin(t * 1.7) * 5).toFixed(1)} ${((y + ay) / 2 + flojo * 34 + 4).toFixed(1)} ${ax.toFixed(1)} ${ay}`;
      borde.setAttribute('d', cuelga);
      hilo.setAttribute('d', cuelga);
    };
    let cuadro = 0;
    const seguir = (ahora: number) => {
      paso(ahora);
      cuadro = requestAnimationFrame(seguir);
    };
    paso(antes);
    cuadro = requestAnimationFrame(seguir);
    return () => {
      cancelAnimationFrame(cuadro);
      ve.disconnect();
    };
  }, [noche, sitio]);

  // El dedo no tiene que tocar la cometa: puede moverse en cualquier parte del cielo, donde llegue el pulgar.
  const alTocar = (e: Toque<HTMLDivElement>) => {
    if (quieta || (e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    toque.current = { x: e.clientX, y: e.clientY, de: meta.current, movio: false };
  };
  const alArrastrar = (e: Toque<HTMLDivElement>) => {
    const q = toque.current;
    if (!q) return;
    const [dx, dy] = [e.clientX - q.x, e.clientY - q.y];
    if (!q.movio && Math.hypot(dx, dy) < 6) return;
    q.movio = true;
    const { clientWidth: w, clientHeight: h } = e.currentTarget;
    mover({ viento: q.de.viento + dx / (w - 184), altura: q.de.altura - dy / (h - 200) });
  };
  const alLevantar = (e: Toque<HTMLDivElement>) => {
    const q = toque.current;
    toque.current = null;
    if (!q) return;
    if (!q.movio) {
      // Un toque sin arrastrar: la cometa vuela hasta ahí.
      const r = e.currentTarget.getBoundingClientRect();
      mover({ viento: (e.clientX - r.left - 68) / (r.width - 184), altura: 1 - (e.clientY - r.top - 124) / (r.height - 246) });
    }
    alSoltar?.(meta.current);
  };

  return (
    <div className="a-cielo" ref={raiz} data-noche={noche || undefined} onPointerDown={alTocar} onPointerMove={alArrastrar} onPointerUp={alLevantar} onPointerCancel={() => (toque.current = null)}>
      <Paisaje />
      <svg className="a-todo a-hilos" ref={hilos} aria-hidden="true" focusable="false">
        <path data-linea="" className="a-hilo-borde" />
        <path data-linea="" className="a-hilo" />
        <path data-linea="" className="k-cola" strokeWidth="2.6" />
        {cola.map((color, i) => (
          <Mono key={i} color={color} />
        ))}
      </svg>
      <div className="a-vuela" ref={vuela}>
        <Cometa clima={clima} />
      </div>
      {children}
    </div>
  );
}
