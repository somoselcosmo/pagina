import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { sinMovimiento } from '../../base/movimiento';

/** La tapa. Empieza abajo en el centro y le da la vuelta. */
const CONTORNO = 'M150 262H78A22 22 0 0 1 56 240V58A22 22 0 0 1 78 36H222A22 22 0 0 1 244 58V240A22 22 0 0 1 222 262H150';

export type Cara = 'bien' | 'feliz' | 'pensando';
const BOCAS: Record<Cara, string> = { bien: 'M157 152C161 160 173 160 177 152', feliz: 'M153 150C158 166 176 166 181 150', pensando: 'M158 157C163 153 170 160 176 154' };

export interface ControlLibrito {
  /** Da un brinquito, como cuando alguien lo saca de la repisa */
  brincar: () => void;
}

interface Props {
  cara?: Cara;
  /** Qué parte del contorno va pintada, de 0 a 1: hasta dónde va la cinta de lo que se está leyendo */
  parte?: number;
  /** Cuántas veces se ha pintado aquí mismo: cada una, brinca */
  veces?: number;
  control?: Ref<ControlLibrito>;
}

/** El libro de La estantería, con su cinta. Si hay algo que devolver, se queda pensando. */
export default function Librito({ cara = 'bien', parte = 1, veces = 0, control }: Props) {
  const libro = useRef<SVGGElement>(null);
  const brincar = () => {
    if (sinMovimiento()) return;
    libro.current?.animate(
      [{ transform: 'none' }, { transform: 'translateY(8px) scale(1.05, .93)', offset: 0.18 }, { transform: 'translateY(-22px) rotate(-5deg)', offset: 0.45 }, { transform: 'translateY(3px) rotate(3deg)', offset: 0.75 }, { transform: 'none' }],
      { duration: 720, easing: 'ease-in-out' },
    );
  };
  useImperativeHandle(control, () => ({ brincar }));
  useEffect(() => {
    if (veces) brincar();
  }, [veces]);

  const p = Math.min(1, parte) * 100;
  return (
    <div className="librito" data-cara={cara} onClick={brincar}>
      <svg viewBox="0 0 300 300" aria-hidden="true" focusable="false">
        <g className="l-libro" ref={libro}>
          <path className="l-cinta" d="M170 262V298L184 285L198 298V262" />
          <path className="l-hojas" d="M74 226H238V252A8 8 0 0 1 230 260H82A8 8 0 0 1 74 252Z" />
          <path className="l-renglones" d="M92 243H236" />
          <rect className="l-tapa" x="62" y="42" width="176" height="192" rx="17" />
          <path className="l-lomo" d="M79 42H94V234H79A17 17 0 0 1 62 217V59A17 17 0 0 1 79 42Z" />
          <path className="l-doblez" d="M94 44V232" />
          <path className="l-adorno" d="M118 74H214M118 206H214" />
          <g className="l-cara">
            {cara === 'feliz' ? (
              <path className="l-tinta" d="M129 140C132 131 143 131 146 140M188 140C191 131 202 131 205 140" />
            ) : (
              <>
                <circle className="l-ojo" cx="138" cy="137" r="7" />
                <circle className="l-ojo" cx="196" cy="137" r="7" />
                <circle className="l-brillo" cx="140.4" cy="134.4" r="2.2" />
                <circle className="l-brillo" cx="198.4" cy="134.4" r="2.2" />
              </>
            )}
            <circle className="l-mejilla" cx="121" cy="157" r="9" />
            <circle className="l-mejilla" cx="213" cy="157" r="9" />
            <path className="l-tinta" d={BOCAS[cara]} />
          </g>
          <path className="l-pista" d={CONTORNO} />
          {p > 0 && <path className="l-avance" d={CONTORNO} pathLength="100" strokeDasharray={`${p} 100`} />}
        </g>
      </svg>
    </div>
  );
}
