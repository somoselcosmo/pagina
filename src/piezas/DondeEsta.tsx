/*
 * El último paso de las instrucciones de un módulo: su barra de abajo, para tocar cada parte y ver para qué es.
 * Los estilos están en src/estilos/instrucciones.css. Un dedo la va tocando solo, para que se entienda que se puede. Al primer toque de la persona, se va y no vuelve.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sinMovimiento } from '../base/movimiento';
import Dedo from './Dedo';
import Icono, { type NombreIcono } from './Icono';

export interface ParteDelModulo {
  texto: string;
  icono: NombreIcono;
  para: string;
  /** Es la moneda del medio */
  moneda?: true;
}

const SUAVE = 'cubic-bezier(0.3, 0.7, 0.2, 1)';
/** Lo que espera para empezar, y lo que deja para leer entre un toque y el otro, en milisegundos. */
const [EMPIEZA, LEE] = [1100, 3400];
/** De dónde sale el dedo, desde lo que va a tocar. */
const LEJOS = [34, 62];
/** Lo que ocupa el dedo desde la punta hacia la derecha. */
const A_LA_DERECHA = 32;

export default function DondeEsta({ de, partes, children }: { de: string; partes: readonly ParteDelModulo[]; children?: ReactNode }) {
  const [cual, setCual] = useState(0);
  /** La persona ya tocó una: entendió. */
  const [suyo, setSuyo] = useState(false);
  const barra = useRef<HTMLDivElement>(null);
  const dedo = useRef<SVGSVGElement>(null);
  const onda = useRef<HTMLElement>(null);

  useEffect(() => {
    if (suyo) return;
    const [b, d] = [barra.current!, dedo.current!];
    /** Dónde queda la punta del dedo para tocar esa. */
    const punto = (i: number) => {
      const [yo, x] = [b.getBoundingClientRect(), b.querySelectorAll('button i')[i].getBoundingClientRect()];
      return [x.left + x.width / 2 - yo.left, x.top + x.height / 2 - yo.top + 5];
    };
    // Llega de lado, sin salirse de la pantalla.
    const en = ([x, y]: number[], lejos = 0, escala = 1) => `translate(${Math.min(x + LEJOS[0] * lejos, innerWidth - b.getBoundingClientRect().left - A_LA_DERECHA)}px, ${y + LEJOS[1] * lejos}px) scale(${escala})`;
    if (sinMovimiento()) {
      // Quieto, señalando la segunda: se entiende igual.
      const pon = () => Object.assign(d.style, { transform: en(punto(1)), opacity: '1' });
      const o = new ResizeObserver(pon);
      o.observe(b);
      return () => o.disconnect();
    }
    let sigue = true;
    const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const mueve = (pasos: Keyframe[], duration: number, easing = SUAVE) => d.animate(pasos, { duration, easing, fill: 'forwards' }).finished.catch(() => {});
    void (async () => {
      await espera(EMPIEZA);
      for (let i = 1; i < partes.length && sigue; i++) {
        const p = punto(i);
        await mueve([{ transform: en(p, 1), opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: en(p), opacity: 1 }], 620);
        await mueve([{ transform: en(p), opacity: 1 }, { transform: en(p, 0, 0.84), opacity: 1 }], 130, 'ease-in');
        if (!sigue) return;
        setCual(i);
        Object.assign(onda.current!.style, { left: `${p[0]}px`, top: `${p[1] - 5}px` });
        onda.current!.animate([{ transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0.55 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }], { duration: 560, easing: 'ease-out' });
        await mueve([{ transform: en(p, 0, 0.84), opacity: 1 }, { transform: en(p), opacity: 1 }], 200);
        await espera(260);
        await mueve([{ transform: en(p), opacity: 1 }, { transform: en(p, 0.7), opacity: 0 }], 360, 'ease-in');
        await espera(LEE);
      }
    })();
    return () => {
      sigue = false;
      for (const a of d.getAnimations()) a.cancel();
    };
  }, [suyo, partes]);

  const p = partes[cual];
  return (
    <div className="ins-donde">
      {/* Lo que cambia solo no se lee en voz alta: interrumpiría. */}
      <div className="ins-cuenta" aria-live={suyo ? 'polite' : 'off'}>
        <div key={p.texto}>
          <Icono nombre={p.icono} tamano={34} />
          <strong>{p.texto}</strong>
          <p>{p.para}</p>
        </div>
      </div>
      <div className="ins-barra" role="group" aria-label={`Las partes de ${de}`} style={{ '--de': partes.length } as CSSProperties} ref={barra} onPointerDown={() => setSuyo(true)}>
        {partes.map((x, i) => (
          <button
            type="button"
            key={x.texto}
            aria-pressed={i === cual}
            className={x.moneda && 'moneda'}
            onClick={() => {
              setSuyo(true);
              setCual(i);
            }}
          >
            <i>
              <Icono nombre={x.icono} />
            </i>
            {x.texto}
          </button>
        ))}
        {!suyo && (
          <>
            <em className="ins-onda" ref={onda} aria-hidden="true" />
            <Dedo ref={dedo} />
          </>
        )}
      </div>
      {children}
      <p className="ins-nota">Para ver esto otra vez: Ajustes, Mis módulos, {de}.</p>
    </div>
  );
}
