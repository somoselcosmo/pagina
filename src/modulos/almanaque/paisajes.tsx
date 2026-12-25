import type { ComponentType, ReactNode } from 'react';

/*
 * Los doce dibujos del año. Cada uno va sobre un cuadro de 360 × 180 pegado al suelo: en un celular bajito solo se
 * alcanza a ver lo de abajo, y arriba, hasta los 86, va el título.
 */

interface Cielo {
  /** También es el color de la barra del celular */
  arriba: string;
  medio?: string;
  abajo: string;
  /** La tinta del título. Si falta, blanca: es de noche */
  tinta?: string;
}
export const CIELOS: Record<number, Cielo> = {
  1: { arriba: '#6fbfe9', abajo: '#cdeef4', tinta: '#12304a' },
  2: { arriba: '#ffb52e', medio: '#ffcb5c', abajo: '#ffe9ad', tinta: '#4d1636' },
  3: { arriba: '#8accf0', abajo: '#e9f6ee', tinta: '#12304a' },
  4: { arriba: '#3f566f', medio: '#59738a', abajo: '#8ba4b4' },
  5: { arriba: '#9fdcc6', abajo: '#eff8e2', tinta: '#123c35' },
  6: { arriba: '#1b1848', medio: '#3b2463', abajo: '#8a3f6d' },
  7: { arriba: '#62c8ea', abajo: '#dcf6f3', tinta: '#0f344a' },
  8: { arriba: '#5fb2ec', abajo: '#cdebf8', tinta: '#0f2f4e' },
  9: { arriba: '#f7a9b8', medio: '#fbc3bb', abajo: '#ffe8d2', tinta: '#561a38' },
  10: { arriba: '#241248', medio: '#5b2a68', abajo: '#df7440' },
  11: { arriba: '#ff9d68', medio: '#ffb87c', abajo: '#ffe3ae', tinta: '#4a1a2c' },
  12: { arriba: '#21184d', medio: '#4c3489', abajo: '#a35c9f' },
};

// ---------- Lo que sale en varios ----------

type Punto = [number, number];

const Llama = ({ d, fill }: { d: string; fill: string }) => <path className="al-llama" d={d} fill={fill} />;

/** Una cuerda que cuelga entre dos puntos, con algo cada tanto. */
function Colgando({ de, a, cae, n, cuerda, cosa }: { de: Punto; a: Punto; cae: number; n: number; cuerda: string; cosa: (x: number, y: number, i: number) => ReactNode }) {
  const en = (t: number): Punto => [de[0] + (a[0] - de[0]) * t, de[1] + (a[1] - de[1]) * t + 4 * cae * t * (1 - t)];
  return (
    <g>
      <path d={`M${de}Q${(de[0] + a[0]) / 2} ${(de[1] + a[1]) / 2 + cae * 2} ${a}`} fill="none" stroke={cuerda} strokeWidth="1.6" />
      {Array.from({ length: n }, (_, i) => cosa(...en((i + 0.7) / (n + 0.4)), i))}
    </g>
  );
}
const LUZ = ['#ffd45c', '#ff7f9f', '#7fe3d0', '#ffa45c'];
const Bombillos = (p: { de: Punto; a: Punto; cae: number; n: number }) => (
  <Colgando {...p} cuerda="#1e1440" cosa={(x, y, i) => <circle key={i} className="al-bombillo" cx={x.toFixed(1)} cy={(y + 3.2).toFixed(1)} r="3.4" fill={LUZ[i % 4]} style={{ animationDelay: `${((i * 0.37) % 2).toFixed(2)}s` }} />} />
);
const Banderines = ({ colores, ...p }: { de: Punto; a: Punto; cae: number; n: number; colores: readonly string[] }) => (
  <Colgando {...p} cuerda="#5e2140" cosa={(x, y, i) => <path key={i} d={`M${(x - 7).toFixed(1)} ${(y - 0.5).toFixed(1)}h14l-7 13z`} fill={colores[i % colores.length]} />} />
);
const Nube = ({ x, y, k = 1, color = '#fff' }: { x: number; y: number; k?: number; color?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M-28 10C-38 8-36-6-24-5C-22-17-4-18 0-8C8-15 22-9 20 0C32-1 32 10 24 10Z" fill={color} />
);
/** Una palma. Se mece un poquito. */
const Palma = ({ x, y, alto, lado = 1, k = 1 }: { x: number; y: number; alto: number; lado?: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${lado * k} ${k})`} fill="none" strokeLinecap="round">
    <path d={`M0 0C-2 ${-alto * 0.4} -1 ${-alto * 0.7} 8 ${-alto}`} stroke="#8a6238" strokeWidth="7" />
    <g className="al-mece" transform={`translate(8 ${-alto})`} stroke="#2f8a55" strokeWidth="7">
      <path d="M0 0C-18-12-32-6-38 6M0 0C-10-18-26-24-36-20M0 0C2-20 16-28 28-24M0 0C16-10 32-4 38 8M0 0C-6-4-16 6-18 16M0 0C8-2 18 8 18 18" />
    </g>
  </g>
);

const Casa = ({ x, w, h, pared, zocalo, puerta, balcon }: { x: number; w: number; h: number; pared: string; zocalo: string; puerta: string; balcon?: boolean }) => (
  <g transform={`translate(${x} 152)`}>
    <path d={`M0 0V${-h}H${w}V0Z`} fill={pared} />
    <path d={`M0 0V-13H${w}V0Z`} fill={zocalo} />
    <path d={`M-5 ${-h + 2}L4 ${-h - 13}H${w - 4}L${w + 5} ${-h + 2}Z`} fill="#8f3b4f" />
    <path d={`M-5 ${-h + 2}H${w + 5}`} stroke="#5e2140" strokeWidth="3" strokeLinecap="round" />
    <path d={`M${w * 0.14} 0V-29a7 7 0 0 1 14 0V0Z`} fill={puerta} />
    <g fill="#ffd98a">
      <rect x={w * 0.58} y="-34" width="13" height="16" rx="2" />
      {balcon && <path d={`M${w * 0.18} ${-h + 13}h13v18h-13zM${w * 0.58} ${-h + 13}h13v18h-13z`} />}
    </g>
    <path d={`M${w * 0.58 + 6.5}-34v16M${w * 0.58}-26h13`} stroke={puerta} strokeWidth="1.6" />
    {balcon && <path d={`M${w * 0.1} ${-h + 31}H${w * 0.9}M${w * 0.1} ${-h + 23}H${w * 0.9}M${w * 0.1} ${-h + 23}v8M${w * 0.5} ${-h + 23}v8M${w * 0.9} ${-h + 23}v8`} stroke={puerta} strokeWidth="2.2" strokeLinecap="round" fill="none" />}
  </g>
);

// ---------- Los meses ----------

/** Paseo de olla: el sancocho a la orilla del río. */
const Enero = () => (
  <g transform="translate(0 46.8) scale(0.74)">
    <circle cx="430" cy="44" r="29" fill="#ffd45c" opacity="0.3" />
    <circle cx="430" cy="44" r="19" fill="#ffd45c" />
    <path d="M0 98L52 62L96 92L150 56L214 96L262 66L312 98L372 60L430 94L490 70V180H0Z" fill="#6aa66c" />
    <path d="M0 116C60 96 120 108 180 104S300 96 360 110S450 100 490 108V180H0Z" fill="#8cc067" />
    <path d="M210 112C250 122 180 134 236 146S360 160 420 180H130C170 166 100 150 156 138S190 118 210 112Z" fill="#4fa9cf" />
    <path d="M190 134C206 138 220 138 232 142M178 160C200 158 230 164 256 166M268 172H292" stroke="#d8f3fb" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    <path d="M40 142C40 128 60 124 66 134C74 122 96 126 94 142Z" fill="#6aa66c" />
    <path d="M52 158a9 7 0 0 1 18 0zM84 168a11 8 0 0 1 22 0z" fill="#a9a6b8" />
    <g transform="translate(344 146)">
      <path d="M-20 9L-13 1M20 9L13 1M-6 10L6 2M6 10L-6 2" stroke="#7a4a28" strokeWidth="5" strokeLinecap="round" />
      <Llama d="M-9 2C-13-6-4-8-3-15C4-9 9-7 7 2Z" fill="#ff9d3c" />
      <path d="M-23-26H23L19-5C18-1 15 1 11 1H-11C-15 1-18-1-19-5Z" fill="#6d6a80" stroke="#34304a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M-26-26H26" stroke="#34304a" strokeWidth="5" strokeLinecap="round" />
      <path className="al-humo" d="M-8-34C-13-41-3-45-8-53M7-34C2-41 12-46 7-55" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </g>
    <Palma x={428} y={166} alto={72} k={1.05} lado={-1} />
  </g>
);

const FIESTA = ['#e5484f', '#2f9e8f', '#7a4fc0', '#f26a8d', '#2f7fd0'];
/** Carnaval: la tambora, la marimonda y el torito. */
const Febrero = () => (
  <>
    <Banderines de={[-6, 92]} a={[366, 90]} cae={7} n={19} colores={FIESTA} />
    <path d="M0 156Q90 146 180 153T360 151V180H0Z" fill="#d2437f" />
    <path d="M0 168Q100 160 200 167T360 164V180H0Z" fill="#a92f6f" />
    <g transform="translate(66 142)">
      <path d="M-28-18V13A28 9 0 0 0 28 13V-18Z" fill="#e5484f" />
      <path d="M-28-10L-14 19L0-6L14 19L28-10" stroke="#ffe7b0" strokeWidth="2.6" fill="none" strokeLinejoin="round" />
      <ellipse cy="-18" rx="28" ry="9" fill="#fff4dd" stroke="#8e2f3b" strokeWidth="3" />
      <g className="al-toca" stroke="#7a4a28" strokeWidth="4" strokeLinecap="round">
        <path d="M-6-22L-26-42M8-21L30-40" />
      </g>
    </g>
    <g transform="translate(180 138)">
      <circle cx="-31" cy="-6" r="17" fill="#2f7fd0" />
      <circle cx="31" cy="-6" r="17" fill="#2f7fd0" />
      <circle cx="-31" cy="-6" r="9" fill="#9fd0f5" />
      <circle cx="31" cy="-6" r="9" fill="#9fd0f5" />
      <path d="M-26-6C-26-38 26-38 26-6V10C26 34-26 34-26 10Z" fill="#ffd23f" />
      <path d="M-14-27C-10-40-2-32 0-38C2-32 10-40 14-27" fill="#e5484f" />
      <circle cx="-11" cy="-10" r="9" fill="#fff" stroke="#e5484f" strokeWidth="4" />
      <circle cx="11" cy="-10" r="9" fill="#fff" stroke="#e5484f" strokeWidth="4" />
      <circle cx="-9" cy="-9" r="3.4" fill="#2b2140" />
      <circle cx="13" cy="-9" r="3.4" fill="#2b2140" />
      <path d="M-13 19C-6 25 6 25 13 19" stroke="#2f9e8f" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path className="al-mece" d="M0-3C-3 8-5 22 3 30C9 35 16 30 13 24" stroke="#2f9e8f" strokeWidth="9" fill="none" strokeLinecap="round" />
    </g>
    <g transform="translate(294 142)">
      <path d="M-22-18C-42-20-46-38-36-46C-34-34-26-32-14-30ZM22-18C42-20 46-38 36-46C34-34 26-32 14-30Z" fill="#fff4dd" stroke="#5e2140" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-26-26C-20-34 20-34 26-26L18 16C15 28-15 28-18 16Z" fill="#3b2f63" />
      <path d="M-8-31H8L6 6H-6Z" fill="#ffd23f" />
      <circle cx="-13" cy="-10" r="5.4" fill="#fff" />
      <circle cx="13" cy="-10" r="5.4" fill="#fff" />
      <circle cx="-12" cy="-9" r="2.6" fill="#2b2140" />
      <circle cx="14" cy="-9" r="2.6" fill="#2b2140" />
      <ellipse cy="14" rx="15" ry="9" fill="#f58aa8" />
      <path d="M-6 13v2M6 13v2" stroke="#5e2140" strokeWidth="4" strokeLinecap="round" />
      <g fill="#e5484f">
        <circle cx="-9" cy="-33" r="5" />
        <circle cy="-36" r="6" />
        <circle cx="9" cy="-33" r="5" />
      </g>
    </g>
    <g>
      {[[22, 118], [112, 116], [126, 146], [106, 158], [140, 122], [232, 118], [244, 146], [222, 162], [340, 112], [346, 146], [18, 158], [256, 108], [152, 168], [330, 168], [36, 104]].map(([x, y], i) => (
        <rect key={x} x={x} y={y} width="6" height="4" rx="1" transform={`rotate(${i * 47} ${x} ${y})`} fill={['#fff4dd', ...FIESTA][i % 6]} />
      ))}
    </g>
  </>
);

const Guayacan = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-3 2C-1-14-2-24-14-36M-2-14C2-26 8-32 16-38M0 2V-26" stroke="#6b4a35" strokeWidth="6" fill="none" strokeLinecap="round" />
    <path d="M-34-36C-44-50-28-62-20-58C-18-74 8-78 14-64C28-70 42-56 34-44C40-32 24-26 16-32C8-22-12-24-16-32C-24-26-34-28-34-36Z" fill="#f3b21b" />
    <path d="M-28-42C-34-52-22-60-16-55C-12-68 8-70 12-59C22-64 32-54 27-46C20-50 12-44 10-40C0-46-10-40-12-36C-18-42-24-42-28-42Z" fill="#ffd634" />
    <path d="M-14-56C-10-64 2-66 6-60C-2-62-8-60-14-56Z" fill="#ffec8a" />
    <path d="M-26 6Q0-2 28 6Q0 12-26 6Z" fill="#ffd634" />
  </g>
);
/** Los guayacanes florecidos. */
const Marzo = () => (
  <>
    <Nube x={296} y={92} k={0.7} />
    <Nube x={170} y={98} k={0.5} />
    <path d="M0 122L54 100L104 118L160 94L222 118L284 98L330 116L360 104V180H0Z" fill="#8fbfb0" />
    <path d="M0 136C60 120 120 134 180 130S300 122 360 132V180H0Z" fill="#8cc067" />
    <path d="M0 156C70 142 150 158 230 150S330 146 360 152V180H0Z" fill="#6fae56" />
    <g transform="translate(206 146)">
      <path d="M0 0V-18H34V0Z" fill="#fff6ea" />
      <path d="M-4-17L5-29H29L38-17Z" fill="#c9573e" />
      <path d="M6 0V-11H14V0Z" fill="#2f7d8a" />
      <rect x="21" y="-12" width="7" height="6" fill="#2f7d8a" />
    </g>
    <Guayacan x={142} y={145} k={0.52} />
    <Guayacan x={284} y={150} k={0.66} />
    <Guayacan x={70} y={164} k={0.98} />
    <Guayacan x={338} y={172} k={0.86} />
    <g fill="#ffd634">
      {[[108, 118], [122, 134], [178, 122], [246, 124], [194, 164], [232, 170], [146, 170], [306, 122], [20, 116], [262, 166], [166, 154]].map(([x, y], i) => (
        <ellipse key={x} className={i < 5 ? 'al-petalo' : undefined} cx={x} cy={y} rx="3.4" ry="2" transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </g>
  </>
);

/** Abril, aguas mil: un barquito de papel en el aguacero. */
const Abril = () => (
  <>
    <Nube x={60} y={88} k={1.3} color="#4b647c" />
    <Nube x={186} y={82} k={1.5} color="#4b647c" />
    <Nube x={318} y={90} k={1.4} color="#4b647c" />
    <g transform="translate(0 34) scale(0.78)">
      <Casa x={-10} w={62} h={46} pared="#c7a9a6" zocalo="#7c5a72" puerta="#4b3757" />
      <Casa x={56} w={58} h={60} pared="#d6bb84" zocalo="#8a5f52" puerta="#5c3b41" balcon />
      <Casa x={300} w={64} h={56} pared="#a9bfb8" zocalo="#5b7c86" puerta="#365563" balcon />
      <Casa x={370} w={60} h={44} pared="#d3b0a0" zocalo="#7c5a72" puerta="#4b3757" />
      <Casa x={434} w={40} h={58} pared="#bfb0cb" zocalo="#5f5a8c" puerta="#3d3a63" />
    </g>
    <path d="M0 152H360V180H0Z" fill="#577489" />
    <path d="M0 153H360" stroke="#9db4c1" strokeWidth="4" />
    <path d="M12 163H70M96 172H150M232 163H286M300 174H350M170 160H196" stroke="#8fabbd" strokeWidth="2.4" strokeLinecap="round" />
    <g transform="translate(114 148)">
      <path d="M-9 14V-6C-9-14 11-14 11-6V14Z" fill="#ffcf3f" />
      <path d="M-7 14h7v8h-9c0-5 1-6 2-8zM3 14h7v8H1z" fill="#d8414b" />
      <circle cx="1" cy="-16" r="7" fill="#c98d6a" />
      <path d="M10-3L24-26" stroke="#3a2b4f" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M-12-26C-10-50 44-56 52-30C46-36 40-35 36-29C32-35 24-35 20-28C16-33 8-33 5-26C0-32-8-31-12-26Z" fill="#e5484f" />
      <path d="M5-26C6-38 14-46 21-47C20-41 20-34 20-28C16-33 8-33 5-26Z" fill="#ff8589" />
    </g>
    <g className="al-navega">
      <g transform="translate(226 158)">
        <ellipse cy="11" rx="34" ry="4" fill="none" stroke="#c7dbe6" strokeWidth="2" />
        <path d="M-28-6L-16 10H16L28-6L10-1L0-22L-10-1Z" fill="#fffdf6" />
        <path d="M0-22L10-1L0 10L-10-1Z" fill="#dbe4ee" />
        <path d="M-28-6L-10-1L-16 10ZM28-6L10-1L16 10Z" fill="#eef2f6" />
      </g>
    </g>
    <g className="al-llueve" stroke="#dbeaf3" strokeWidth="1.8" strokeLinecap="round" opacity="0.8">
      {[14, 38, 58, 84, 176, 202, 214, 252, 276, 296, 322, 346, 152, 134].map((x, i) => (
        <path key={x} d={`M${x} ${94 + ((i * 23) % 50)}l-3 12`} />
      ))}
    </g>
  </>
);

const Matera = ({ x, y, color, flores }: { x: number; y: number; color: string; flores: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-22-6C-30-18-14-26-10-20C-10-34 8-34 10-22C18-28 30-18 22-6Z" fill="#3f8f57" />
    <path d="M-20-4C-26 4-22 12-17 15M18-4C24 2 24 9 20 13" stroke="#3f8f57" strokeWidth="4" fill="none" strokeLinecap="round" />
    <g fill={flores}>
      {[[-16, -14], [-5, -24], [7, -26], [16, -15], [2, -14], [-9, -8], [12, -6], [-18, 12], [21, 10]].map(([a, b]) => (
        <circle key={a} cx={a} cy={b} r="5" />
      ))}
    </g>
    <g fill="#fff3c9">
      {[[-16, -14], [-5, -24], [7, -26], [16, -15], [2, -14]].map(([a, b]) => (
        <circle key={a} cx={a} cy={b} r="1.7" />
      ))}
    </g>
    <path d="M-15-5H15L11 16H-11Z" fill={color} />
    <path d="M-17-6H17" stroke={color} strokeWidth="5" strokeLinecap="round" />
  </g>
);
/** Mayo florido: el balcón y el colibrí. */
const Mayo = () => (
  <>
    <path d="M0 128L48 102L96 122L156 96L214 124L268 104L318 122L360 106V180H0Z" fill="#9ccfae" />
    <path d="M0 142C80 124 150 142 230 134S330 128 360 136V180H0Z" fill="#7dbb83" />
    <g fill="#fff6ea">
      {[[46, 134], [60, 136], [246, 131], [262, 133]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y}v-8h10v8z`} />
      ))}
    </g>
    <path d="M44 126l7-6 7 6zM58 128l7-6 7 6zM244 123l7-6 7 6zM260 125l7-6 7 6z" fill="#c9573e" />
    <g stroke="#1f6b54" strokeLinecap="round">
      <path d={Array.from({ length: 19 }, (_, i) => `M${i * 20} 150V180`).join('')} stroke="#2f8a6c" strokeWidth="7" />
      <path d={Array.from({ length: 19 }, (_, i) => `M${i * 20} 163v4`).join('')} strokeWidth="11" />
      <path d="M-6 149H366" strokeWidth="9" />
      <path d="M-6 147H366" stroke="#4fb08e" strokeWidth="2.6" />
    </g>
    <Matera x={58} y={142} color="#d9653f" flores="#e5484f" />
    <Matera x={150} y={142} color="#f0b04a" flores="#e75c9a" />
    <Matera x={232} y={142} color="#d9653f" flores="#b14fc0" />
    <g className="al-revolotea">
      <g transform="translate(302 112)">
        <path className="al-aletea" d="M2-2C10-22 26-30 34-26C32-14 18-2 6 4Z" fill="#8fd6cf" opacity="0.85" />
        <path d="M-14-6C-6-12 4-6 8 2C14 14 20 22 30 28C18 28 8 24 0 16C-8 10-14 4-14-6Z" fill="#1f9c78" />
        <path d="M-12 0C-6 8 0 14 8 18C0 18-10 12-12 0Z" fill="#e5484f" />
        <circle cx="-12" cy="-8" r="7" fill="#147a63" />
        <path d="M-18-7L-42 0" stroke="#2b2140" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="-13.5" cy="-9.5" r="1.7" fill="#fff" />
      </g>
    </g>
  </>
);

/** Quien baila en la fiesta de junio. */
const Bailan = () => (
  <g transform="translate(92 164)">
    <g className="al-baila">
      <path d="M-34 2C-34-14-20-24-12-26H-4C4-22 14-12 14 2C2 8-22 8-34 2Z" fill="#fff4ea" />
      <path d="M-33 0C-20 6 2 6 13 0M-29-8C-18-3 0-3 9-8" stroke="#e5484f" strokeWidth="3" fill="none" />
      <path d="M-13-26L-12-38H-3L-3-26Z" fill="#e5484f" />
      <circle cx="-8" cy="-44" r="6" fill="#b97a55" />
      <path d="M-14-46C-14-54-2-54-2-46C-4-49-12-49-14-46Z" fill="#2b1a2e" />
      <circle cx="-2" cy="-50" r="3" fill="#ffd45c" />
    </g>
    <g transform="translate(34 0)">
      <path d="M-6 6L-5-16H8L11 6H5L2-8L0 6Z" fill="#f4ecdc" />
      <path d="M-6-15L-4-36H7L9-15Z" fill="#fffdf6" />
      <path d="M-3-35L2-29L7-35" stroke="#e5484f" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M-4-32L-18-24M7-32L18-42" stroke="#fffdf6" strokeWidth="5" strokeLinecap="round" />
      <circle cx="2" cy="-42" r="6" fill="#a96c48" />
      <path d="M-10-45H14M-4-46C-4-54 8-54 8-46" stroke="#f1d9a0" strokeWidth="4" fill="#f1d9a0" strokeLinecap="round" />
    </g>
  </g>
);
/** San Juan y San Pedro: la fogata. */
const Junio = () => (
  <>
    <g fill="#fff" className="al-estrellas">
      {[[150, 58, 1.3], [214, 74, 1], [262, 60, 1.5], [312, 76, 1.1], [116, 80, 1], [28, 88, 1.2]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <Banderines de={[-6, 96]} a={[186, 92]} cae={9} n={10} colores={['#ffd45c', '#ff7f9f', '#7fe3d0', '#fff4ea']} />
    <Banderines de={[186, 92]} a={[366, 98]} cae={9} n={9} colores={['#ff7f9f', '#7fe3d0', '#fff4ea', '#ffd45c']} />
    <path d="M0 144C50 128 100 138 160 134S290 126 360 138V180H0Z" fill="#3a2358" />
    <path d="M0 162C80 152 150 160 210 156S320 154 360 160V180H0Z" fill="#2a1a45" />
    <circle cx="212" cy="146" r="46" fill="#ff9d3c" opacity="0.18" />
    <circle cx="212" cy="150" r="30" fill="#ffc94a" opacity="0.2" />
    <g transform="translate(212 168)">
      <path d="M-24 4L20-6M24 4L-20-6M-14 6L12-10" stroke="#7a4a28" strokeWidth="7" strokeLinecap="round" />
      <Llama d="M-20-4C-28-22-12-28-12-46C2-38 2-28 6-34C10-28 26-22 18-4Z" fill="#ff7a2e" />
      <Llama d="M-12-4C-16-16-6-22-4-32C4-24 14-16 10-4Z" fill="#ffc94a" />
      <Llama d="M-5-4C-7-10 0-14 0-20C4-14 7-10 5-4Z" fill="#fff3c0" />
    </g>
    <g fill="#ffd45c" className="al-chispas">
      {[[196, 112, 1.6], [214, 102, 1.3], [228, 116, 1.7], [205, 122, 1.2]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <Bailan />
    <g transform="translate(292 166)">
      <path d="M-14 6V-8H16V6" stroke="#7a4a28" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M-8-8L-6-32H9L12-8Z" fill="#2f9e8f" />
      <path d="M-8-6L-22 6M10-6L18 7" stroke="#f4ecdc" strokeWidth="7" strokeLinecap="round" />
      <circle cx="1" cy="-39" r="6.5" fill="#b97a55" />
      <path d="M-12-42H14M-6-43C-6-52 8-52 8-43" stroke="#f1d9a0" strokeWidth="4" fill="#f1d9a0" strokeLinecap="round" />
      <path d="M8-22L-26-32" stroke="#5a3216" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="4" cy="-18" rx="12" ry="9" fill="#d98a3f" transform="rotate(16 4 -18)" />
      <circle cx="3" cy="-18" r="3" fill="#5a3216" />
      <path d="M-6-27L-15-24M9-28L10-19" stroke="#2f9e8f" strokeWidth="5" strokeLinecap="round" />
    </g>
  </>
);

/** Vacaciones: la hamaca entre dos palmas y la lancha. */
const Julio = () => (
  <>
    <circle cx="308" cy="92" r="25" fill="#ffd45c" opacity="0.3" />
    <circle cx="308" cy="92" r="16" fill="#ffd45c" />
    <Nube x={232} y={94} k={0.6} />
    <path d="M0 114H360V160H0Z" fill="#2aa9bd" />
    <path d="M0 130H360V160H0Z" fill="#45c5c9" />
    <path d="M250 118H300M196 124H226M318 126H352M20 122H52M210 138H262" stroke="#c9f3ef" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M0 154C60 144 110 158 170 152S290 144 360 154V180H0Z" fill="#e3fbf5" />
    <path d="M0 159C60 149 110 163 170 157S290 149 360 159V180H0Z" fill="#f7dfae" />
    <g className="al-navega">
      <g transform="translate(276 142)">
        <path d="M-36-8C-20-4 20-4 40-14L30 8H-26Z" fill="#fff6ea" />
        <path d="M-34-4C-18 0 18 0 37-8L34-1C18 6-18 6-31 3Z" fill="#e5484f" />
        <path d="M-10-6V-22H14V-8" stroke="#2f7fd0" strokeWidth="3" fill="none" />
        <path d="M-16-22H20" stroke="#ffcf3f" strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
    <Palma x={36} y={172} alto={66} />
    <Palma x={176} y={170} alto={60} lado={-1} />
    <g className="al-mece">
      <path d="M42 126C70 164 140 166 169 128" stroke="#fff6ea" strokeWidth="2.4" fill="none" />
      <path d="M58 142C78 168 134 170 155 143C140 156 74 154 58 142Z" fill="#e5484f" />
      <path d="M66 149C84 166 130 167 147 150C132 157 82 156 66 149Z" fill="#ffcf3f" />
      <path d="M78 156C92 165 122 166 135 157C122 161 92 160 78 156Z" fill="#2f9e8f" />
    </g>
    <path d="M206 172c4-9 20-9 24 0z" fill="#f58a5a" />
    <path d="M218 172v-6M212 172l-2-5M224 172l2-5" stroke="#c9573e" strokeWidth="1.6" strokeLinecap="round" />
  </>
);

const Nino = ({ x, y, ropa }: { x: number; y: number; ropa: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-3 10L-2 0M4 10L2 0" stroke="#3a2b4f" strokeWidth="3" strokeLinecap="round" />
    <path d="M-5 1L-4-11H4L5 1Z" fill={ropa} />
    <path d="M4-9L11-17M-4-9L-8-2" stroke={ropa} strokeWidth="3" strokeLinecap="round" />
    <circle cy="-16" r="5" fill="#b97a55" />
    <path d="M-5-17C-5-23 5-23 5-17C2-19-2-19-5-17Z" fill="#3a2030" />
  </g>
);
const EN_EL_AIRE: { x: number; y: number; k: number; a: string; b: string; nino: Punto }[] = [
  { x: 118, y: 106, k: 1.05, a: '#e5484f', b: '#ffcf3f', nino: [63, 147] },
  { x: 212, y: 102, k: 1.2, a: '#7a4fc0', b: '#ff9fc0', nino: [159, 143] },
  { x: 306, y: 106, k: 1, a: '#ff8a3c', b: '#fff4dd', nino: [259, 145] },
];
/** Agosto, el mes de las cometas. */
const Agosto = () => (
  <>
    <Nube x={54} y={104} k={0.8} />
    <Nube x={262} y={92} k={0.55} />
    <path d="M0 144C40 120 90 122 130 138C170 116 226 116 268 136C300 122 336 124 360 132V180H0Z" fill="#9bcf7c" />
    <path d="M0 162C50 142 104 146 150 156C200 142 260 146 300 156C324 150 344 150 360 154V180H0Z" fill="#74b35a" />
    {EN_EL_AIRE.map(({ x, y, k, a, b, nino }, i) => (
      <g key={x}>
        <path d={`M${nino}Q${(nino[0] + x) / 2 + 14} ${(nino[1] + y) / 2 + 12} ${x} ${y}`} stroke="#fff" strokeWidth="1.3" fill="none" />
        <g className="al-vuela" style={{ animationDelay: `${i * -0.9}s` }}>
          <g transform={`translate(${x} ${y}) scale(${k}) rotate(${[18, 8, 24][i]})`}>
            <path d="M0 19C-7 25 6 30 0 36S6 45 1 50" stroke={a} strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M-5 26l5 3 5-3v6l-5-3-5 3zM-4 39l5 3 5-3v6l-5-3-5 3z" fill={b} />
            <path d="M0-20L15 0L0 20L-15 0Z" fill={a} />
            <path d="M0-20L15 0H0ZM0 20L-15 0H0Z" fill={b} />
            <path d="M0-20V20M-15 0H15" stroke="#3a2b4f" strokeWidth="1.3" />
          </g>
        </g>
      </g>
    ))}
    <Nino x={52} y={164} ropa="#2f7fd0" />
    <Nino x={148} y={160} ropa="#ffcf3f" />
    <Nino x={248} y={162} ropa="#e75c9a" />
    <path d="M318 160v-14M318 148l-8-6M318 150l8-7" stroke="#6b4a35" strokeWidth="4" strokeLinecap="round" />
    <circle cx="318" cy="136" r="14" fill="#4f9a4a" />
    <circle cx="308" cy="142" r="9" fill="#4f9a4a" />
    <circle cx="329" cy="142" r="9" fill="#5fae55" />
  </>
);

const Perico = ({ x, lado, a, b }: { x: number; lado: 1 | -1; a: string; b: string }) => (
  <g transform={`translate(${x} 133) scale(${lado} 1)`}>
    <path d="M-8 6L-18 38L-10 36L-2 10Z" fill={b} />
    <path d="M-14 0C-18-20-6-38 8-38C20-38 24-26 18-16C14-4 8 10-4 12C-10 12-13 8-14 0Z" fill={a} />
    <path d="M-13-4C-14-16-6-22 0-22C2-10-2 4-10 8Z" fill={b} />
    <path d="M17-31C26-32 28-24 22-19C20-24 18-26 15-26Z" fill="#ffb347" />
    <circle cx="9" cy="-29" r="3" fill="#2b2140" />
    <circle cx="10" cy="-30" r="1" fill="#fff" />
    <path d="M-3 11v5M3 9v6" stroke="#8a5a34" strokeWidth="2.6" strokeLinecap="round" />
  </g>
);
const CORAZON = 'M0 6C-12-3-9-13-3-13C-1-13 0-11 0-10C0-11 1-13 3-13C9-13 12-3 0 6Z';
/** Amor y amistad. */
const Septiembre = () => (
  <>
    <path d="M0 150L46 124L92 144L150 118L214 146L272 122L322 142L360 126V180H0Z" fill="#f2a08f" />
    <path d="M0 180V166L16 158H74L86 166V180ZM274 180V162L288 153H348L366 163V180Z" fill="#c9573e" />
    <path d="M8 166H82M282 162H364" stroke="#9c3a33" strokeWidth="2.4" />
    <path d="M86 180V170H274V180Z" fill="#fff0e2" />
    <path d="M80 171L94 160H266L280 171Z" fill="#d9704f" />
    <path d="M-4 128Q180 166 364 122" stroke="#4a2340" strokeWidth="2.6" fill="none" />
    <Perico x={158} lado={1} a="#46b05a" b="#2f8a55" />
    <Perico x={204} lado={-1} a="#3fa9d8" b="#2a7fb8" />
    <g fill="#e0365b">
      <g transform="translate(181 90)">
        <path className="al-late" d={CORAZON} transform="scale(1.15)" />
      </g>
      <path d={CORAZON} transform="translate(120 104) scale(0.6)" opacity="0.7" />
      <path d={CORAZON} transform="translate(246 100) scale(0.7)" opacity="0.7" />
    </g>
    <g transform="translate(66 147)">
      <path d="M0-6V0" stroke="#4a2340" strokeWidth="2" />
      <rect x="-12" width="24" height="20" rx="2" fill="#7a4fc0" />
      <path d="M0 0V20M-12 9H12" stroke="#ffd45c" strokeWidth="4" />
      <path d="M0 0C-12-10-14 2 0 0C12-10 14 2 0 0Z" fill="#ffd45c" />
    </g>
    <g transform="translate(306 138)">
      <path d="M0-6V2" stroke="#4a2340" strokeWidth="2" />
      <path d="M-14 1H14V21H-14Z" fill="#fffdf6" />
      <path d="M-14 1L0 13L14 1" fill="none" stroke="#e0365b" strokeWidth="2.4" strokeLinejoin="round" />
    </g>
  </>
);

const Calabaza = ({ x, y, k, feliz }: { x: number; y: number; k: number; feliz?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-2-20C-4-30 4-34 9-32C6-29 5-25 5-19Z" fill="#4f8a3f" />
    <path d="M-30 0C-32-20-16-24-8-20C-4-24 4-24 8-20C16-24 32-20 30 0C32 18 16 22 8 19C4 22-4 22-8 19C-16 22-32 18-30 0Z" fill="#f2812e" />
    <path d="M-10-19C-18-8-18 10-10 18M10-19C18-8 18 10 10 18" stroke="#cf5f1c" strokeWidth="2.6" fill="none" />
    <g className="al-bombillo" fill="#ffe27a">
      {feliz ? (
        <>
          <circle cx="-10" cy="-5" r="4" />
          <circle cx="10" cy="-5" r="4" />
          <path d="M-14 5C-6 15 6 15 14 5C6 9-6 9-14 5Z" />
        </>
      ) : (
        <>
          <path d="M-16-2L-10-11L-4-2ZM16-2L10-11L4-2ZM-3 3L0-2L3 3Z" />
          <path d="M-15 6L-9 9L-4 6L0 10L4 6L9 9L15 6C12 15-12 15-15 6Z" />
        </>
      )}
    </g>
  </g>
);
const Murcielago = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <path className="al-vuela" d="M0 0C3-4 5-3 6-6C8-3 12-3 14-6C15-9 20-9 24-6C20-6 20-2 18 1C15-1 13 1 12 4C10 1 7 1 7 4C5 8 2 8 0 4C-2 8-5 8-7 4C-7 1-10 1-12 4C-13 1-15-1-18 1C-20-2-20-6-24-6C-20-9-15-9-14-6C-12-3-8-3-6-6C-5-3-3-4 0 0Z" style={{ transformOrigin: `${x}px ${y}px`, transform: `translate(${x}px, ${y}px) scale(${k})` }} fill="#1a0f33" />
);
/** Octubre: calabazas y luna. */
const Octubre = () => (
  <>
    <circle cx="268" cy="104" r="33" fill="#ffe9b0" opacity="0.22" />
    <circle cx="268" cy="104" r="25" fill="#ffefc2" />
    <g fill="#f2d592">
      <circle cx="260" cy="97" r="5" />
      <circle cx="277" cy="110" r="6.5" />
      <circle cx="262" cy="115" r="3" />
    </g>
    <path d="M0 146C50 126 96 138 146 142S260 124 360 142V180H0Z" fill="#3a1c56" />
    <g transform="translate(196 143)" fill="#241248">
      <path d="M0 0V-20H22V0ZM22 0V-32H36V0Z" />
      <path d="M-3-19L11-31L25-19ZM19-31L29-45L39-31Z" />
      <path d="M5-13h5v6H5zM26-25h5v6h-5z" fill="#ffd45c" />
    </g>
    <path d="M0 162C60 150 130 160 190 158S310 150 360 160V180H0Z" fill="#241248" />
    <path d="M20 166C22 140 18 126 6 110M20 140C30 128 34 120 34 106M19 130C10 124 4 124-4 126M28 128C36 126 42 120 46 112" stroke="#1a0f33" strokeWidth="6" fill="none" strokeLinecap="round" />
    <Calabaza x={96} y={156} k={1.1} />
    <Calabaza x={152} y={166} k={0.64} feliz />
    <Calabaza x={314} y={160} k={0.86} feliz />
    <Murcielago x={128} y={108} />
    <Murcielago x={196} y={98} k={0.7} />
    <Murcielago x={324} y={110} k={0.62} />
  </>
);

const Merlones = () => <path d={Array.from({ length: 10 }, (_, i) => `M${148 + i * 23} 150V138h13v12z`).join('')} fill="#d59a55" />;
/** Noviembre: las murallas de Cartagena. */
const Noviembre = () => (
  <>
    <circle cx="232" cy="120" r="34" fill="#fff3c0" opacity="0.4" />
    <circle cx="232" cy="120" r="22" fill="#fff0b8" />
    <path d="M0 122H360V160H0Z" fill="#2f86a6" />
    <path d="M206 126H258M214 132H250M222 138H243" stroke="#ffe7a8" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M280 129H312M330 136H356M150 128H182" stroke="#7fc0d2" strokeWidth="2.4" strokeLinecap="round" />
    <g className="al-navega">
      <g transform="translate(316 126)">
        <path d="M-15 0H15L10 7H-10Z" fill="#7a3a2c" />
        <path d="M0-2V-32" stroke="#7a3a2c" strokeWidth="2" />
        <path d="M2-31C14-22 16-12 15-4H2ZM-2-27C-10-20-12-12-12-4H-2Z" fill="#fffdf6" />
      </g>
    </g>
    <path d="M168 98q5-6 10 0q5-6 10 0M196 90q4-5 8 0q4-5 8 0" stroke="#7a3a2c" strokeWidth="2" fill="none" strokeLinecap="round" />
    <Merlones />
    <path d="M0 149H360V180H0Z" fill="#c98a48" />
    <path d="M0 150H360" stroke="#e9b873" strokeWidth="4" />
    <path d="M12 162H40M58 172H92M150 161H178M196 171H232M252 162H276M300 172H334M118 170H136M338 160H352" stroke="#a96f35" strokeWidth="2.6" strokeLinecap="round" />
    <g transform="translate(92 150)">
      <path d="M-20 14L-24 0H24L20 14Z" fill="#b97a3c" />
      <path d="M-19 0V-34H19V0Z" fill="#dca560" />
      <path d="M-22-33H22" stroke="#b97a3c" strokeWidth="6" strokeLinecap="round" />
      <path d="M-17-36C-17-54 17-54 17-36Z" fill="#c98a48" />
      <path d="M0-50V-58" stroke="#b97a3c" strokeWidth="4" strokeLinecap="round" />
      <path d="M-4-8V-20a4 4 0 0 1 8 0V-8ZM11-10V-18M-11-10V-18" fill="#6b3a24" stroke="#6b3a24" strokeWidth="3" strokeLinecap="round" />
    </g>
    <Palma x={34} y={168} alto={58} k={0.9} />
    <g fill="#d9418f">
      {[[128, 153, 7], [138, 157, 8], [130, 163, 6], [146, 152, 5], [142, 166, 5], [120, 157, 5]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
  </>
);

const Farol = ({ x, color }: { x: number; color: string }) => (
  <g transform={`translate(${x} 165)`}>
    <circle r="15" cy="-6" fill={color} opacity="0.26" />
    <path d="M-6 0L-5-14H5L6 0Z" fill={color} />
    <path d="M-7 0H7M-5-14H5" stroke="#2a1c50" strokeWidth="2" strokeLinecap="round" />
    <Llama d="M0-3C-3-6 0-8 0-11C2-8 3-6 0-3Z" fill="#fff6d5" />
  </g>
);
const Vela = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 170)`}>
    <circle r="8" cy="-10" fill="#ffd45c" opacity="0.3" />
    <rect x="-1.8" y="-7" width="3.6" height="8" rx="1" fill="#fff3dc" />
    <Llama d="M0-7C-2.5-9.5 0-11.5 0-14C2-11.5 2.5-9.5 0-7Z" fill="#ffc94a" />
  </g>
);
const EN_LA_LOMA = [[18, 92], [31, 86], [44, 98], [60, 82], [72, 94], [92, 88], [105, 99], [128, 90], [143, 97], [158, 86], [176, 95], [196, 84], [212, 96], [229, 79], [246, 88], [262, 76], [279, 87], [297, 74], [312, 90], [329, 80], [345, 92], [238, 98], [305, 98], [270, 97]];
/** La noche de las velitas en el pueblo. */
const Diciembre = () => (
  <>
    <g fill="#fff" className="al-estrellas">
      {[[150, 18, 1.4], [188, 34, 1], [214, 12, 1.6], [252, 30, 1.2], [286, 14, 1], [332, 34, 1.5], [118, 40, 1], [22, 52, 1.2], [306, 46, 1]].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} />
      ))}
    </g>
    <path d="M0 90C40 72 70 74 108 85C150 70 196 74 226 72C262 57 312 62 360 74V180H0Z" fill="#33225f" />
    <g fill="#ffd27a">
      {EN_LA_LOMA.map(([x, y], i) => (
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
      {[14, 40, 150, 178, 200, 262, 318, 346, 372, 426, 452, 512].map((x) => (
        <Vela key={x} x={x} />
      ))}
      <Farol x={72} color="#ff7f9f" />
      <Farol x={112} color="#ffd45c" />
      <Farol x={232} color="#7fe3d0" />
      <Farol x={290} color="#ffa45c" />
      <Farol x={400} color="#ff7f9f" />
      <Farol x={482} color="#7fe3d0" />
    </g>
  </>
);

export const PAISAJES: Record<number, ComponentType> = { 1: Enero, 2: Febrero, 3: Marzo, 4: Abril, 5: Mayo, 6: Junio, 7: Julio, 8: Agosto, 9: Septiembre, 10: Octubre, 11: Noviembre, 12: Diciembre };
