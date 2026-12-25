import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type PointerEvent, type Ref } from 'react';
import { sinRodar } from '../../base/dedo';
import { sinMovimiento } from '../../base/movimiento';
import { vibrar } from '../../piezas/avisos';
import Brillo from './Brillo';
import DibujoCosa, { COSAS } from './Cosas';
import { useSeDuerme } from '../../base/dormir';
import type { IdCosa } from './tipos';

export interface ControlTrapo {
  /** El trapo limpia solo, de lado a lado */
  solo: () => void;
}

interface Props {
  id: IdCosa;
  noche: boolean;
  /** Cuánto polvo tiene al empezar, de 0 a 1. Ya limpia: 0 */
  polvo: number;
  tarde: boolean;
  alTerminar: () => void;
  control: Ref<ControlTrapo>;
}

/** El color de la pared de donde está. */
const PARED: Record<IdCosa, string> = {
  tanque: 'cielo', canales: 'cielo', otros: 'zarzo', colchon: 'alcoba', ventilador: 'alcoba', calentador: 'bano', sofa: 'sala', gato: 'sala',
  nevera: 'cocina', estufa: 'cocina', filtro: 'cocina', lavadora: 'patio', gas: 'entrada', extintor: 'entrada',
};

/** Para saber qué tanto falta: el centro del cuadro, en casillas. */
const [COLS, FILAS] = [12, 9];
/** Con esta parte limpia, lo que queda se va solo. */
const BASTA = 0.74;
const ANCHO_TRAPO = 70;

/** Un azar que siempre da lo mismo. */
function azarDe(semilla: number) {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function empolvar(lienzo: HTMLCanvasElement, noche: boolean, polvo: number, tarde: boolean) {
  const { clientWidth: w, clientHeight: h } = lienzo;
  const e = Math.min(2, devicePixelRatio || 1);
  lienzo.width = w * e;
  lienzo.height = h * e;
  const c = lienzo.getContext('2d')!;
  c.scale(e, e);
  const azar = azarDe(97);
  const [base, claro, oscuro] = noche ? ['142 131 110', '190 178 152', '84 76 60'] : ['203 191 166', '236 228 209', '156 142 116'];
  c.fillStyle = `rgb(${base} / ${0.5 + 0.3 * polvo})`;
  c.fillRect(0, 0, w, h);
  // Pelusas: unas claras y otras oscuras, más juntas hacia abajo.
  for (let i = 0; i < 520; i++) {
    const [x, y] = [azar() * w, h * (1 - azar() ** 1.5)];
    const r = 1.5 + azar() ** 3 * 17;
    c.fillStyle = `rgb(${azar() < 0.62 ? claro : oscuro} / ${0.06 + azar() * 0.13})`;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const [x, y, g] = [azar() * w, azar() * h, azar() * 6.3];
    c.strokeStyle = `rgb(${azar() < 0.5 ? claro : oscuro} / 0.5)`;
    c.lineWidth = 1.1;
    c.beginPath();
    c.arc(x, y, 5 + azar() * 11, g, g + 1.2 + azar());
    c.stroke();
  }
  if (!tarde) return;
  // Telarañas en dos esquinas.
  const telarana = (x: number, y: number, dx: number, dy: number, lado: number) => {
    c.strokeStyle = noche ? 'rgb(240 230 206 / .85)' : 'rgb(255 254 248 / .98)';
    c.lineWidth = 1.7;
    const rayos = [0.03, 0.4, 0.78, 1.17, 1.54].map((a) => [Math.cos(a) * dx * lado, Math.sin(a) * dy * lado]);
    for (const [rx, ry] of rayos) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + rx, y + ry);
      c.stroke();
    }
    for (const t of [0.3, 0.52, 0.74, 0.95]) {
      c.beginPath();
      rayos.forEach(([rx, ry], i) => {
        if (!i) return c.moveTo(x + rx * t, y + ry * t);
        const [ax, ay] = rayos[i - 1];
        c.quadraticCurveTo(x + ((ax + rx) / 2) * t * 0.82, y + ((ay + ry) / 2) * t * 0.82, x + rx * t, y + ry * t);
      });
      c.stroke();
    }
  };
  telarana(0, 0, 1, 1, 82);
  telarana(w, 0, -1, 1, 54);
}

/** El dulceabrigo rojo de toda la vida. */
const Dulceabrigo = () => (
  <svg viewBox="0 0 120 104" aria-hidden="true" focusable="false">
    <path d="M14 34C10 18 24 8 40 12C54 2 74 4 84 12C100 8 114 20 110 36C120 50 116 70 104 76C100 92 82 100 66 94C50 102 28 98 22 84C6 78 2 58 14 34Z" fill="#e0463a" stroke="#861f17" strokeWidth="5" strokeLinejoin="round" />
    <path d="M22 40C36 30 44 46 60 38S88 28 100 40M20 62C36 54 46 70 64 60S92 54 106 62M50 18C46 34 58 48 52 66S58 84 60 92" fill="none" stroke="#b52f25" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M24 30C24 22 32 18 40 21M86 21C94 18 102 26 101 34" fill="none" stroke="#ff9c8c" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M27 82C34 90 48 92 60 87C72 92 90 88 97 78" fill="none" stroke="#ffd9d1" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 6" />
  </svg>
);

const BRILLOS = [[20, 26, 1], [80, 18, 1.35], [88, 62, 0.9], [14, 66, 1.2], [62, 10, 0.75]] as const;

/** Pasarle el trapo a una cosa: el polvo se quita con el dedo, y al final queda brillando. */
export default function Trapo({ id, noche, polvo, tarde, alTerminar, control }: Props) {
  const cuadro = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const trapo = useRef<HTMLDivElement>(null);
  const objeto = useRef<SVGGElement>(null);
  const [limpia, setLimpia] = useState(polvo <= 0);
  const va = useRef({ x: 0, y: 0, giro: 0, hechas: new Set<number>(), listo: polvo <= 0, sostenido: false, solo: false });

  useEffect(() => {
    if (polvo > 0) empolvar(lienzo.current!, noche, polvo, tarde);
  }, [noche, polvo, tarde]);
  useEffect(() => sinRodar(cuadro.current!, () => va.current.sostenido), []);
  useSeDuerme(cuadro);

  const poner = (x: number, y: number, giro: number, sostiene: boolean) => {
    trapo.current!.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${giro}deg) scale(${sostiene ? 1 : 0.92})`;
  };
  const terminar = () => {
    va.current.listo = true;
    setLimpia(true);
    vibrar();
    if (!sinMovimiento()) objeto.current?.animate([{ transform: 'none' }, { transform: 'scale(1.06, 0.92)' }, { transform: 'scale(0.96, 1.06) translateY(-9px)' }, { transform: 'none' }], { duration: 560, delay: 120, easing: 'ease-out' });
    alTerminar();
  };
  /** Limpia de un punto a otro. */
  const pasar = (x: number, y: number) => {
    const v = va.current;
    const c = lienzo.current!.getContext('2d')!;
    const { clientWidth: w, clientHeight: h } = lienzo.current!;
    c.globalCompositeOperation = 'destination-out';
    c.lineCap = c.lineJoin = 'round';
    for (const [ancho, fuerza] of [[ANCHO_TRAPO + 18, 0.28], [ANCHO_TRAPO, 0.6], [ANCHO_TRAPO - 16, 1]]) {
      c.strokeStyle = `rgb(0 0 0 / ${fuerza})`;
      c.lineWidth = ancho;
      c.beginPath();
      c.moveTo(v.x, v.y);
      c.lineTo(x, y + 0.01);
      c.stroke();
    }
    const pasos = Math.ceil(Math.hypot(x - v.x, y - v.y) / 14) || 1;
    for (let i = 0; i <= pasos; i++) {
      const [px, py] = [v.x + ((x - v.x) * i) / pasos, v.y + ((y - v.y) * i) / pasos];
      for (let f = 0; f < FILAS; f++) for (let k = 0; k < COLS; k++) if (Math.hypot(((k + 0.5) / COLS) * w - px, ((f + 0.5) / FILAS) * h - py) < ANCHO_TRAPO * 0.52) v.hechas.add(f * COLS + k);
    }
    v.giro += (Math.max(-26, Math.min(26, (x - v.x) * 2.2)) - v.giro) * 0.3;
    [v.x, v.y] = [x, y];
    poner(x, y, v.giro, true);
    if (Math.random() < 0.4) mota(x, y);
    if (!v.listo && v.hechas.size / (COLS * FILAS) > BASTA) terminar();
  };
  /** Una pelusa que sale volando. */
  const mota = (x: number, y: number) => {
    if (sinMovimiento()) return;
    const m = document.createElement('i');
    m.className = 't-mota';
    cuadro.current!.append(m);
    const [dx, lado] = [(Math.random() - 0.5) * 90, 5 + Math.random() * 8];
    m.style.width = m.style.height = `${lado}px`;
    m.animate([{ transform: `translate(${x + dx * 0.3}px, ${y + 24}px)`, opacity: 1 }, { transform: `translate(${x + dx}px, ${y + 90}px)`, opacity: 0 }], { duration: 620, easing: 'ease-in' }).onfinish = () => m.remove();
  };

  const donde = (e: PointerEvent) => {
    const r = cuadro.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const alBajar = (e: PointerEvent<HTMLDivElement>) => {
    if (va.current.listo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    [va.current.x, va.current.y] = donde(e);
    va.current.sostenido = true;
    trapo.current!.dataset.quieto = '';
    pasar(...donde(e));
  };

  useImperativeHandle(control, () => ({
    solo: () => {
      const v = va.current;
      if (v.listo || v.solo) return;
      if (sinMovimiento()) return terminar();
      v.solo = true;
      const { clientWidth: w, clientHeight: h } = lienzo.current!;
      trapo.current!.dataset.quieto = '';
      [v.x, v.y] = [w * 0.86, h * 0.84];
      const [desde, dura] = [performance.now(), 1050];
      const paso = (ahora: number) => {
        if (!lienzo.current) return; // se cerró la hoja
        const t = Math.min(1, (ahora - desde) / dura);
        pasar(w * (0.5 + 0.4 * Math.cos(t * Math.PI * 6)), h * (0.88 - 0.78 * t));
        if (t < 1 && !v.listo) requestAnimationFrame(paso);
        else if (!v.listo) terminar();
      };
      requestAnimationFrame(paso);
    },
  }));

  const [ancho, alto] = COSAS[id].mide;
  const lado = Math.max(alto * 1.36, ancho * 1.02);
  const pared = PARED[id];
  return (
    <div
      className="t-cuadro o-casa"
      ref={cuadro}
      data-noche={noche || undefined}
      data-limpia={limpia || undefined}
      style={{ '--pared': `var(--${pared === 'cielo' ? 'cielo-1' : pared})`, '--suelo': `var(--${pared === 'cielo' ? 'teja' : pared === 'zarzo' ? 'zarzo-viga' : `${pared}-piso`})` } as CSSProperties}
      onPointerDown={alBajar}
      onPointerMove={(e) => va.current.sostenido && !va.current.listo && pasar(...donde(e))}
      onPointerUp={() => (va.current.sostenido = false)}
      onPointerCancel={() => (va.current.sostenido = false)}
    >
      <svg className="t-dibujo" viewBox={`${-lado * 0.75} ${-alto - (lado - alto) * 0.6} ${lado * 1.5} ${lado}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
        <ellipse cx="0" cy="0" rx={ancho * 0.5} ry="5" fill="rgb(0 0 0 / .18)" />
        <g ref={objeto} style={{ transformOrigin: '0 0' }}>
          <DibujoCosa id={id} />
        </g>
      </svg>
      {polvo > 0 && <canvas ref={lienzo} aria-hidden="true" />}
      <i className="t-destello" />
      {BRILLOS.map(([x, y, t], i) => (
        <svg key={i} className="t-brillo" viewBox="-12 -12 24 24" style={{ left: `${x}%`, top: `${y}%`, '--t': t, '--n': i } as CSSProperties} aria-hidden="true" focusable="false">
          <Brillo n={i} />
        </svg>
      ))}
      {polvo > 0 && (
        <div className="t-trapo" ref={trapo}>
          <div>
            <Dulceabrigo />
          </div>
        </div>
      )}
    </div>
  );
}
