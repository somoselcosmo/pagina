import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type PointerEvent, type ReactNode, type Ref } from 'react';
import { sinRodar } from '../../base/dedo';
import { sumarDias } from '../../base/fechas';
import { sinMovimiento } from '../../base/movimiento';
import { enVozAlta } from './HojaDia';

/*
 * El taco de hojas. Jalada hacia abajo, la de encima se rasga por los huequitos y se la lleva el viento; de lado, se
 * hojea. La hoja se mueve aquí, sin pasar por React: así sigue al dedo aunque el celular sea lento.
 */

const entre = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));

interface Pose {
  x: number;
  y: number;
  /** Cuánto gira: de plano, hacia atrás y sobre sí misma */
  z: number;
  gx: number;
  gy: number;
  escala: number;
}
const enCss = ({ x, y, z, gx, gy, escala }: Pose) => `perspective(1100px) translate3d(${x}px, ${y}px, 0) rotateZ(${z}deg) rotateX(${gx}deg) rotateY(${gy}deg) scale(${escala})`;

/** Al hojear, la hoja se levanta por abajo: está cosida arriba. */
const levantada = (grados: number) => `perspective(1700px) translateY(-50%) rotateX(${grados}deg) translateY(50%)`;
/** Tan levantada que ya no se ve. */
const VOLTEADA = 104;

/** Un lado de la hoja: del que se jala, o al que va. */
type Lado = 1 | -1;
/** A medio rasgar: cuelga del último huequito que aguanta, y gira alrededor de él. `r` va de 0 a 1. */
function rasgada(el: HTMLElement, lado: Lado, r: number, jala: number): Pose {
  const [w, h, z] = [el.offsetWidth, el.offsetHeight, lado * (3 * r + 10 * r ** 2.2)];
  const a = (z * Math.PI) / 180;
  const px = lado > 0 ? w * (1 - r) : w * r;
  const [cx, cy] = [w / 2 - px, h / 2];
  return { x: px + Math.cos(a) * cx - Math.sin(a) * cy - w / 2, y: Math.sin(a) * cx + Math.cos(a) * cy - h / 2 + jala * entre(0, 1, (r - 0.75) * 4), z, gx: -7 * r, gy: 0, escala: 1 };
}

/** La que todavía no se arranca, o la de un día que ya pasó: cede un poquito y no se suelta. */
const cediendo = (jala: number): Pose => ({ x: 0, y: 14 * (1 - Math.exp(-Math.max(0, jala) / 110)), z: 0, gx: 0, gy: 0, escala: 1 });

const [VUELO_MS, TIRON_MS] = [1500, 260];
/** Hasta dónde hay que rasgarla para que se suelte. */
const SE_SUELTA = 0.5;
/** Lo que hay que bajar el dedo para rasgarla toda. */
const LARGO_TIRON = 200;
const HUECOS = 16;
/** Un gesto más corto que esto es un empujón. */
const RAPIDO_MS = 260;

const sentir = (como: number | number[]) => {
  try {
    navigator.vibrate?.(como);
  } catch {
    /* sin vibración */
  }
};

export interface ControlTaco {
  /** Sola, sin el dedo: se rasga de un tirón y sale volando */
  arrancar: () => void;
}
interface Props {
  dia: string;
  /** La hoja que se ve al levantar esta. Casi siempre la del día siguiente */
  debajo: string;
  arrancable: boolean;
  pinta: (fecha: string) => ReactNode;
  alPasar: (fecha: string) => void;
  /** Devuelve true si quedó arrancada */
  alArrancar: () => Promise<boolean>;
  control?: Ref<ControlTaco>;
}

export default function Taco({ dia, debajo, arrancable, pinta, alPasar, alArrancar, control }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const aire = useRef<HTMLDivElement>(null);
  const dedo = useRef<{ x: number; y: number; hora: number; va?: 'pasa' | 'rasga' | 'cede'; lado: Lado; rasgado: number; huecos: number } | null>(null);
  const hoja = (cual: 'antes' | 'esta') => caja.current!.querySelector<HTMLElement>(`:scope > [data-cual=${cual}]`)!;
  const antes = sumarDias(dia, -1);

  /** Cada hoja en su puesto. */
  const acomodar = () => {
    for (const h of caja.current!.querySelectorAll<HTMLElement>(':scope > .al-hoja')) {
      for (const a of h.getAnimations()) a.cancel();
      h.style.cssText = '';
    }
  };
  // Al cambiar de día, antes de que se vea.
  useLayoutEffect(() => {
    acomodar();
    caja.current!.closest('.contenido')!.scrollTop = 0;
  }, [dia]);

  useEffect(() => sinRodar(caja.current!, () => !!dedo.current?.va), []);
  // Con muchas cosas la hoja es más alta que la pantalla. Arriba del todo, jalar arranca; más abajo, el dedo sube y baja.
  useEffect(() => {
    const rueda = caja.current!.closest<HTMLElement>('.contenido')!;
    const mirar = () => caja.current?.toggleAttribute('data-bajado', rueda.scrollTop > 2);
    rueda.addEventListener('scroll', mirar, { passive: true });
    return () => rueda.removeEventListener('scroll', mirar);
  }, []);

  /** Una copia se va con el viento, y por debajo ya está la otra. */
  const volar = (el: HTMLElement, desde: Pose, lado: Lado) => {
    const copia = el.cloneNode(true) as HTMLElement;
    copia.dataset.cual = 'vuela';
    copia.inert = true;
    copia.style.setProperty('--rasgado', '1');
    aire.current!.append(copia);
    const { x, y, z } = desde;
    const pasos: [number, Pose][] = [
      [0, desde],
      [0.16, { x: x - 14 * lado, y: y + 74, z: z * 1.5, gx: -20, gy: 26, escala: 0.95 }],
      [0.4, { x: 34, y: 66, z: -9 * lado, gx: 8, gy: 138, escala: 0.76 }],
      [0.6, { x: 62, y: -92, z: 8, gx: -6, gy: 196, escala: 0.62 }],
      [0.8, { x: 120, y: -290, z: -12, gx: 18, gy: 236, escala: 0.5 }],
      [1, { x: 330, y: -640, z: 30, gx: 30, gy: 350, escala: 0.36 }],
    ];
    const vuelo = copia.animate(
      pasos.map(([offset, p]) => ({ offset, transform: enCss(p) })),
      { duration: VUELO_MS, easing: 'cubic-bezier(.35,.1,.55,.95)', fill: 'forwards' },
    );
    vuelo.finished.catch(() => {}).finally(() => copia.remove());
  };
  const soltar = async (desde?: Pose, lado: Lado = 1) => {
    const el = hoja('esta');
    if (!sinMovimiento()) {
      volar(el, desde ?? rasgada(el, lado, 0.9, 30), lado);
      el.style.visibility = 'hidden';
      sentir([8, 30, 14]);
    }
    // Si no se pudo guardar, sigue pegada.
    if (!(await alArrancar()) && caja.current) acomodar();
  };
  const tirando = useRef(false);
  useImperativeHandle(control, () => ({
    arrancar() {
      if (tirando.current) return;
      if (sinMovimiento()) return void soltar();
      tirando.current = true;
      const [el, inicio] = [hoja('esta'), performance.now()];
      requestAnimationFrame(function paso(ahora) {
        if (!el.isConnected) return void (tirando.current = false);
        const r = entre(0, 1, (ahora - inicio) / TIRON_MS) ** 1.6;
        const p = rasgada(el, 1, r * 0.92, 30);
        el.style.setProperty('--rasgado', String(r));
        el.style.transform = enCss(p);
        if (r < 1) return void requestAnimationFrame(paso);
        tirando.current = false;
        soltar(p);
      });
    },
  }));

  const baja = (e: PointerEvent) => {
    if (!e.isPrimary || tirando.current || (e.target as Element).closest('.al-esquina')) return;
    const r = caja.current!.getBoundingClientRect();
    dedo.current = { x: e.clientX, y: e.clientY, hora: e.timeStamp, lado: e.clientX > r.left + r.width / 2 ? 1 : -1, rasgado: 0, huecos: 0 };
  };
  const mueve = (e: PointerEvent) => {
    const de = dedo.current;
    if (!de || !e.isPrimary) return;
    const [dx, dy] = [e.clientX - de.x, e.clientY - de.y];
    if (!de.va) {
      if (Math.hypot(dx, dy) < 9) return;
      if (Math.abs(dx) > Math.abs(dy)) de.va = 'pasa';
      else if (dy > 0 && !caja.current!.hasAttribute('data-bajado')) de.va = arrancable ? 'rasga' : 'cede';
      else return void (dedo.current = null);
      caja.current!.setPointerCapture(e.pointerId);
    }
    if (de.va === 'pasa') {
      const g = (Math.abs(dx) / caja.current!.offsetWidth) * 150;
      if (dx < 0) {
        hoja('esta').style.transform = levantada(entre(0, VOLTEADA, g));
        hoja('antes').style.transform = '';
      } else {
        hoja('antes').style.transform = levantada(entre(0, VOLTEADA, VOLTEADA - g));
        hoja('esta').style.transform = '';
      }
      return;
    }
    const el = hoja('esta');
    if (de.va === 'cede') return void (el.style.transform = enCss(cediendo(dy)));
    de.rasgado = entre(0, 1, dy / LARGO_TIRON) ** 0.9;
    el.style.setProperty('--rasgado', String(de.rasgado));
    el.style.transform = enCss(rasgada(el, de.lado, de.rasgado, dy * 0.2));
    // Cada huequito que se suelta se siente en la mano.
    const van = Math.floor(de.rasgado * HUECOS);
    if (van > de.huecos) sentir(5);
    de.huecos = van;
  };
  const sube = (e: PointerEvent) => {
    const de = dedo.current;
    dedo.current = null;
    if (!de?.va) return;
    // Si el celular le quitó el gesto a la app, no cuenta.
    const cuenta = e.type !== 'pointercancel';
    const [dx, dy] = cuenta ? [e.clientX - de.x, e.clientY - de.y] : [0, 0];
    const rapido = e.timeStamp - de.hora < RAPIDO_MS;
    if (de.va !== 'pasa') {
      const el = hoja('esta');
      const p = de.va === 'cede' ? cediendo(dy) : rasgada(el, de.lado, de.rasgado, dy * 0.2);
      if (de.va === 'rasga' && cuenta && (de.rasgado > SE_SUELTA || (rapido && dy > 50))) return void soltar(p, de.lado);
      acomodar();
      if (!sinMovimiento()) el.animate([{ transform: enCss(p) }, { transform: enCss(rasgada(el, de.lado, 0, 0)) }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      return;
    }
    const sigue = dx < 0;
    const el = hoja(sigue ? 'esta' : 'antes');
    const va = Math.abs(dx) > caja.current!.offsetWidth * 0.24 || (rapido && Math.abs(dx) > 28);
    const hasta = sigue === va ? VOLTEADA : 0;
    const paso = el.animate([{ transform: el.style.transform || levantada(sigue ? 0 : VOLTEADA) }, { transform: levantada(hasta) }], { duration: sinMovimiento() ? 0 : 280, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
    paso.finished.then(() => (va ? alPasar(sigue ? debajo : antes) : acomodar())).catch(() => {});
  };

  return (
    <div className="al-taco" ref={caja} onPointerDown={baja} onPointerMove={mueve} onPointerUp={sube} onPointerCancel={sube}>
      <i className="al-borde" />
      <i className="al-borde" />
      {(
        [
          [debajo, 'sigue'],
          [dia, 'esta'],
          [antes, 'antes'],
        ] as const
      ).map(([f, cual]) => (
        <div className="al-hoja" key={f} data-cual={cual} inert={cual !== 'esta'} aria-hidden={cual !== 'esta'}>
          {pinta(f)}
        </div>
      ))}
      <div className="al-aire" ref={aire} aria-hidden="true" />
      {/* Con el dedo se hojea. Para quien no ve la pantalla, o usa teclado, van estos. */}
      <button type="button" className="al-hojear" onClick={() => alPasar(antes)}>
        Hoja anterior: {enVozAlta(antes)}
      </button>
      <button type="button" className="al-hojear" onClick={() => alPasar(debajo)}>
        Hoja siguiente: {enVozAlta(debajo)}
      </button>
    </div>
  );
}
