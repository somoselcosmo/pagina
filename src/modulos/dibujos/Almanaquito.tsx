import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { sinMovimiento } from '../../base/movimiento';

/** Del 0 al 9, dibujados con la letra Caprasimo (public/letra/LICENCIA-caprasimo.txt), al doble de su tamaño. Todos miden lo mismo de ancho. */
const NUMEROS = [
  'M46-94q10 0 17 3 7 4 12 10 4 7 7 15 2 8 2 17 0 9-2 19-2 9-7 16-4 8-12 12-7 5-18 5-11 0-19-4-8-4-12-11-5-6-7-15-2-9-2-19 0-9 2-18 3-9 8-15 5-7 13-11 7-4 18-4ZM45-10q2 0 3-3 1-3 2-8 1-4 1-9 0-4 0-8 0-4 0-5 0-2 0-7 0-4 0-9 0-6-1-11-1-5-2-8-1-3-4-3-2 0-3 3-1 2-2 6 0 3-1 7 0 3 0 4 0 4 0 8 0 4 0 8 0 2 0 7 0 4 0 10 1 5 1 9 1 4 2 6 1 1 2 2 1 1 2 1Z',
  'M5-76q0-4 3-6 2-3 6-3 3 0 5 0 2 0 4 0 6 0 10-1 5-1 10-3 3-1 6-2 2-1 5-1 4 0 6 2 3 2 3 7l0 59q0 3 2 5 2 1 6 1 3 1 7 1 3 1 6 3 2 2 2 6 0 4-2 6-2 2-6 2l-65 0q-4 0-6-2-3-2-3-6 0-5 3-6 3-2 6-3 4 0 8-1 4 0 6-1 3-1 3-5l0-35q0-4-2-6-1-2-5-2-2 0-3 0-2 0-3 0-5 0-9-1-3-2-3-8Z',
  'M5-14q0-6 2-9 3-4 7-6 4-3 10-3 2 0 3-1 2-1 3-2 7-5 10-9 4-5 5-10 1-6 1-14 0-1 0-3 0-3-1-6 0-2-1-4-1-2-3-2-2 0-3 1-1 2-2 4 0 2 0 4l0 7q0 7-4 11-4 5-11 5-7 0-11-5-3-6-3-12 0-8 3-13 4-5 9-8 5-3 12-4 6-1 12-1 7 0 14 1 6 1 11 5 5 3 8 8 3 5 3 13 0 8-3 14-4 6-10 11-5 4-12 7-2 1-4 2-2 1-4 2 4 0 8 1 5 0 9 0 4 0 7-1 3-2 4-4 2-1 3-3 2-1 4-1 3 0 4 3 1 3 1 5 0 1 0 1 0 1 0 2-1 5-2 11-1 6-4 10-3 5-7 7-5 3-12 3-6 0-11-3-6-4-8-10 0-2-1-3 0-1-2-1-2 0-2 1-1 2-1 3-2 7-6 10-3 3-11 3-7 0-10-5-4-6-4-12Z',
  'M85-28q0 9-4 15-4 6-10 9-6 4-13 5-7 2-14 2-6 0-12-1-6-1-12-3-6-2-10-7-3-4-3-11 0-6 4-11 4-5 11-5 7 0 10 4 4 4 4 10l0 7q0 3 3 4 3 2 5 2 4 0 6-3 2-2 3-5 1-3 1-7 0-6-2-9-2-3-4-3-3-1-6-1-4 0-6 0-3 0-5-2-2-2-2-6 0-3 1-6 2-2 4-4l14-11-15 0q-3 0-5 1-1 1-3 5-1 3-2 6-2 3-6 3-4 0-6-2-1-3-1-6l2-24q0-5 3-7 3-2 7-2l55 0q4 0 6 2 3 3 3 7 0 3-2 6-3 2-5 4 0 1-1 1 0 1 0 1l-25 18q1 0 2 0 8 0 14 2 7 3 11 9 5 5 5 13Z',
  'M26-8q0-4 2-6 2-2 4-2 3-1 4-2 2-1 3-5l-29 0q-4 0-6-2-1-3-1-7 0-3 1-6 2-3 4-4 3-3 6-5 3-2 6-4 1-1 3-3 2-3 3-5 2-3 2-5 0-3-2-6-1-2-2-5-1-3-1-6 0-8 6-12 6-4 13-4 8 0 13 4 4 4 4 11 0 5-2 9-2 4-5 8-3 3-6 6l-23 21 16 0q0-1 1-3 0-2 2-3l16-17q2-2 3-3 2-1 4-1 3 0 4 2 0 2 0 4l1 21 5 0q4 0 6 2 2 2 2 5 0 4-2 6-2 2-6 2l-5 0q0 3 2 5 2 1 4 2 2 1 3 3 2 2 2 5 0 8-8 8l-39 0q-8 0-8-8Z',
  'M7-18q0-7 4-12 4-5 11-5 7 0 10 4 4 4 4 10l0 7q0 3 2 4 3 2 5 2 4 0 6-2 2-2 2-6 0-3 0-6 0-5-1-9-1-4-4-7-3-2-9-2l-9 0q-2 1-4 2-2 0-4 0-4 0-5-2-2-2-2-5l0-36q0-5 2-8 3-4 8-4 2 0 4 1 2 0 4 0 12 2 24 2 5 0 9 0 5 0 10-2 1 0 2-1 1-1 2-1 3 0 4 2 1 2 1 5 0 10-5 16-5 6-12 8-8 3-17 3-5 0-11-1-6 0-11-2l0 10q5-2 10-3 5 0 11 0 9 0 16 3 8 3 13 9 5 6 5 16 0 9-4 15-3 6-9 9-6 4-13 5-8 2-15 2-5 0-11-1-6-1-11-3-6-2-9-7-3-4-3-10Z',
  'M50-94q5 0 10 1 6 1 11 3 4 3 7 7 4 4 4 9 0 7-4 12-4 4-12 4-7 0-11-3-4-3-4-11l0-4q0-5-4-5-3 0-5 3-2 3-3 8-1 4-1 10-1 5-1 9 5-2 10-4 6-1 10-1 13 0 20 7 7 7 7 20 0 11-6 18-5 7-14 10-8 4-18 4-14 0-23-6-9-6-13-17-5-10-5-23 0-14 5-26 5-11 15-18 10-7 25-7ZM45-40q-2 0-4 1-2 0-4 2 0 3 0 7 1 5 1 9 1 5 3 7 2 3 5 3 4 0 5-2 1-3 2-6 0-3 0-6 0-2 0-6-1-3-3-6-1-3-5-3Z',
  'M63-16q0 8-5 14-6 5-15 5-10 0-16-6-5-6-5-16 0-7 3-13 3-6 8-10 6-5 10-9 2-1 4-3 1-1 3-2l14-5-32 0q-5 0-6 2-1 1-2 6-1 3-3 6-2 3-6 3-3 0-5-2-2-2-2-6l2-30q0-4 2-7 3-2 7-2l60 0q6 0 9 2 3 3 3 8 0 4-2 8-2 3-5 6l-6 2q-2 1-4 2-2 1-3 2-1 1-3 1-1 1-2 2-4 3-8 7-4 3-4 9 0 4 3 8 2 4 4 8 2 5 2 10Z',
  'M41 3q-6 0-12-1-6-1-10-4-5-2-8-7-3-5-3-12 0-5 2-9 3-3 7-5 5-2 10-3-6-2-10-5-4-3-6-8-3-5-3-12 0-8 4-14 3-6 9-10 6-4 13-6 7-1 15-1 8 0 15 2 8 3 13 9 5 5 5 14 0 9-5 14-5 5-12 7 5 2 9 5 4 2 6 7 2 4 2 10 0 8-3 14-4 5-10 9-7 3-14 4-7 2-14 2ZM39-74q0 7 3 11 3 4 8 7 1-3 1-7 0-4 0-8 0-2 0-5 0-3-2-5-1-2-4-2-4 0-5 3-1 3-1 6ZM39-22q0 2 0 5 0 3 2 6 1 3 4 3 2 0 3-2 1-1 1-3 1-3 1-4 0-7-3-10-3-4-8-6 0 3 0 5 0 3 0 6Z',
  'M38 3q-4 0-10-1-5-1-10-4-5-2-8-6-2-4-2-10 0-7 3-11 4-5 12-5 7 0 11 4 4 3 4 10l0 5q0 2 1 3 0 1 3 1 3 0 5-2 1-3 3-8 1-4 1-9 1-5 1-10-5 3-10 5-6 1-10 1-13 0-20-7-7-8-7-20 0-11 5-19 6-7 14-11 9-3 19-3 14 0 23 6 9 6 13 16 5 11 5 23 0 15-5 26-5 12-15 19-10 7-26 7ZM36-66q0 3 0 6 1 4 3 7 1 3 5 3 2 0 4-1 2-1 4-2 0-3 0-8-1-4-2-9 0-5-2-8-2-3-5-3-4 0-5 3-2 3-2 6 0 4 0 6Z',
];
const ANCHO = 44.4;

/** El cartón. Empieza arriba en el centro y le da la vuelta. */
const CONTORNO = 'M120 58H186A24 24 0 0 1 210 82V206A24 24 0 0 1 186 230H54A24 24 0 0 1 30 206V82A24 24 0 0 1 54 58H120';

export type Cara = 'bien' | 'feliz' | 'pesado';
const BOCAS: Record<Cara, string> = { bien: 'M-9 9C-5 16 5 16 9 9', feliz: 'M-11 7C-7 19 7 19 11 7', pesado: 'M-10 14C-6 8-2 8 1 12S8 16 11 11' };

export interface ControlAlmanaquito {
  /** Se mece de la puntilla, como cuando alguien lo toca al pasar */
  mecer: () => void;
}

interface Props {
  dia: number;
  /** Domingo o festivo */
  rojo?: boolean;
  cara?: Cara;
  /** Qué parte del contorno va pintada, de 0 a 1: lo que ya se tachó */
  parte?: number;
  /** Cuántas veces se ha pintado aquí mismo: cada una, se mece */
  veces?: number;
  control?: Ref<ControlAlmanaquito>;
}

/** El almanaque de pared de El almanaque, con el día de verdad. Si viene pesado, cuelga torcido y suda. */
export default function Almanaquito({ dia, rojo, cara = 'bien', parte = 1, veces = 0, control }: Props) {
  const cuelga = useRef<SVGGElement>(null);
  const mecer = () => {
    if (sinMovimiento()) return;
    cuelga.current?.animate([0, -9, 7, -5, 3, -1.5, 0].map((g) => ({ rotate: `${g}deg` })), { duration: 1700, easing: 'ease-in-out', composite: 'add' });
  };
  useImperativeHandle(control, () => ({ mecer }));
  useEffect(() => {
    if (veces) mecer();
  }, [veces]);

  const cifras = [...String(dia)].map(Number);
  const p = Math.min(1, parte) * 100;
  return (
    <div className="almanaquito" data-cara={cara} onClick={mecer}>
      <svg viewBox="0 0 240 246" aria-hidden="true" focusable="false">
        <g className="q-cuelga" ref={cuelga}>
          <path className="q-pita" d="M66 62L120 18L174 62" />
          <circle className="q-puntilla" cx="120" cy="17" r="8" />
          <path className="q-carton" d={`${CONTORNO}Z`} />
          <path className="q-canto" d="M56 204H188V210C188 214 185 217 181 217H63C59 217 56 214 56 210Z" />
          <path className="q-hoja" d="M52 90H188V178C176 178 162 190 160 208H60C55 208 52 205 52 200Z" />
          <path className="q-tira" d="M52 76C52 71 56 68 60 68H180C184 68 188 71 188 76V96H52Z" />
          <path className="q-grapa" d="M80 82H98M142 82H160" />
          <g className="q-numero" data-rojo={rojo || undefined}>
            {cifras.map((n, i) => (
              <path key={i} transform={`translate(${120 + (i - cifras.length / 2) * ANCHO} 163) scale(.5)`} d={NUMEROS[n]} />
            ))}
          </g>
          <g transform="translate(112 180)">
            {cara === 'feliz' ? (
              <path className="q-tinta" d="M-31 2C-28-6-20-6-17 2M17 2C20-6 28-6 31 2" />
            ) : (
              <>
                <circle className="q-ojo" cx="-24" cy="0" r="5" />
                <circle className="q-ojo" cx="24" cy="0" r="5" />
                <circle className="q-brillo" cx="-22.4" cy="-1.7" r="1.6" />
                <circle className="q-brillo" cx="25.6" cy="-1.7" r="1.6" />
              </>
            )}
            <circle className="q-mejilla" cx="-39" cy="10" r="6.5" />
            <circle className="q-mejilla" cx="39" cy="10" r="6.5" />
            <path className="q-tinta" d={BOCAS[cara]} />
          </g>
          <path className="q-esquina" d="M188 178C176 178 162 190 160 208C172 207 187 195 188 178Z" />
          <path className="q-pista" d={CONTORNO} />
          {p > 0 && <path className="q-avance" d={CONTORNO} pathLength="100" strokeDasharray={`${p} 100`} />}
          {cara === 'pesado' && <path className="q-sudor" d="M196 108C202 117 204 121 204 125a8 8 0 0 1-16 0C188 121 190 117 196 108Z" />}
        </g>
      </svg>
    </div>
  );
}
