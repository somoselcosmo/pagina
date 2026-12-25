/* El taco de hojas. Jalada hacia abajo, la hoja de hoy se rasga por los huequitos y se la lleva el viento; de lado, se hojea. */
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type PointerEvent, type ReactNode, type Ref } from 'react';
import { mas } from './dias';

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const entre = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));
interface Pose { x: number; y: number; z: number; gx: number; gy: number; e: number }
const pose = ({ x, y, z, gx, gy, e }: Pose) => `perspective(1100px) translate3d(${x}px, ${y}px, 0) rotateZ(${z}deg) rotateX(${gx}deg) rotateY(${gy}deg) scale(${e})`;
/** Hojear: la hoja está cosida arriba, así que se levanta por abajo. */
const levantada = (g: number) => `perspective(1700px) translateY(-50%) rotateX(${g}deg) translateY(50%)`;
const VUELTA = 104;

export interface ControlTaco {
  arrancar: () => void;
  /** Para la foto: la deja a medio rasgar, o a mitad del vuelo */
  posar: (como: 'rasga' | 'vuela') => void;
}
interface Props {
  dia: string;
  arrancable: boolean;
  pinta: (fecha: string, encima: boolean) => ReactNode;
  alPasar: (fecha: string) => void;
  alArrancar: () => void;
  control?: Ref<ControlTaco>;
}
export default function Taco({ dia, arrancable, pinta, alPasar, alArrancar, control }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const cae = useRef<HTMLDivElement>(null); // el aire por donde se va volando
  const dedo = useRef<{ x: number; y: number; t: number; va?: 'pasa' | 'rasga'; lado: 1 | -1; rasgado: number; huecos: number } | undefined>(undefined);
  const hoja = (cual: 'antes' | 'esta') => caja.current!.querySelector<HTMLElement>(`:scope > [data-cual=${cual}]`)!;

  // Al cambiar de día, cada hoja vuelve a su puesto antes de que se vea.
  useLayoutEffect(() => {
    for (const h of caja.current!.querySelectorAll<HTMLElement>(':scope > .h-hoja')) {
      h.getAnimations().forEach((a) => a.cancel());
      h.style.transform = '';
      h.style.setProperty('--rasgado', '0');
    }
  }, [dia]);

  // Con muchas cosas, la hoja es más alta que la pantalla. Arriba del todo, jalar arranca; más abajo, el dedo sube y baja.
  useEffect(() => {
    const rueda = caja.current!.closest<HTMLElement>('.contenido')!;
    const mira = () => caja.current?.toggleAttribute('data-bajado', rueda.scrollTop > 2);
    rueda.addEventListener('scroll', mira, { passive: true });
    return () => rueda.removeEventListener('scroll', mira);
  }, []);
  useLayoutEffect(() => {
    caja.current!.closest('.contenido')!.scrollTop = 0;
  }, [dia]);

  /** La hoja cuelga del último huequito que aguanta: gira alrededor de él. */
  const poseRasgada = (el: HTMLElement, lado: 1 | -1, r: number, jala: number): Pose => {
    const w = el.offsetWidth, h = el.offsetHeight, z = lado * (3 * r + 10 * r ** 2.2), a = (z * Math.PI) / 180;
    const px = lado > 0 ? w * (1 - r) : w * r, cx = w / 2 - px, cy = h / 2;
    return { x: px + Math.cos(a) * cx - Math.sin(a) * cy - w / 2, y: Math.sin(a) * cx + Math.cos(a) * cy - h / 2 + jala * entre(0, 1, (r - 0.75) * 4), z, gx: -7 * r, gy: 0, e: 1 };
  };

  const volar = (el: HTMLElement, desde: Pose, lado: 1 | -1, parar?: number) => {
    const copia = el.cloneNode(true) as HTMLElement;
    copia.dataset.cual = 'vuela';
    copia.style.setProperty('--rasgado', '1');
    cae.current!.append(copia);
    const { x, y, z } = desde;
    const pasos: [number, Pose][] = [
      [0, desde],
      [0.16, { x: x - 14 * lado, y: y + 74, z: z * 1.5, gx: -20, gy: 26, e: 0.95 }],
      [0.4, { x: 34, y: 66, z: -9 * lado, gx: 8, gy: 138, e: 0.76 }],
      [0.6, { x: 62, y: -92, z: 8, gx: -6, gy: 196, e: 0.62 }],
      [0.8, { x: 120, y: -290, z: -12, gx: 18, gy: 236, e: 0.5 }],
      [1, { x: 330, y: -640, z: 30, gx: 30, gy: 350, e: 0.36 }],
    ];
    const vuelo = copia.animate(pasos.map(([offset, p]) => ({ offset, transform: pose(p) })), { duration: 1500, easing: 'cubic-bezier(.35,.1,.55,.95)', fill: 'forwards' });
    if (parar !== undefined) {
      vuelo.pause();
      vuelo.currentTime = parar * 1500;
    } else vuelo.finished.then(() => copia.remove(), () => copia.remove());
  };
  const arrancar = (desde?: Pose, lado: 1 | -1 = 1, parar?: number) => {
    const el = hoja('esta');
    if (quieto()) return alArrancar();
    volar(el, desde ?? poseRasgada(el, lado, 0.9, 30), lado, parar);
    navigator.vibrate?.([8, 30, 14]);
    alArrancar();
  };

  useImperativeHandle(control, () => ({
    arrancar: () => {
      const el = hoja('esta');
      if (quieto()) return alArrancar();
      // Sola: se rasga de un tirón y sale.
      const t0 = performance.now();
      const paso = (t: number) => {
        const r = entre(0, 1, (t - t0) / 260) ** 1.6;
        el.style.setProperty('--rasgado', String(r));
        el.style.transform = pose(poseRasgada(el, 1, r * 0.92, 30));
        if (r < 1) requestAnimationFrame(paso);
        else arrancar(poseRasgada(el, 1, 0.92, 30));
      };
      requestAnimationFrame(paso);
    },
    posar: (como) => {
      const el = hoja('esta');
      if (como === 'vuela') return arrancar(poseRasgada(el, 1, 0.9, 30), 1, 0.61);
      el.style.setProperty('--rasgado', '0.62');
      el.style.transform = pose(poseRasgada(el, 1, 0.62, 34));
    },
  }));

  const baja = (e: PointerEvent) => {
    if ((e.target as Element).closest('.h-esquina')) return;
    const r = caja.current!.getBoundingClientRect();
    dedo.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, lado: e.clientX > r.left + r.width / 2 ? 1 : -1, rasgado: 0, huecos: 0 };
  };
  const mueve = (e: PointerEvent) => {
    const d = dedo.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.va) {
      if (Math.hypot(dx, dy) < 9) return;
      if (Math.abs(dx) > Math.abs(dy)) d.va = 'pasa';
      else if (dy > 0 && arrancable && !caja.current!.hasAttribute('data-bajado')) d.va = 'rasga';
      else return void (dedo.current = undefined);
      caja.current!.setPointerCapture(e.pointerId);
    }
    const w = caja.current!.offsetWidth;
    if (d.va === 'pasa') {
      if (dx < 0) hoja('esta').style.transform = levantada(entre(0, VUELTA, (-dx / w) * 150));
      else hoja('antes').style.transform = levantada(entre(0, VUELTA, VUELTA - (dx / w) * 150));
      return;
    }
    const el = hoja('esta');
    d.rasgado = entre(0, 1, dy / 200) ** 0.9;
    el.style.setProperty('--rasgado', String(d.rasgado));
    el.style.transform = pose(poseRasgada(el, d.lado, d.rasgado, dy * 0.2));
    // Cada huequito que se suelta se siente en la mano.
    const van = Math.floor(d.rasgado * 16);
    if (van > d.huecos) navigator.vibrate?.(5);
    d.huecos = van;
  };
  const sube = (e: PointerEvent) => {
    const d = dedo.current;
    dedo.current = undefined;
    if (!d?.va) return;
    const deja = e.type === 'pointercancel', dx = deja ? 0 : e.clientX - d.x, dy = deja ? 0 : e.clientY - d.y, rapido = (e.timeStamp - d.t) < 260;
    if (d.va === 'rasga') {
      const el = hoja('esta');
      const p = poseRasgada(el, d.lado, d.rasgado, dy * 0.2);
      if (!deja && (d.rasgado > 0.5 || (rapido && dy > 50))) return arrancar(p, d.lado);
      el.animate([{ transform: pose(p) }, { transform: pose(poseRasgada(el, d.lado, 0, 0)) }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      el.style.transform = '';
      el.style.setProperty('--rasgado', '0');
      return;
    }
    const w = caja.current!.offsetWidth, sigue = dx < 0, el = hoja(sigue ? 'esta' : 'antes');
    const va = Math.abs(dx) > w * 0.24 || (rapido && Math.abs(dx) > 28);
    const a = sigue ? (va ? VUELTA : 0) : va ? 0 : VUELTA;
    const mueveHoja = el.animate([{ transform: el.style.transform }, { transform: levantada(a) }], { duration: quieto() ? 0 : 280, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
    mueveHoja.finished.then(() => (va ? alPasar(mas(dia, sigue ? 1 : -1)) : (mueveHoja.cancel(), void (el.style.transform = ''))), () => {});
  };

  return (
    <div className="k-taco" ref={caja} onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube}>
      <i className="k-borde" />
      <i className="k-borde" />
      {([[1, 'sigue'], [0, 'esta'], [-1, 'antes']] as const).map(([n, cual]) => {
        const f = mas(dia, n);
        return (
          <div className="h-hoja" key={f} data-cual={cual} inert={cual !== 'esta'}>
            {pinta(f, cual === 'esta')}
          </div>
        );
      })}
      <div className="k-aire" ref={cae} aria-hidden="true" />
    </div>
  );
}
