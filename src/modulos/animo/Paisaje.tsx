import { memo, useId, type CSSProperties } from 'react';

const v = (o: Record<string, string | number>) => o as CSSProperties;

/** Dos nubes, con su luz y la sombra de abajo. */
const NUBES = {
  corta: ['M20 60C4 60-1 47 8 40 6 26 24 20 34 28 40 9 68 6 78 22 92 13 112 21 112 38 127 38 131 60 112 60Z', 'M20 60C4 60-1 47 8 40 14 50 30 52 40 45 52 56 76 54 84 43 94 52 110 51 122.2 42.7 127.3 49.2 125.3 60 112 60Z'],
  larga: ['M24 72C5 72-1 58 8 48 4 33 20 24 34 30 40 9 66 2 84 16 98 3 124 6 132 24 150 18 168 28 168 44 187 46 189 72 168 72Z', 'M24 72C5 72-1 58 8 48 16 58 30 60 42 53 56 64 84 64 96 53 110 62 134 60 144 49 154 57 170 58 181.4 52.8 185.6 61 181.6 72 168 72Z'],
} as const;
const Nube = ({ cual, x, y, talla, de = 0 }: { cual: keyof typeof NUBES; x: number; y: number; talla: number; de?: number }) => (
  <g className={de ? 'a-nube a-entra' : 'a-nube'} style={v({ '--x': `${x}px`, '--y': `${y}px`, '--talla': talla, '--de': de })}>
    <path d={NUBES[cual][0]} fill="var(--c7)" />
    <path d={NUBES[cual][1]} fill="var(--c8)" />
  </g>
);

/** Una palma de cera. Con el viento se dobla, y la copa se va para un lado. */
const Palma = ({ x, y, alto, talla }: { x: number; y: number; alto: number; talla: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="a-palma">
      <path className="a-tronco" d={`M0 4C1.5 ${-alto * 0.35}-1.5 ${-alto * 0.7} 0 ${-alto}`} strokeWidth={3.4 * talla} />
      <g transform={`translate(0 ${-alto}) scale(${talla})`}>
        <path className="a-copa" d="M0 0C5-10 15-11 21-3M0 0C-5-10-15-11-21-3M0 0C8-3 17 1 19 10M0 0C-8-3-17 1-19 10M0 0C3-7 4-12 2-17M0 0C5 3 9 9 8 16M0 0C-5 3-9 9-8 16" />
      </g>
    </g>
  </g>
);

const GOTAS = 'M12 8v15M58 30v18M34 62v14M80 84v17M8 100v16M50 108v13';

/** El cielo, el valle y todo lo que trae cada clima. Es siempre el mismo dibujo: lo que cambia son las variables de climas.ts. */
export default memo(function Paisaje() {
  // Hay varios a la vez, como en los siete climas: cada uno con sus propios nombres.
  const id = useId();
  return (
    <>
      <svg className="a-arriba" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        <g className="a-estrellas">
          <path d="M58 92h.01M118 60h.01M196 38h.01M250 128h.01M322 52h.01M302 158h.01M150 150h.01M30 170h.01M220 186h.01" strokeWidth="4.6" />
          <path d="M88 132h.01M166 90h.01M226 78h.01M284 28h.01M342 110h.01M96 198h.01M190 214h.01M12 118h.01M270 206h.01M332 210h.01M130 22h.01" strokeWidth="2.8" />
        </g>
        <path className="a-luna" d="M286 128a37 37 0 1 1-29-62 30 30 0 0 0 29 62z" />
        <defs>
          <radialGradient id={`${id}b`}>
            <stop offset=".35" stopColor="#fff3b8" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff3b8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="a-sol">
          <circle r="92" fill={`url(#${id}b)`} />
          <path className="a-rayos" d="M0-40V-52M20-34.6 26-45M34.6-20 45-26M40 0H52M34.6 20 45 26M20 34.6 26 45M0 40V52M-20 34.6-26 45M-34.6 20-45 26M-40 0H-52M-34.6-20-45-26M-20-34.6-26-45" />
          <circle r="27" className="a-disco" />
        </g>
        <Nube cual="corta" x={196} y={96} talla={0.62} />
        <Nube cual="corta" x={18} y={150} talla={0.5} />
        <Nube cual="larga" x={-52} y={10} talla={1.15} de={-1} />
        <Nube cual="corta" x={214} y={44} talla={1.15} de={1} />
        <Nube cual="larga" x={92} y={-26} talla={1.35} de={1} />
        <Nube cual="larga" x={-70} y={-46} talla={1.25} de={-1} />
        <Nube cual="larga" x={232} y={-34} talla={1.2} de={1} />
      </svg>
      <svg className="a-abajo" viewBox="0 0 360 170" aria-hidden="true" focusable="false">
        <g strokeWidth="9" strokeLinejoin="round">
          <path d="M-9 90 36 58 60 70 106 24 130 46 152 36 198 80 236 54 264 72 302 44 369 90V180H-9Z" fill="var(--c4)" stroke="var(--c4)" />
          <path className="a-nieve" d="M106 22 86 41 94 40 99 47 107 40 113 48 119 41 127 43Z" strokeWidth="5" />
        </g>
        <path d="M0 110C40 84 78 86 120 104 160 120 206 118 246 98 288 78 326 84 360 100V171H0Z" fill="var(--c5)" />
        <Palma x={232} y={106} alto={44} talla={0.5} />
        <Palma x={250} y={100} alto={34} talla={0.44} />
        <path d="M0 136C46 114 96 116 150 131 210 147 286 144 360 120V171H0Z" fill="var(--c6)" />
        <Palma x={296} y={142} alto={88} talla={0.9} />
        <Palma x={332} y={134} alto={58} talla={0.72} />
        <Palma x={22} y={132} alto={60} talla={0.74} />
      </svg>
      <svg className="a-todo a-niebla" aria-hidden="true" focusable="false">
        <ellipse cx="22%" cy="56%" rx="46%" ry="26" />
        <ellipse cx="78%" cy="69%" rx="52%" ry="30" />
        <ellipse cx="30%" cy="84%" rx="60%" ry="26" />
      </svg>
      <svg className="a-todo a-lluvia" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={`${id}g`} width="90" height="130" patternUnits="userSpaceOnUse">
            <path d={GOTAS} strokeWidth="2.6" strokeLinecap="round" stroke="#f2f9fd" />
          </pattern>
          <pattern id={`${id}l`} width="68" height="98" patternUnits="userSpaceOnUse">
            <path d={GOTAS} transform="scale(.75)" strokeWidth="2.4" strokeLinecap="round" stroke="var(--c1)" opacity=".34" />
          </pattern>
        </defs>
        <g className="a-sesgo">
          <rect className="a-cae a-lejos" x="-60%" y="-60%" width="220%" height="220%" fill={`url(#${id}l)`} />
          <rect className="a-cae" x="-60%" y="-60%" width="220%" height="220%" fill={`url(#${id}g)`} />
        </g>
      </svg>
      <svg className="a-arriba a-rafagas" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        <path d="M-40 118H150c28 0 30-37 5-37-17 0-19 21-5 24" />
        <path d="M60 196H300c24 0 26-31 4-31-14 0-16 18-4 20" />
        <path d="M-30 230H128c20 0 21-26 3-26" />
        {[70, 142, 208].map((y, i) => (
          <g key={y} transform={`translate(-30 ${y})`}>
            <path className="a-hoja" d="M0 0C5-9 16-10 22-4 17 5 6 7 0 0Z" style={v({ '--n': i })} />
          </g>
        ))}
      </svg>
      <svg className="a-arriba a-rayo" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
        <path d="M112 84 88 140H108L90 196 140 124H117L138 84Z" />
      </svg>
    </>
  );
});
