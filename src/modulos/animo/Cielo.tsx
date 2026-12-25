import { useImperativeHandle, useLayoutEffect, useRef, useState, type PointerEvent as Toque, type ReactNode, type Ref } from 'react';
import { sinRodar } from '../../base/dedo';
import { sinMovimiento } from '../../base/movimiento';
import Cometa, { Mono, type Clima } from '../dibujos/Cometa';
import { climaDe, escena } from './climas';
import Paisaje from './Paisaje';
import type { Punto } from './tipos';

/** Ancho de la cometa, y de su centro a la punta de abajo. */
const COMETA = 104;
const PUNTA = COMETA * 0.533;
/** La cola: quince nudos seguidos. Cada dos va un moño. */
const NUDOS = 15;
const TRAMO = 8.4;
/** Lo que se sigue moviendo sin que nadie lo toque. Después se queda quieto y no gasta batería. */
const DESPIERTO_MS = 20_000;

const entre = (de: number, a: number, x: number) => de + (a - de) * x;
const limitar = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));

/** Hasta dónde llega la cometa. En un cielo bajito se encoge y se arrima a los bordes. */
function campo(ancho: number, alto: number) {
  return { izquierda: 68, derecha: ancho - 116, arriba: Math.min(124, alto * 0.42), abajo: alto - Math.min(122, alto * 0.34), talla: limitar(alto / 340, 0.8) };
}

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
  /** No se mueve con el dedo */
  quieta?: boolean;
  /** De dónde sale el hilo, de 0 a 1 a lo ancho */
  ancla?: number;
  /** Mientras el dedo la lleva */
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
  const cara = useRef(clima);
  const meta = useRef<Punto>({ viento: inicio.viento, altura: inicio.altura });
  const halado = useRef<number | undefined>(undefined);
  const despertar = useRef(() => {});
  const toque = useRef<{ x: number; y: number; ancho: number; alto: number; de: Punto; movio: boolean } | null>(null);

  const mover = (p: Punto) => {
    meta.current = { viento: limitar(p.viento), altura: limitar(p.altura) };
    despertar.current();
    const c = climaDe(meta.current);
    if (c === cara.current) return;
    setClima((cara.current = c));
    // Sin haber tocado nada, el celular no deja vibrar.
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(9);
    if (toque.current) alCambiar?.(c);
  };
  useImperativeHandle(control, () => ({
    ir: mover,
    halar: (x) => {
      halado.current = x;
      despertar.current();
    },
  }));

  // Se acomoda antes de que se vea: al entrar, la cometa llega volando desde su tarjeta a este sitio.
  useLayoutEffect(() => {
    const el = raiz.current!;
    const [borde, hilo, tela] = hilos.current!.querySelectorAll<SVGPathElement>('path[data-linea]');
    const monos = [...hilos.current!.querySelectorAll<SVGGElement>('.k-mono')];
    const quieto = sinMovimiento();

    const va = { ...meta.current };
    let [ancho, alto] = [el.clientWidth, el.clientHeight];
    let sopla = 0;
    let pintado = '';
    let ancla = sitio;
    let antes = performance.now();
    let xAntes = 0;
    let empuje = 0;
    const cuerda = Array.from({ length: NUDOS }, (_, i) => ({ x: 0, y: i * TRAMO, px: 0, py: i * TRAMO }));
    /** La cola ya cuelga donde es */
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
      const { izquierda, derecha, arriba, abajo, talla } = campo(ancho, alto);
      const x = entre(izquierda, derecha, va.viento) + Math.sin(t * 1.3) * 3 + Math.sin(t * 6.1) * 2.4 * sopla;
      const y = entre(abajo, arriba, va.altura) + Math.sin(t * 0.9 + 1) * 4 + Math.sin(t * 7.3) * 2.8 * sopla;
      if (puesta) empuje += ((dt ? (x - xAntes) / dt : 0) - empuje) * 0.2;
      xAntes = x;
      const giro = entre(-7, 15, va.viento) + (1 - va.altura) * (1 - va.viento) * 14 + Math.sin(t * 1.1) * 2.5 + Math.sin(t * 8.7) * 4 * sopla + (quieto ? 0 : limitar(empuje * 0.05, -20, 20));
      vuela.current!.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg) scale(${talla.toFixed(3)})`;

      // La cola cuelga de la punta: pesa, el viento la lleva y se recuesta en el suelo.
      const r = (giro * Math.PI) / 180;
      const [p0, suelo] = [cuerda[0], alto - 12];
      p0.x = x - Math.sin(r) * PUNTA * talla;
      p0.y = y + Math.cos(r) * PUNTA * talla;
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
    let desde = 0;
    const seguir = (ahora: number) => {
      paso(ahora);
      if (ahora - desde < DESPIERTO_MS) cuadro = requestAnimationFrame(seguir);
      else {
        cuadro = 0;
        el.dataset.dormido = '';
      }
    };
    despertar.current = () => {
      if (quieto) {
        // Sin movimiento, cada cambio queda pintado de una vez.
        puesta = false;
        paso(performance.now());
        return;
      }
      desde = performance.now();
      if (cuadro) return;
      antes = desde;
      delete el.dataset.dormido;
      cuadro = requestAnimationFrame(seguir);
    };
    paso(antes);
    despertar.current();
    const mide = new ResizeObserver(() => {
      if (ancho === el.clientWidth && alto === el.clientHeight) return;
      [ancho, alto] = [el.clientWidth, el.clientHeight];
      despertar.current();
    });
    mide.observe(el);
    // Al volver a la app, la cometa vuelve a volar.
    const alVolver = () => document.hidden || despertar.current();
    document.addEventListener('visibilitychange', alVolver);
    const parar = sinRodar(el, () => !!toque.current);
    return () => {
      cancelAnimationFrame(cuadro);
      mide.disconnect();
      document.removeEventListener('visibilitychange', alVolver);
      parar();
      despertar.current = () => {};
    };
  }, [noche, sitio]);

  // El dedo no tiene que tocar la cometa: puede moverse en cualquier parte del cielo, donde llegue el pulgar.
  const alTocar = (e: Toque<HTMLDivElement>) => {
    if (quieta || !e.isPrimary || (e.target as Element).closest('button')) return;
    const { clientWidth: ancho, clientHeight: alto } = e.currentTarget;
    e.currentTarget.setPointerCapture(e.pointerId);
    toque.current = { x: e.clientX, y: e.clientY, ancho, alto, de: meta.current, movio: false };
    despertar.current();
  };
  const alArrastrar = (e: Toque<HTMLDivElement>) => {
    const q = toque.current;
    if (!q || !e.isPrimary) return;
    const [dx, dy] = [e.clientX - q.x, e.clientY - q.y];
    if (!q.movio && Math.hypot(dx, dy) < 6) return;
    q.movio = true;
    // En un cielo bajito el dedo recorre lo mismo: si no, un roce la mandaría de una punta a la otra.
    mover({ viento: q.de.viento + dx / (q.ancho - 184), altura: q.de.altura - dy / Math.max(190, q.alto - 200) });
  };
  const alLevantar = (e: Toque<HTMLDivElement>) => {
    const q = toque.current;
    if (!q || !e.isPrimary) return;
    if (!q.movio && e.type === 'pointerup') {
      // Un toque sin arrastrar: la cometa vuela hasta ahí.
      const r = e.currentTarget.getBoundingClientRect();
      const { izquierda, derecha, arriba, abajo } = campo(r.width, r.height);
      mover({ viento: (e.clientX - r.left - izquierda) / (derecha - izquierda), altura: (abajo - (e.clientY - r.top)) / (abajo - arriba) });
      q.movio = true;
    }
    toque.current = null;
    if (q.movio) alSoltar?.(meta.current);
  };

  return (
    <div className="a-cielo" ref={raiz} data-noche={noche || undefined} data-quieta={quieta || undefined} onPointerDown={alTocar} onPointerMove={alArrastrar} onPointerUp={alLevantar} onPointerCancel={alLevantar}>
      <div className="a-escena" inert>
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
      </div>
      {children}
    </div>
  );
}
