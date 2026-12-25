/* La casa por dentro, como una casa de muñecas: cada cosa en su cuarto. */
import type { CSSProperties, ReactNode } from 'react';
import DibujoCosa, { cosa, TELARANA, tinte, type IdCosa } from './cosas';

/** Dónde va cada cosa: en la mitad de su base, y a qué tamaño. */
const SITIOS: Record<IdCosa, readonly [x: number, y: number, tamano: number]> = {
  tanque: [273, 66, 0.5],
  canales: [40, 117, 0.36],
  otros: [180, 111, 0.52],
  colchon: [74, 192, 0.56],
  ventilador: [151, 192, 0.56],
  calentador: [312, 176, 0.52],
  sofa: [71, 276, 0.56],
  gato: [147, 277, 0.52],
  nevera: [210, 276, 0.56],
  estufa: [264, 276, 0.54],
  filtro: [316, 239, 0.46],
  lavadora: [51, 360, 0.56],
  gas: [214, 340, 0.52],
  extintor: [255, 345, 0.54],
};
/** De atrás hacia adelante. */
const TODAS = Object.keys(SITIOS) as IdCosa[];

export interface EnCasa {
  id: IdCosa;
  /** Cuánto polvo tiene, de 0 a 1 */
  polvo: number;
  /** Ya tocaba */
  tarde?: boolean;
}

const [ANCHO, ALTO] = [360, 392];
const [X, Y] = [[18, 180, 342], [112, 196, 280, 364]];
const cuarto = (c: number, f: number) => ({ x: X[c] + 3, y: Y[f] + 3, w: X[c + 1] - X[c] - 6, h: 78 });

function Cuarto({ c, f, clase, children, luz }: { c: number; f: number; clase: string; children?: ReactNode; luz?: readonly [number, number] }) {
  const { x, y, w, h } = cuarto(c, f);
  return (
    <g className={`o-cuarto ${clase}`} style={{ '--cuarto': `var(--${clase})`, '--piso': `var(--${clase}-piso)` } as CSSProperties}>
      <rect x={x} y={y} width={w} height={h} rx="4" fill="var(--cuarto)" />
      {children}
      <path d={`M${x} ${y + h - 7}h${w}v3a4 4 0 0 1-4 4h${8 - w}a4 4 0 0 1-4-4z`} fill="var(--piso)" />
      {luz && <circle className="o-luz" cx={luz[0]} cy={luz[1]} r="62" fill="url(#o-luz)" />}
    </g>
  );
}

const linea = (d: string, clase = 'deco') => <path className={clase} d={d} />;

function Ventana({ x, y, w = 38, h = 32 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="o-vidrio" width={w} height={h} rx="4" />
      <path className="deco" d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} strokeWidth="1.8" />
      <rect className="deco" width={w} height={h} rx="4" />
    </g>
  );
}

/** Un bombillo que cuelga del techo. */
const Lampara = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path className="deco" d="M0 0V9" />
    <path className="deco o-pantalla" d="M-9 17C-8 11-4 9 0 9S8 11 9 17Z" />
    <path className="o-bombillo" d="M-4 18a4 4 0 0 0 8 0z" />
  </g>
);

const ROPA = [
  ['M-8 0L-13 5L-9 10L-7 8V20H7V8L9 10L13 5L8 0C5 3-5 3-8 0Z', '#ea6f50'],
  ['M-5 0H5V13C5 16 9 16 9 20C9 23 4 24 0 21C-4 19-5 17-5 13Z', '#ffc53d'],
  ['M-9 0H9V18H-9Z', '#7fb7e6'],
] as const;

/** Las casas del barrio, en la loma de atrás. */
const LOMA = [[-2, 92, 17, 15], [14, 84, 15, 18], [30, 90, 14, 14], [44, 80, 13, 14], [304, 84, 14, 14], [318, 92, 15, 14], [333, 82, 14, 18], [346, 90, 16, 16]] as const;

const TEJAS = Array.from({ length: 13 }, (_, i) => i);

export default function PorDentro({ cosas, noche, alTocar, sinTocar, children }: { cosas: readonly EnCasa[]; noche: boolean; alTocar: (id: IdCosa) => void; sinTocar?: boolean; children?: ReactNode }) {
  const con = new Map(cosas.map((c) => [c.id, c]));
  return (
    <div className="o-casa" data-noche={noche || undefined}>
      <svg className="o-plano" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="o-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--cielo-1)" />
            <stop offset=".34" stopColor="var(--cielo-2)" />
          </linearGradient>
          <radialGradient id="o-luz">
            <stop offset="0" stopColor="#ffe08a" stopOpacity=".75" />
            <stop offset=".45" stopColor="#ffd06a" stopOpacity=".26" />
            <stop offset="1" stopColor="#ffd06a" stopOpacity="0" />
          </radialGradient>
          <pattern id="o-baldosin" width="12" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 0H12V12" fill="none" stroke="var(--raya)" strokeWidth="1.3" />
          </pattern>
          <pattern id="o-ladrillo" width="20" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 .7H20M0 7.700H20M5 0V7M15 7V14" fill="none" stroke="var(--raya)" strokeWidth="1.4" />
          </pattern>
          <pattern id="o-rayas" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M5 0V10" fill="none" stroke="var(--raya)" strokeWidth="3.500" />
          </pattern>
        </defs>

        {/* Afuera */}
        <rect width={ANCHO} height={ALTO} fill="url(#o-cielo)" />
        {noche ? (
          <g className="o-estrellas">
            {[[24, 66], [118, 30], [150, 12], [214, 14], [236, 34], [330, 62], [92, 12], [300, 26], [60, 58]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} />)}
          </g>
        ) : (
          <path d="M82 58c0-6 6-10 12-8 4-9 17-9 20 0 7-1 11 3 11 8zM226 30c0-5 5-8 9-6 3-7 13-7 15 0 5-1 8 2 8 6z" fill="#fff" opacity=".9" />
        )}
        <path d="M0 98C30 78 60 74 110 92H250C300 74 330 80 360 92V380H0Z" fill="var(--loma)" />
        {LOMA.map(([x, y, w, h], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={h + 20} fill={`var(--barrio-${(i % 3) + 1})`} />
            <path d={`M${x + w * 0.3} ${y + 5}h4v4h-4z`} fill="var(--ventanita)" />
          </g>
        ))}
        <path d="M0 366H360V392H0Z" fill="var(--anden)" />
        <path d="M0 382H360M48 368V382M132 368V382M228 368V382M312 368V382" stroke="var(--anden-raya)" strokeWidth="2" />

        {/* El tanque va detrás del techo */}
        <path className="deco" d="M250 74V62M296 88V62M246 66H300" strokeWidth="5" />
        <Puesta id="tanque" con={con} />

        {/* La casa */}
        <path className="o-muro" d="M180 34L326 106H342V358C342 362 340 364 336 364H24C20 364 18 362 18 358V106H34Z" />
        <path d="M180 46L312 111H48Z" fill="var(--zarzo)" />
        <path d="M180 46V70M96 88L112 111M264 88L248 111M136 68L158 111M224 68L202 111" stroke="var(--zarzo-viga)" strokeWidth="4" strokeLinecap="round" />
        <circle className="o-vidrio" cx="180" cy="63" r="8" />
        <circle className="deco" cx="180" cy="63" r="8" />
        {/* Las cajas del zarzo */}
        <path className="deco o-carton" d="M112 111V94H138V111ZM112 100H138M125 94V100" />
        <path className="deco o-carton" d="M222 111V91H250V111ZM222 97H250" />
        <path d="M236 100l1.500 3.300 3.500.4-2.600 2.300.7 3.500-3.100-1.800-3.100 1.800.7-3.500-2.600-2.300 3.500-.4z" fill="#ea6f50" />

        <Cuarto c={0} f={0} clase="alcoba" luz={[108, 132]}>
          <Ventana x={52} y={124} />
          <path className="deco o-tela" d="M46 121H64C62 134 57 146 48 152ZM96 121H78C80 134 85 146 94 152Z" />
          {linea('M43 121H99', 'deco')}
          <Lampara x={118} y={115} />
        </Cuarto>
        <Cuarto c={1} f={0} clase="bano" luz={[252, 132]}>
          <rect x="183" y="115" width="156" height="78" rx="4" fill="url(#o-baldosin)" />
          {linea('M194 192V126H216V132', 'deco')}
          <path className="deco o-loza" d="M209 132H223L225 137H207Z" />
          <path className="o-agua" d="M211 142V150M216 146V156M221 141V149" />
          <path className="deco o-loza" d="M244 158H256V172H244ZM240 172H266C267 180 262 183 258 184V192H246V184C242 182 240 178 240 172Z" />
          {linea('M184 126H238', 'deco')}
          <path className="deco o-cortina" d="M222 126H238V188C235 191 232 185 229.500 188S224 191 222 188ZM227.500 128V186M233 128V186" />
          <Lampara x={268} y={115} />
        </Cuarto>
        <Cuarto c={0} f={1} clase="sala" luz={[108, 216]}>
          <rect x="21" y="199" width="156" height="78" rx="4" fill="url(#o-rayas)" opacity=".5" />
          <rect className="deco o-cuadro" x="42" y="207" width="24" height="18" rx="2" />
          <path d="M44 223l7-9 5 6 3-4 5 7z" fill="#6fb39b" />
          <rect className="deco o-cuadro" x="73" y="210" width="14" height="15" rx="2" />
          <circle cx="80" cy="217" r="3.500" fill="#ea6f50" />
          {linea('M133 274V224M125 274H141', 'deco')}
          <path className="deco o-pantalla" d="M124 226L128 211H138L142 226Z" />
          <path d="M112 273H172" stroke="#d9634a" strokeWidth="6" strokeLinecap="round" />
        </Cuarto>
        <Cuarto c={1} f={1} clase="cocina" luz={[262, 216]}>
          <rect x="183" y="222" width="156" height="30" fill="url(#o-baldosin)" />
          <path className="deco o-loza" d="M250 199V206L242 214H286L278 206V199" />
          <path className="deco o-madera" d="M294 276V240H338V276ZM316 243V273M311 256V262M321 256V262" />
          {linea('M291 239H339', 'deco gorda')}
          <path className="deco o-madera" d="M298 199H339V213H298ZM318 199V213" />
        </Cuarto>
        <Cuarto c={0} f={2} clase="patio">
          <rect x="21" y="283" width="156" height="71" fill="url(#o-ladrillo)" />
          {linea('M80 293C106 302 146 302 177 291', 'deco')}
          {ROPA.map(([d, color], i) => (
            <g key={i} transform={`translate(${98 + i * 29} ${298.5 - (i === 2 ? 2 : 0)})`}>
              <path className="deco o-ropa" d={d} style={{ fill: color, '--n': i } as CSSProperties} />
            </g>
          ))}
          <path className="deco o-cemento" d="M92 338H138L134 360H96ZM88 332H142V339H88Z" />
          {linea('M100 344H130M102 350H128', 'deco')}
          <path className="deco o-barro" d="M153 344H173L170 360H156Z" />
          <path className="deco o-mata" d="M163 344C154 340 150 332 151 325C158 327 162 334 163 344C163 332 168 326 175 323C177 332 172 340 163 344Z" />
        </Cuarto>
        <Cuarto c={1} f={2} clase="entrada" luz={[284, 304]}>
          <path className="deco o-puerta" d="M282 360V304C282 292 322 292 322 304V360Z" />
          <path className="deco" d="M302 296V360M290 312H295M309 312H314" />
          <path className="deco" d="M297 332V338M307 332V338" strokeWidth="3.500" />
          <path d="M280 359H324" stroke="#6fb39b" strokeWidth="5" strokeLinecap="round" />
          <Lampara x={262} y={283} />
        </Cuarto>

        {/* Las paredes que se ven cortadas */}
        <path className="o-corte" d="M20 196H340M20 280H340M180 114V362M20 112H340" />
        {/* El techo */}
        <path className="o-techo" d="M180 28L352 112" />
        <path className="o-techo" d="M180 28L8 112" />
        {TEJAS.map((i) => (
          <g key={i}>
            <circle className="o-teja" cx={173 - i * 13.1} cy={27.500 + i * 6.400} r="6.500" />
            <circle className="o-teja" cx={187 + i * 13.1} cy={27.500 + i * 6.400} r="6.500" />
          </g>
        ))}
        <circle className="o-teja" cx="180" cy="24" r="7" />

        {TODAS.filter((id) => id !== 'tanque').map((id) => (
          <Puesta key={id} id={id} con={con} />
        ))}
      </svg>
      {!sinTocar && TODAS.map((id) => {
        const [x, y, t] = SITIOS[id];
        const [w, h] = cosa(id).mide;
        const [an, al] = [Math.max(46, w * t), Math.max(46, h * t)];
        const pc = (n: number, de: number) => `${(n / de) * 100}%`;
        return (
          <button type="button" key={id} className="o-toque" onClick={() => alTocar(id)} aria-label={cosa(id).nombre} style={{ left: pc(x - an / 2, ANCHO), top: pc(y - (h * t) / 2 - al / 2, ALTO), width: pc(an, ANCHO), height: pc(al, ALTO) }} />
        );
      })}
      {children}
    </div>
  );
}

function Puesta({ id, con }: { id: IdCosa; con: Map<IdCosa, EnCasa> }) {
  const [x, y, t] = SITIOS[id];
  const mia = con.get(id);
  const [w, h] = cosa(id).mide;
  return (
    <g transform={`translate(${x} ${y}) scale(${t})`} data-id={id}>
      <DibujoCosa id={id} polvo={mia?.polvo} aLapiz={!mia} />
      {mia?.tarde && <Suciedad w={w} h={h} />}
    </g>
  );
}

/** Lo que le sale a lo que ya tocaba: telaraña y motas. */
export function Suciedad({ w, h }: { w: number; h: number }) {
  return (
    <g className="o-suciedad" style={tinte(['', '', '', ''])}>
      <path className="o-telarana" d={TELARANA} transform={`translate(${-w / 2} ${-h + 4}) scale(1.05)`} />
      {[[-0.1, 1.12], [0.34, 1.02], [0.56, 0.74], [-0.58, 0.5]].map(([a, b], i) => (
        <circle key={i} className="o-mota" cx={a * w} cy={-b * h} r={i % 2 ? 4 : 5.500} style={{ '--n': i } as CSSProperties} />
      ))}
    </g>
  );
}
