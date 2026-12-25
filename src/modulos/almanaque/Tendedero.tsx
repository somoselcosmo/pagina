import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { sinMovimiento } from '../../base/movimiento';
import { enRojo, nombreDe } from './calendario';
import { esPesado, sinTachar, type Dia } from './cuentas';
import { GARABATO } from './dibujos';
import { cosas as cuantasCosas } from './textos';

/*
 * La semana colgada en el patio. Cada hoja pesa lo que tiene por hacer: la cuerda baja donde el día viene cargado. El
 * día y la noche los pone estilos/semana.css.
 */

const [ANCHO, ALTO] = [360, 372];
/** Las cuerdas van un poco más allá de los lados. */
const [DESDE, HASTA] = [-8, 368];
/** La mitad del ancho de una hoja, y a qué distancia del centro van sus ganchos. */
const [MEDIA, GANCHO] = [35, 24];
/** Las dos cuerdas: dónde se amarran y en qué punto cuelga cada hoja. */
const CUERDAS = [
  { y: 78, xs: [48, 136, 224, 312] },
  { y: 208, xs: [50, 142, 234] },
];
/** Dónde va la media, al lado del domingo. */
const LA_MEDIA = 314;

const pesoDe = (d: Dia) => 1 + sinTachar(d.cosas).length * 1.15;
/** Los renglones que caben en una hoja chica. */
const CABEN = 6;
const altoDe = (n: number) => 62 + Math.min(CABEN, Math.max(1, n)) * 8;

/** Los pesos llegan rebotando, como cuando se cuelga algo de una cuerda. */
function useResorte(meta: readonly number[]): number[] {
  const [va, setVa] = useState(() => (sinMovimiento() ? [...meta] : meta.map(() => 0)));
  const fisica = useRef({ x: va, v: meta.map(() => 0) });
  const llave = meta.join();
  useEffect(() => {
    if (sinMovimiento()) return setVa(llave.split(',').map(Number));
    const metas = llave.split(',').map(Number);
    let antes = performance.now();
    let cuadro = requestAnimationFrame(function paso(ahora) {
      const dt = Math.min(0.032, (ahora - antes) / 1000);
      antes = ahora;
      const { x, v } = fisica.current;
      const nueva = v.map((vi, i) => vi + ((metas[i] - x[i]) * 190 - vi * 9) * dt);
      const lugar = x.map((xi, i) => xi + nueva[i] * dt);
      const mueve = metas.some((m, i) => Math.abs(m - lugar[i]) > 0.01 || Math.abs(nueva[i]) > 0.02);
      fisica.current = { x: mueve ? lugar : metas, v: nueva };
      setVa(fisica.current.x);
      if (mueve) cuadro = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(cuadro);
  }, [llave]);
  return va;
}

/** A qué altura va una cuerda en cada punto: baja un poco en la mitad, y más donde cuelga lo pesado. */
function cuerda(y0: number, cuelgan: readonly { x: number; peso: number }[]) {
  return (x: number) => {
    const t = (x - DESDE) / (HASTA - DESDE);
    return y0 + 30 * t * (1 - t) + cuelgan.reduce((s, c) => s + c.peso * 4.4 * Math.exp(-(((x - c.x) / 47) ** 2)), 0);
  };
}

const Gancho = ({ x, y }: { x: number; y: number }) => <path className="al-gancho" transform={`translate(${x} ${y.toFixed(1)})`} d="M-3-9H3L2.2 7H-2.2Z" />;
const Media = () => (
  <g className="al-media">
    <path d="M-9-4H9V30C9 36 14 38 20 40C28 43 27 54 18 54H2C-5 54-9 49-9 43Z" fill="#e5484f" />
    <path d="M-11-6H11V6H-11Z" fill="#fff4ea" />
    <path d="M-9 20H9M-9 28H9" stroke="#fff4ea" strokeWidth="3" />
  </g>
);

const ESTRELLAS = [[150, 24, 1.2], [196, 46, 1], [236, 20, 1.5], [272, 52, 1.1], [336, 30, 1.3], [118, 58, 1], [30, 72, 1.1], [300, 78, 1], [88, 128, 1], [262, 120, 1.2]];
const CASAS = [[22, 186], [48, 172], [70, 190], [96, 176], [122, 192], [150, 180], [184, 170], [206, 188], [236, 172], [262, 186], [288, 166], [318, 182], [342, 170], [38, 204], [110, 208], [196, 204], [276, 202]];
const VERANERA = [[352, 236, 15], [334, 250, 13], [350, 262, 17], [316, 262, 11], [330, 274, 14], [352, 286, 15], [306, 276, 9], [338, 296, 12], [318, 290, 10], [356, 214, 12], [340, 226, 10]];
const TEJAS = `M-4 262${'a9 8 0 0 1 18 0'.repeat(21)}V252H-4Z`;

const Patio = () => (
  <g>
    <defs>
      <linearGradient id="al-cielo-patio" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="30" y2="248">
        <stop offset="0" stopColor="var(--cielo-1)" />
        <stop offset="0.6" stopColor="var(--cielo-2)" />
        <stop offset="1" stopColor="var(--cielo-3)" />
      </linearGradient>
    </defs>
    <rect y="-200" width={ANCHO} height="560" fill="url(#al-cielo-patio)" />
    <g className="al-de-noche" fill="#fff">
      {ESTRELLAS.map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <path className="al-de-dia" fill="#fff" opacity="0.9" d="M196 40c3-13 23-14 27-2 12-5 21 11 9 16H192c-13-1-9-15 4-14zM40 62c2-9 16-10 19-1 9-3 14 8 6 11H38c-9-1-6-11 2-10z" />
    <path className="al-monte" d="M0 176C46 140 84 150 124 164C170 132 214 140 250 146C292 122 330 132 360 146V360H0Z" />
    <path className="al-monte-2" d="M0 216C60 188 110 200 170 208S290 184 360 202V360H0Z" />
    <g className="al-de-noche" fill="#ffd27a">
      {CASAS.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 3 ? 1.2 : 1.7} opacity={i % 2 ? 0.95 : 0.55} />
      ))}
    </g>
    <path className="al-muro" d="M0 262H360V400H0Z" />
    <path className="al-teja" d={TEJAS} />
    <path className="al-ladrillo" d="M20 296H56M84 318H118M24 340H52M146 296H176M196 330H232M250 304H278M118 350H150M40 366H72M210 360H246" />
    <g className="al-veranera">
      {VERANERA.map(([x, y, r], i) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} data-tono={i % 3} />
      ))}
      {VERANERA.map(([x, y]) => (
        <circle key={`f${x} ${y}`} cx={x - 3} cy={y - 2} r="2" fill="#fff3c9" />
      ))}
    </g>
  </g>
);

function HojaColgada({ dia: { fecha, cosas }, hoy, orden, alTocar }: { dia: Dia; hoy: string; orden: number; alTocar: (fecha: string) => void }) {
  const alto = altoDe(cosas.length);
  const [nombre, numero, faltan] = [nombreDe(fecha), Number(fecha.slice(8)), sinTachar(cosas).length];
  const alTeclear = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    alTocar(fecha);
  };
  return (
    <g
      className="al-colgada"
      role="button"
      tabIndex={0}
      aria-label={`${nombre} ${numero}: ${faltan ? cuantasCosas(faltan) : cosas.length ? 'ya está todo' : 'libre'}`}
      data-hoy={fecha === hoy || undefined}
      data-pesada={esPesado(cosas) || undefined}
      style={{ '--n': orden } as CSSProperties}
      onClick={() => alTocar(fecha)}
      onKeyDown={alTeclear}
    >
      <path className="al-sombra" d={`M${3 - MEDIA}-1H${MEDIA + 3}V${alto + 3}H${3 - MEDIA}Z`} />
      <path className="al-papelito" d={`M${-MEDIA}-5H${MEDIA}V${alto - 12}L${MEDIA - 12} ${alto}H${-MEDIA}Z`} />
      <path className="al-doblez" d={`M${MEDIA} ${alto - 12}H${MEDIA - 12}V${alto}Z`} />
      <text className="al-nombre-dia" y="17">
        {fecha === hoy ? 'hoy' : nombre}
      </text>
      <text className="al-numerito" y="49" data-rojo={enRojo(fecha) || undefined}>
        {numero}
      </text>
      {cosas.slice(0, CABEN).map((c, i) => (
        <g key={c.id} className="al-garabato" data-de={c.de} data-hecha={c.hecha || undefined} transform={`translate(-22 ${60 + i * 8})`}>
          <circle r="2.3" cx="-2" />
          <path d={GARABATO} transform={`translate(5 0) scale(${(0.95 + ((c.que.length * 7) % 9) / 14).toFixed(2)} 0.42)`} />
        </g>
      ))}
      {!cosas.length && (
        <text className="al-libre" y="65">
          libre
        </text>
      )}
    </g>
  );
}

interface Props {
  dias: readonly Dia[];
  hoy: string;
  /** Se está pasando algo a otro día: las hojas esperan */
  esperan: boolean;
  alTocar: (fecha: string) => void;
}
export default function Tendedero({ dias, hoy, esperan, alTocar }: Props) {
  const pesos = useResorte(dias.map(pesoDe));
  let van = 0;
  return (
    <svg className="al-tendedero" viewBox={`0 0 ${ANCHO} ${ALTO}`} data-esperan={esperan || undefined}>
      <Patio />
      {CUERDAS.map(({ y: y0, xs }, fila) => {
        const primera = van;
        van += xs.length;
        const cuelgan = xs.map((x, i) => ({ x, peso: pesos[primera + i] }));
        const y = cuerda(y0, fila ? [...cuelgan, { x: LA_MEDIA, peso: 0.9 }] : cuelgan);
        const puntos = Array.from({ length: 48 }, (_, i) => DESDE + (i * (HASTA - DESDE)) / 47);
        const luces = Array.from({ length: 13 }, (_, i) => 6 + i * 29).filter((x) => xs.every((a) => Math.abs(a - x) > GANCHO + 6) && Math.abs(x - LA_MEDIA) > 12);
        return (
          <g key={fila}>
            <path className="al-cuerda" d={`M${puntos.map((x) => `${x.toFixed(1)} ${y(x).toFixed(1)}`).join('L')}`} />
            {luces.map((x, i) => (
              <circle key={x} className="al-bombillo" cx={x} cy={y(x) + 5} r="4" fill={['#ffd45c', '#ff7f9f', '#7fe3d0'][(i + fila) % 3]} style={{ animationDelay: `${((i * 0.43) % 2).toFixed(2)}s` }} />
            ))}
            {xs.map((x, i) => {
              const [a, b] = [y(x - GANCHO), y(x + GANCHO)];
              const giro = (Math.atan2(b - a, GANCHO * 2) * 180) / Math.PI;
              return (
                <g key={x} transform={`translate(${x} ${((a + b) / 2).toFixed(1)}) rotate(${giro.toFixed(2)})`}>
                  <HojaColgada dia={dias[primera + i]} hoy={hoy} orden={i + fila * 4} alTocar={alTocar} />
                </g>
              );
            })}
            {xs.flatMap((x) => [x - GANCHO, x + GANCHO]).map((x) => (
              <Gancho key={x} x={x} y={y(x)} />
            ))}
            {fila > 0 && (
              <g transform={`translate(${LA_MEDIA} ${y(LA_MEDIA).toFixed(1)})`}>
                <Media />
                <Gancho x={0} y={0} />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
