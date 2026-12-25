/* El dibujo del mes, arriba, como en los almanaques que regala la tienda del barrio. Aquí van dos de los doce. */
import type { ReactNode } from 'react';

const Casa = ({ x, w, h, pared, zocalo, puerta, techo = '#8f3b4f', balcon }: { x: number; w: number; h: number; pared: string; zocalo: string; puerta: string; techo?: string; balcon?: boolean }) => (
  <g transform={`translate(${x} 152)`}>
    <path d={`M0 0V${-h}H${w}V0Z`} fill={pared} />
    <path d={`M0 0V-13H${w}V0Z`} fill={zocalo} />
    <path d={`M-5 ${-h + 2}L4 ${-h - 13}H${w - 4}L${w + 5} ${-h + 2}Z`} fill={techo} />
    <path d={`M-5 ${-h + 2}H${w + 5}`} stroke="#5e2140" strokeWidth="3" strokeLinecap="round" />
    <path d={`M${w * 0.14} 0V-29a7 7 0 0 1 14 0V0Z`} fill={puerta} />
    <g fill="#ffd98a">
      <rect x={w * 0.58} y="-34" width="13" height="16" rx="2" />
      {balcon && <path d={`M${w * 0.18} ${-h + 13}h13v18h-13zM${w * 0.58} ${-h + 13}h13v18h-13z`} />}
    </g>
    <path d={`M${w * 0.58 + 6.5}-34v16M${w * 0.58}-26h13`} stroke={puerta} strokeWidth="1.600" />
    {balcon && <path d={`M${w * 0.1} ${-h + 31}H${w * 0.9}M${w * 0.1} ${-h + 23}H${w * 0.9}M${w * 0.1} ${-h + 23}v8M${w * 0.5} ${-h + 23}v8M${w * 0.9} ${-h + 23}v8`} stroke={puerta} strokeWidth="2.200" strokeLinecap="round" fill="none" />}
  </g>
);

/** Una cuerda de bombillos entre dos puntos. */
const Bombillos = ({ de, a, cae, n }: { de: [number, number]; a: [number, number]; cae: number; n: number }) => {
  const en = (t: number) => [de[0] + (a[0] - de[0]) * t, de[1] + (a[1] - de[1]) * t + 4 * cae * t * (1 - t)];
  const mitad = [(de[0] + a[0]) / 2, (de[1] + a[1]) / 2 + cae * 2];
  return (
    <g>
      <path d={`M${de}Q${mitad} ${a}`} fill="none" stroke="#1e1440" strokeWidth="1.600" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = en((i + 0.7) / (n + 0.4));
        return <circle key={i} className="r-bombillo" cx={x} cy={y + 3.200} r="3.400" fill={['#ffd45c', '#ff7f9f', '#7fe3d0', '#ffa45c'][i % 4]} style={{ animationDelay: `${(i * 0.37) % 2}s` }} />;
      })}
    </g>
  );
};
const Farol = ({ x, color }: { x: number; color: string }) => (
  <g transform={`translate(${x} 165)`}>
    <circle r="15" cy="-6" fill={color} opacity="0.260" />
    <path d="M-6 0L-5-14H5L6 0Z" fill={color} />
    <path d="M-7 0H7M-5-14H5" stroke="#2a1c50" strokeWidth="2" strokeLinecap="round" />
    <path className="r-llama" d="M0-3C-3-6 0-8 0-11C2-8 3-6 0-3Z" fill="#fff6d5" />
  </g>
);
const Vela = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 170)`}>
    <circle r="8" cy="-10" fill="#ffd45c" opacity="0.300" />
    <rect x="-1.800" y="-7" width="3.600" height="8" rx="1" fill="#fff3dc" />
    <path className="r-llama" d="M0-7C-2.500-9.500 0-11.500 0-14C2-11.500 2.500-9.500 0-7Z" fill="#ffc94a" />
  </g>
);

const LUCES = [[18, 92], [31, 86], [44, 98], [60, 82], [72, 94], [92, 88], [105, 99], [128, 90], [143, 97], [158, 86], [176, 95], [196, 84], [212, 96], [229, 79], [246, 88], [262, 76], [279, 87], [297, 74], [312, 90], [329, 80], [345, 92], [238, 98], [305, 98], [270, 97]];
const Diciembre = () => (
  <>
    <defs>
      <linearGradient id="r-dic" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#21184d" />
        <stop offset="0.500" stopColor="#4c3489" />
        <stop offset="0.850" stopColor="#a35c9f" />
      </linearGradient>
    </defs>
    <rect y="-140" width="360" height="320" fill="url(#r-dic)" />
    <g fill="#fff" className="r-estrellas">
      {[[150, 18, 1.4], [188, 34, 1], [214, 12, 1.6], [252, 30, 1.2], [286, 14, 1], [332, 34, 1.5], [118, 40, 1], [22, 52, 1.2], [306, 46, 1]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <path d="M0 90C40 72 70 74 108 85C150 70 196 74 226 72C262 57 312 62 360 74V180H0Z" fill="#33225f" />
    <g fill="#ffd27a">
      {LUCES.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i % 3 ? 1.3 : 1.8} opacity={i % 2 ? 0.95 : 0.6} />
      ))}
    </g>
    <g transform="translate(0 57.6) scale(0.68)">
      <rect y="150" width="530" height="34" fill="#2a1c50" />
      <Casa x={-14} w={62} h={52} pared="#f1e3d6" zocalo="#3f8f8a" puerta="#2c6b67" />
      <Casa x={52} w={66} h={70} pared="#f6c65f" zocalo="#b5473f" puerta="#8e2f3b" balcon />
      <Casa x={123} w={56} h={50} pared="#e98aa5" zocalo="#7a3f8f" puerta="#5c2c73" />
      <Casa x={184} w={70} h={74} pared="#f4eadf" zocalo="#3d6fb5" puerta="#284f8c" balcon />
      <Casa x={259} w={56} h={52} pared="#7fc6b4" zocalo="#c4603c" puerta="#93401f" />
      <Casa x={320} w={64} h={66} pared="#f3b07a" zocalo="#5d4aa3" puerta="#432f86" balcon />
      <Casa x={389} w={56} h={50} pared="#f1e3d6" zocalo="#b5473f" puerta="#8e2f3b" />
      <Casa x={450} w={68} h={71} pared="#8fb7e8" zocalo="#3a4f9a" puerta="#2a3a78" balcon />
      <Casa x={523} w={50} h={52} pared="#f6c65f" zocalo="#3f8f8a" puerta="#2c6b67" />
      <Bombillos de={[-4, 82]} a={[85, 70]} cae={7} n={6} />
      <Bombillos de={[85, 70]} a={[219, 66]} cae={13} n={9} />
      <Bombillos de={[219, 66]} a={[352, 74]} cae={13} n={9} />
      <Bombillos de={[352, 74]} a={[484, 68]} cae={13} n={9} />
      <Bombillos de={[484, 68]} a={[540, 78]} cae={5} n={4} />
      <path d="M0 153H530" stroke="#4b3580" strokeWidth="5" />
      {[14, 40, 150, 178, 200, 262, 318, 346, 372, 426, 452, 512].map((x) => <Vela key={x} x={x} />)}
      <Farol x={72} color="#ff7f9f" />
      <Farol x={112} color="#ffd45c" />
      <Farol x={232} color="#7fe3d0" />
      <Farol x={290} color="#ffa45c" />
      <Farol x={400} color="#ff7f9f" />
      <Farol x={482} color="#7fe3d0" />
    </g>
  </>
);

const Enero = () => (
  <>
    <defs>
      <linearGradient id="r-ene" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#63b7e6" />
        <stop offset="0.700" stopColor="#c9ecf3" />
      </linearGradient>
    </defs>
    <rect y="-140" width="360" height="320" fill="url(#r-ene)" />
    <g transform="translate(0 46.8) scale(0.74)">
      <circle cx="430" cy="44" r="29" fill="#ffd45c" opacity="0.300" />
      <circle cx="430" cy="44" r="19" fill="#ffd45c" />
      <path d="M0 98L52 62L96 92L150 56L214 96L262 66L312 98L372 60L430 94L490 70V180H0Z" fill="#6aa66c" />
      <path d="M0 116C60 96 120 108 180 104S300 96 360 110S450 100 490 108V180H0Z" fill="#8cc067" />
      <path d="M210 112C250 122 180 134 236 146S360 160 420 180H130C170 166 100 150 156 138S190 118 210 112Z" fill="#4fa9cf" />
      <path d="M190 134C206 138 220 138 232 142M178 160C200 158 230 164 256 166M268 172H292" stroke="#d8f3fb" strokeWidth="2.600" strokeLinecap="round" fill="none" />
      <path d="M40 142C40 128 60 124 66 134C74 122 96 126 94 142Z" fill="#6aa66c" />
      <path d="M52 158a9 7 0 0 1 18 0zM84 168a11 8 0 0 1 22 0z" fill="#a9a6b8" />
      <g transform="translate(344 146)">
        <path d="M-20 9L-13 1M20 9L13 1M-6 10L6 2M6 10L-6 2" stroke="#7a4a28" strokeWidth="5" strokeLinecap="round" />
        <path className="r-llama" d="M-9 2C-13-6-4-8-3-15C4-9 9-7 7 2Z" fill="#ff9d3c" />
        <path d="M-23-26H23L19-5C18-1 15 1 11 1H-11C-15 1-18-1-19-5Z" fill="#6d6a80" stroke="#34304a" strokeWidth="3" strokeLinejoin="round" />
        <path d="M-26-26H26" stroke="#34304a" strokeWidth="5" strokeLinecap="round" />
        <path className="r-humo" d="M-8-34C-13-41-3-45-8-53M7-34C2-41 12-46 7-55" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.850" />
      </g>
      <g transform="translate(408 14)">
        <path d="M28 152C28 130 24 112 32 92" stroke="#7a5a33" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M32 94C14 82 2 88-6 98M32 94C22 76 8 70-4 74M32 94C36 74 50 68 62 74M32 94C48 84 62 90 68 102M32 94C32 80 36 66 46 58" stroke="#3f8a4d" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
    </g>
  </>
);

/** `mes` va de 1 a 12. En la app irían los doce. */
export default function Carton({ mes }: { mes: number }) {
  const dibujo: ReactNode = mes === 1 ? <Enero /> : <Diciembre />;
  return (
    <svg className="r-dibujo" viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {dibujo}
    </svg>
  );
}
